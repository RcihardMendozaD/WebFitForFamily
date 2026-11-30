// Plan personalizado para los perfiles de la familia (Willy, Betty, Pierina...).
// Misma estructura que el plan RMD de Richard (rutina en casa Torso/Pierna, progresión de 12
// semanas, menú de 7 días, compras y guía), pero con calorías, macros y porciones calculadas
// a partir de los datos que cada persona llena en su perfil.
import {
  ACTIVITY_LABELS_ES,
  EQUIPMENT,
  EQUIPMENT_LABELS_ES,
  formatInt,
  GOAL_LABELS_ES,
  INJURY_LABELS_ES,
  SEX_LABELS_ES,
  type DayType,
  type GuideBlock,
  type GuideSection,
  type OnboardingData,
} from '@fitplan/shared';
import { mondayOfCurrentWeek } from './plan-template';
import { mealDays as RMD_MEALS, RMD_GUIDE, shopping as RMD_SHOPPING, type ProgramSpec } from './rmd-program';

// Calorías del menú RMD por tipo de día (base para escalar porciones).
const RMD_KCAL: Record<'WEIGHTS' | 'REST', number> = { WEIGHTS: 2200, REST: 1950 };

const ACTIVITY_FACTOR = { LOW: 1.45, MODERATE: 1.55, HIGH: 1.7 } as const;

const round = (value: number, step: number) => Math.round(value / step) * step;
const fmt1 = (value: number) => value.toFixed(1).replace('.', ',');

export interface NutritionNumbers {
  bmi: number;
  bmrMifflin: number;
  bmrKatch: number | null;
  bmr: number;
  tdee: number;
  tdeeActive: number;
  avgKcal: number;
  weightsKcal: number;
  restKcal: number;
  proteinG: number;
  fatG: number;
  carbsWeightsG: number;
  carbsRestG: number;
  leanMassKg: number | null;
  fatMassKg: number | null;
  waterL: number;
  weeklyLossKg: [number, number] | null;
}

/** Calorías y macros con la misma lógica del plan RMD. */
export function computeNutrition(d: OnboardingData): NutritionNumbers {
  const heightM = d.heightCm / 100;
  const bmi = d.weightKg / (heightM * heightM);
  const bmrMifflin = 10 * d.weightKg + 6.25 * d.heightCm - 5 * d.age + (d.sex === 'M' ? 5 : -161);
  const leanMassKg = d.bodyFatPct ? d.weightKg * (1 - d.bodyFatPct / 100) : null;
  const bmrKatch = leanMassKg ? 370 + 21.6 * leanMassKg : null;
  const bmr = bmrKatch ? (bmrMifflin + bmrKatch) / 2 : bmrMifflin;
  const tdee = bmr * ACTIVITY_FACTOR[d.activity];
  // Cuando llegue a 9.000–10.000 pasos el gasto sube (como en el plan RMD).
  const tdeeActive = d.activity === 'LOW' ? bmr * 1.53 : tdee;

  // Déficit moderado: con poco sueño, más suave (hambre, rendimiento y pérdida de músculo).
  const poorSleep = d.sleepHours != null && d.sleepHours < 6.5;
  let change: number;
  if (d.goal === 'LOSE_FAT') change = -Math.min(tdee * (poorSleep ? 0.17 : 0.2), poorSleep ? 450 : 550);
  else if (d.goal === 'RECOMP') change = -Math.min(tdee * 0.1, 300);
  else change = Math.min(tdee * 0.08, 250);
  const minKcal = d.sex === 'F' ? 1300 : 1500;
  const avgKcal = Math.max(round(tdee + change, 10), minKcal);
  // 5 días de pesas y 2 de descanso; la media semanal queda igual.
  const weightsKcal = round(avgKcal * 1.035, 50);
  const restKcal = round(avgKcal * 0.915, 50);

  const proteinPerKg = d.sex === 'M' ? 1.9 : 1.8;
  let proteinG = proteinPerKg * d.weightKg;
  if (leanMassKg) proteinG = Math.min(proteinG, 2.8 * leanMassKg);
  proteinG = round(Math.min(proteinG, 220), 5);
  const fatG = round(Math.min(Math.max(0.63 * d.weightKg, d.sex === 'F' ? 45 : 50), 90), 5);
  const carbs = (kcal: number) => Math.max(round((kcal - proteinG * 4 - fatG * 9) / 4, 5), 80);

  const deficit = tdee - avgKcal;
  const weeklyLossKg: [number, number] | null =
    d.goal === 'GAIN_MUSCLE' ? null : [Math.max(0.2, (deficit * 7) / 7700 * 0.8), (deficit * 7) / 7700 * 1.2];

  return {
    bmi,
    bmrMifflin: Math.round(bmrMifflin),
    bmrKatch: bmrKatch ? Math.round(bmrKatch) : null,
    bmr: Math.round(bmr),
    tdee: round(tdee, 10),
    tdeeActive: round(tdeeActive, 10),
    avgKcal,
    weightsKcal,
    restKcal,
    proteinG,
    fatG,
    carbsWeightsG: carbs(weightsKcal),
    carbsRestG: carbs(restKcal),
    leanMassKg,
    fatMassKg: leanMassKg ? d.weightKg - leanMassKg : null,
    waterL: Math.round(d.weightKg * 0.035 * 10) / 10,
    weeklyLossKg,
  };
}

/** Escala las cantidades en g/ml/kg/L de un texto del menú ("Pechuga 180 g" -> "Pechuga 140 g"). */
export function scaleMenuText(text: string, factor: number): string {
  return text.replace(/(\d+(?:,\d+)?)\s?(g|ml|kg|L)\b/g, (_m, num: string, unit: string) => {
    const value = Number(num.replace(',', '.')) * factor;
    if (unit === 'kg' || unit === 'L') return `${fmt1(Math.max(value, 0.1))} ${unit}`;
    const rounded = value < 30 ? Math.max(round(value, 5), 5) : round(value, 10);
    return `${rounded} ${unit}`;
  });
}

/** Escala la PRIMERA cantidad de un texto de compras ("1,5 kg (crudo)", "6", "30 unidades (1 bandeja)"). */
export function scaleQtyText(text: string, factor: number): string {
  return text.replace(/(~?)(\d+(?:,\d+)?)(\s?)(kg|g|L|ml)?/, (_m, tilde: string, num: string, space: string, unit = '') => {
    const value = Number(num.replace(',', '.')) * factor;
    let out: string;
    if (unit === 'kg' || unit === 'L') out = fmt1(Math.max(value, 0.1));
    else if (unit === 'g' || unit === 'ml') out = String(value < 100 ? Math.max(round(value, 10), 10) : round(value, 50));
    else out = String(Math.max(Math.round(value), 1));
    return `${tilde}${out}${space}${unit}`;
  });
}

function guideFor(name: string, d: OnboardingData, n: NutritionNumbers): GuideSection[] {
  const generic = (id: string) => RMD_GUIDE.find((s) => s.id === id)!;
  const missing = EQUIPMENT.filter((e) => !d.equipment.includes(e));
  const injuryBlocks: GuideBlock[] = [];
  if (d.injuries.includes('KNEES')) {
    injuryBlocks.push({ type: 'callout', tone: 'warn', text: '**Rodillas:** la rutina no usa sentadilla profunda ni saltos. Si una sentadilla molesta más de 3/10, cambia a la **sentadilla isométrica en pared**. No corras por ahora; camina.' });
  }
  if (d.injuries.includes('SHOULDERS')) {
    injuryBlocks.push({ type: 'callout', tone: 'warn', text: '**Hombros:** usa siempre agarre neutro (palmas mirándose), codos a 45° y las alternativas marcadas (floor press, laterales hasta 60–70°). Face pull y rotación externa son para cuidar el hombro: no los saltes.' });
  }
  if (d.injuries.includes('BACK')) {
    injuryBlocks.push({ type: 'callout', tone: 'warn', text: '**Espalda baja:** en peso muerto rumano y sumo empieza con poco peso y espalda recta; si molesta, cambia a **hip thrust** o **puente de glúteo**. Dead bug y Pallof press ayudan a estabilizar.' });
  }

  return [
    {
      id: 'evaluacion',
      emoji: '📋',
      title: 'Tu evaluación',
      summary: 'Tus números, tu meta y por qué este ritmo.',
      blocks: [
        { type: 'p', text: `Objetivo: **${GOAL_LABELS_ES[d.goal].toLowerCase()}**. Comerás unas **${formatInt(n.avgKcal)} kcal de media** y entrenarás fuerza en casa 4–5 días, caminando cada vez más.` },
        ...(n.weeklyLossKg
          ? [{ type: 'callout' as const, tone: 'success' as const, text: `**Ritmo esperado:** ${fmt1(n.weeklyLossKg[0])}–${fmt1(n.weeklyLossKg[1])} kg por semana (casi todo grasa), ganando fuerza. Juzga por el promedio semanal y la cintura.` }]
          : [{ type: 'callout' as const, tone: 'success' as const, text: '**Meta:** subir 0,1–0,3 kg por semana ganando fuerza, sin acumular grasa de más.' }]),
        { type: 'heading', text: 'Tus números' },
        {
          type: 'table',
          headers: ['Dato', 'Valor', 'Qué significa'],
          rows: [
            ['Sexo / edad', `${SEX_LABELS_ES[d.sex]} · ${d.age} años`, 'Se usan para calcular tu gasto en reposo'],
            ['Peso / estatura', `${fmt1(d.weightKg)} kg / ${Math.round(d.heightCm)} cm`, `IMC ${fmt1(n.bmi)}`],
            ...(d.bodyFatPct
              ? [['% grasa', `${fmt1(d.bodyFatPct)} %`, `Masa grasa ≈ ${fmt1(n.fatMassKg!)} kg · masa libre de grasa ≈ ${fmt1(n.leanMassKg!)} kg`]]
              : [['% grasa', 'No indicado', 'Si lo mides (balanza de bioimpedancia o nutricionista), el cálculo es más preciso']]),
            ...(d.waistCm ? [['Cintura', `${fmt1(d.waistCm)} cm`, `Meta de salud: menos de ${Math.round(d.heightCm / 2)} cm (la mitad de tu estatura)`]] : []),
            ['TMB (Mifflin-St Jeor)', `≈ ${formatInt(n.bmrMifflin)} kcal`, 'Gasto en reposo absoluto'],
            ...(n.bmrKatch ? [['TMB (Katch-McArdle)', `≈ ${formatInt(n.bmrKatch)} kcal`, `Usa tu % grasa; se usa la media: ~${formatInt(n.bmr)} kcal`]] : []),
            ['Gasto diario actual (TDEE)', `≈ ${formatInt(n.tdee)} kcal`, ACTIVITY_LABELS_ES[d.activity]],
            ['Calorías objetivo', `${formatInt(n.weightsKcal)} kcal día de pesas / ${formatInt(n.restKcal)} kcal día de descanso`, `Media semanal ≈ ${formatInt(n.avgKcal)} kcal`],
            ['Proteína', `${n.proteinG} g todos los días`, 'Protege el músculo y sacia'],
          ],
        },
        ...(d.sleepHours != null && d.sleepHours < 6.5
          ? [{ type: 'p' as const, text: `**Por qué no más agresivo:** con ${fmt1(d.sleepHours)} h de sueño, un déficit grande dispara el hambre, baja el rendimiento y hace perder más músculo. Dormir 7–7,5 h es la mejor palanca del plan.` }]
          : []),
        ...injuryBlocks,
        ...(missing.length
          ? [{ type: 'callout' as const, tone: 'info' as const, text: `**Equipo que no marcaste:** ${missing.map((m) => EQUIPMENT_LABELS_ES[m]).join(', ')}. Cada ejercicio tiene una **alternativa** (↺) con bandas, el suelo o el propio peso: úsala.` }]
          : []),
        { type: 'callout', tone: 'warn', text: 'Este plan es una guía general calculada con tus datos, no reemplaza a un médico o nutricionista. Si tienes una condición médica, estás embarazada o tomas medicamentos, consúltalo antes de empezar.' },
      ],
    },
    {
      id: 'rutina',
      emoji: '🏋️',
      title: 'Rutina: semana tipo y cómo leerla',
      summary: 'Torso/Pierna x2 en casa + sábado opcional, calentamiento, RIR y tempo.',
      blocks: [
        { type: 'p', text: 'Entrenarás fuerza **4 días fijos (Torso/Pierna x2)** más un sábado opcional de pecho y brazos, 45–75 min por sesión, con un día de cardio suave y otro de descanso total. **El músculo crece entre sesiones, no durante ellas.**' },
        ...generic('rutina').blocks.filter((b) => b.type !== 'p'),
      ],
    },
    generic('progresion'),
    {
      id: 'cardio',
      emoji: '🚶',
      title: 'Cardio y pasos',
      summary: 'Pasos diarios y zona 2.',
      blocks: [
        generic('cardio').blocks[0]!,
        { type: 'p', text: 'Los pasos te dan más gasto que 30 min de correr y no te cansan para entrenar. Si quieres correr, empieza cuando tus rodillas estén bien y llevas varias semanas entrenando.' },
      ],
    },
    {
      id: 'alimentacion',
      emoji: '🍽️',
      title: 'Plan de alimentación',
      summary: 'Calorías y macros, horario de comidas, alcohol y comer fuera.',
      blocks: [
        { type: 'p', text: `Comerás **${formatInt(n.weightsKcal)} kcal los días de pesas y ${formatInt(n.restKcal)} kcal los de descanso**, con **${n.proteinG} g de proteína** todos los días, en 4 comidas (con merienda antes de entrenar).` },
        {
          type: 'table',
          headers: ['', 'Día de pesas (lun, mar, jue, vie, sáb)', 'Día de descanso (mié, dom)'],
          rows: [
            ['Calorías', `${formatInt(n.weightsKcal)} kcal`, `${formatInt(n.restKcal)} kcal`],
            ['Proteína', `${n.proteinG} g`, `${n.proteinG} g`],
            ['Carbohidratos', `${n.carbsWeightsG} g`, `${n.carbsRestG} g`],
            ['Grasas', `${n.fatG} g`, `${n.fatG} g`],
            ['Fibra', '25–35 g', '25–35 g'],
          ],
        },
        { type: 'p', text: 'El menú de 7 días (pestaña **Comidas**) tiene las mismas comidas que el plan de Richard con las **porciones ajustadas a tus calorías**; los totales son aproximados (± 5–10 %). Ensalada y verduras sin límite real. Si un sábado no entrenas, cómelo como día de descanso.' },
        ...generic('alimentacion').blocks.filter((b) => b.type === 'heading' || (b.type === 'table' && b.headers[0] === 'Comida') || b.type === 'callout'),
        { type: 'heading', text: 'Comiendo fuera (menú o chifa)' },
        { type: 'p', text: 'Pide la proteína a la plancha o al vapor, una sola porción de carbohidrato (arroz o papa, no ambos), y evita lo frito y las salsas con crema.' },
      ],
    },
    generic('intercambios'),
    {
      id: 'pre-post',
      emoji: '⚡',
      title: 'Antes y después de entrenar · Hidratación',
      summary: 'Qué comer pre y post, café, y cuánta agua tomar.',
      blocks: [
        generic('pre-post').blocks[0]!,
        { type: 'heading', text: 'Hidratación' },
        {
          type: 'list',
          items: [
            `**Base:** ${fmt1(n.waterL)} L de agua al día (35 ml por kg). El café y el té cuentan; las gaseosas normales y jugos no.`,
            '**Al entrenar:** +500–750 ml por hora de sesión.',
            '**Control:** orina amarillo claro. Oscura = te falta agua.',
          ],
        },
      ],
    },
    {
      id: 'suplementos',
      emoji: '💊',
      title: 'Suplementos (opcionales)',
      summary: 'Lo básico con evidencia; nada es obligatorio.',
      blocks: [
        { type: 'p', text: 'Ninguno es obligatorio: la comida y el entrenamiento hacen el 95 %. Si los usas, estos tienen buena evidencia.' },
        {
          type: 'table',
          headers: ['Suplemento', 'Dosis', 'Nota'],
          rows: [
            ...(d.age >= 18 ? [['Creatina monohidratada', '3–5 g/día con una comida', 'Más fuerza y masa magra; sube 1–2 kg de agua dentro del músculo (no es grasa)']] : []),
            ['Proteína whey', '1 scoop (25–30 g) donde el menú lo indica', `Solo para llegar a ${n.proteinG} g de proteína`],
            ['Omega 3', '1–2 g de EPA+DHA con almuerzo o cena', 'Salud cardiovascular; no quema grasa'],
            ['Vitamina D3', '1.000–2.000 UI/día', 'Solo si sale baja en un análisis'],
          ],
        },
        generic('suplementos').blocks.find((b) => b.type === 'table' && b.headers[0] === 'Producto')!,
      ],
    },
    {
      id: 'habitos',
      emoji: '😴',
      title: 'Recuperación y hábitos',
      summary: 'Sueño, estrés, pasos y movilidad.',
      blocks: generic('habitos').blocks.filter((b) => b.type !== 'callout' && !(b.type === 'list' && b.items[0]?.startsWith('Alcohol'))),
    },
    generic('seguimiento'),
    {
      id: 'proximos-pasos',
      emoji: '✅',
      title: 'Próximos pasos esta semana',
      summary: 'Tu checklist para arrancar.',
      blocks: [
        {
          type: 'checklist',
          id: 'next-steps',
          items: [
            'Tomarte medidas (cintura, cadera, pecho, brazo, muslo) y fotos iniciales',
            'Revisar qué equipo tienes en casa y probar las alternativas',
            'Hacer la semana 1 de entreno con pesos fáciles y anotarlos',
            'Hacer la lista de compras de la semana',
            'Si tienes una condición médica, consultarlo antes de empezar',
          ],
        },
      ],
    },
  ] as GuideSection[];
}

/** Arma el programa completo de una persona a partir de su perfil. */
export function buildPersonalProgram(name: string, d: OnboardingData, today: string): ProgramSpec {
  const n = computeNutrition(d);
  const factor = {
    WEIGHTS: Math.min(Math.max(n.weightsKcal / RMD_KCAL.WEIGHTS, 0.55), 1.45),
    REST: Math.min(Math.max(n.restKcal / RMD_KCAL.REST, 0.55), 1.45),
  };
  const avgFactor = (5 * factor.WEIGHTS + 2 * factor.REST) / 7;

  return {
    name: `Plan de ${name} · 12 semanas`,
    startDate: mondayOfCurrentWeek(),
    guide: guideFor(name, d, n),
    nutrition: {
      WEIGHTS: [n.weightsKcal, n.proteinG, n.carbsWeightsG, n.fatG],
      REST: [n.restKcal, n.proteinG, n.carbsRestG, n.fatG],
    } satisfies Partial<Record<DayType, [number, number, number, number]>>,
    mealDays: RMD_MEALS.map((day) => {
      const f = factor[day.dayType === 'REST' ? 'REST' : 'WEIGHTS'];
      return {
        weekday: day.weekday,
        label: day.label,
        dayType: day.dayType,
        calories: round(day.calories * f, 10),
        proteinG: Math.round(day.proteinG * f),
        meals: day.meals.map((text) => scaleMenuText(text, f)),
      };
    }),
    shopping: RMD_SHOPPING.map((item) => ({
      ...item,
      weekly: /\d/.test(item.weekly) && !item.weekly.includes('semanas') ? scaleQtyText(item.weekly, avgFactor) : item.weekly,
      monthly: /\d/.test(item.monthly) && !item.name.startsWith('Aceite') ? scaleQtyText(item.monthly, avgFactor) : item.monthly,
    })),
    supplements: [
      ...(d.age >= 18
        ? [{ name: 'Creatina monohidratada', dose: '3–5 g', timeOfDay: '07:00', notes: 'Opcional. Con una comida, todos los días.', isActive: true }]
        : []),
      { name: 'Proteína whey', dose: '1 scoop (25–30 g)', timeOfDay: '17:30', notes: 'Donde el menú lo indica.', isActive: true },
      { name: 'Omega 3', dose: '1–2 g de EPA+DHA', timeOfDay: '13:00', notes: 'Opcional. Con almuerzo o cena.', isActive: false },
      { name: 'Vitamina D3', dose: '1.000–2.000 UI/día', timeOfDay: '13:00', notes: 'Solo si sale baja en un análisis.', isActive: false },
    ],
    measurement: {
      date: today,
      weightKg: d.weightKg,
      bodyFatPct: d.bodyFatPct ?? null,
      waistCm: d.waistCm ?? null,
      notes: `Evaluación inicial: ${Math.round(d.heightCm)} cm, IMC ${fmt1(n.bmi)}.`,
    },
  };
}

