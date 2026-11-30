// Programa de Richard: "Plan de entrenamiento y nutrición – RMD" (documento del 29 nov 2026).
// Todo el contenido del documento está aquí: rutina, progresión, menú, compras, suplementos y guía.
import type { GuideSection } from '@fitplan/shared';
import type { BlockType, DayType, PrismaClient } from '../../generated/prisma/client';

export const RMD_PLAN_NAME = 'Plan RMD · 12 semanas';
/** Lunes siguiente al documento (29 nov 2026). */
export const RMD_START_DATE = '2026-11-30';

// ---------- Rutina ----------

type Reps = [f1: string, f2: string, f3: string];

interface ExerciseData {
  name: string;
  sets: number;
  reps: Reps;
  restSeconds: number;
  restLabel: string;
  tempo?: string;
  alternative: string;
}

interface BlockData {
  type: BlockType;
  title: string;
  durationMin?: number;
  notes?: string;
  exercises?: ExerciseData[];
}

interface DayData {
  weekday: number;
  title: string;
  dayType: DayType;
  notes?: string;
  blocks: BlockData[];
}

const all = (reps: string): Reps => [reps, reps, reps];

const torsoWarmup: BlockData = {
  type: 'WARMUP',
  title: 'Calentamiento (8–10 min)',
  durationMin: 10,
  notes:
    '1) 3 min de marcha rápida, bicicleta o elíptica. 2) Separación de banda (band pull-apart) 2x15, rotación externa con banda 1x15 por brazo, flexiones escapulares 1x10, gato-camello 1x8. 3) Dos series de aproximación del primer ejercicio: 10 reps al 50 % y 5 reps al 75 % del peso de trabajo.',
};

const legWarmup: BlockData = {
  type: 'WARMUP',
  title: 'Calentamiento (8–10 min)',
  durationMin: 10,
  notes:
    '1) 3 min de marcha rápida, bicicleta o elíptica. 2) Puente de glúteo 2x12, sentadilla al banco sin peso 2x10, extensión terminal de rodilla con banda 2x15, balanceo de tobillo contra pared 10 por lado, estiramiento de flexor de cadera 30 s por lado. 3) Dos series de aproximación del primer ejercicio: 10 reps al 50 % y 5 reps al 75 % del peso de trabajo.',
};

const legFinisher: BlockData = {
  type: 'CARDIO',
  title: 'Final de sesión (opcional, desde la semana 5)',
  durationMin: 10,
  notes: 'Bicicleta a ritmo moderado-alto, RPE 6–7.',
};

const mobility: BlockData = {
  type: 'MOBILITY',
  title: 'Movilidad (10 min)',
  durationMin: 10,
  notes:
    'Gato-camello 10, apertura torácica de lado 8 por lado, estiramiento de pectoral en marco de puerta 30 s por lado, flexor de cadera 30 s por lado, sentadilla profunda asistida 30 s, rotación externa con banda 15 por brazo.',
};

export const days: DayData[] = [
  {
    weekday: 1,
    title: 'Torso A — énfasis pecho',
    dayType: 'WEIGHTS',
    notes: '65–75 min.',
    blocks: [
      torsoWarmup,
      {
        type: 'WEIGHTS',
        title: 'Torso A',
        exercises: [
          { name: 'Press inclinado (15–30°) con mancuernas, agarre neutro', sets: 3, reps: ['10–12', '8–10', '6–8'], restSeconds: 120, restLabel: '2–3 min', tempo: '3-1-1-0', alternative: 'Floor press (en el suelo) si molesta el hombro; flexiones con pies elevados' },
          { name: 'Remo a una mano apoyado en banco', sets: 3, reps: ['10–12', '8–12', '8–10'], restSeconds: 120, restLabel: '2 min', tempo: '2-0-1-1', alternative: 'Remo con banda anclada' },
          { name: 'Press plano con mancuernas, agarre neutro', sets: 3, reps: ['12–15', '10–12', '8–10'], restSeconds: 120, restLabel: '2 min', tempo: '3-1-1-0', alternative: 'Flexiones (manos en banco si cuesta)' },
          { name: 'Jalón con banda o dominada asistida con banda', sets: 3, reps: ['10–12', '8–12', '6–10'], restSeconds: 120, restLabel: '2 min', tempo: '2-0-1-1', alternative: 'Pullover con mancuerna' },
          { name: 'Elevación lateral con mancuernas', sets: 3, reps: ['12–15', '12–15', '10–12'], restSeconds: 60, restLabel: '60–90 s', tempo: '2-0-1-0', alternative: 'Con banda; sube solo hasta 60–70° si duele' },
          { name: 'Curl inclinado con mancuernas', sets: 3, reps: ['10–12', '10–12', '8–10'], restSeconds: 60, restLabel: '60–90 s', tempo: '3-0-1-0', alternative: 'Curl con banda' },
          { name: 'Extensión de tríceps acostado con mancuernas, agarre neutro', sets: 3, reps: ['12–15', '10–12', '10–12'], restSeconds: 60, restLabel: '60–90 s', tempo: '3-0-1-0', alternative: 'Jalón de tríceps con banda' },
          { name: 'Face pull con banda (salud del hombro)', sets: 2, reps: all('15–20'), restSeconds: 60, restLabel: '60 s', tempo: '2-0-1-1', alternative: 'Separación de banda' },
        ],
      },
    ],
  },
  {
    weekday: 2,
    title: 'Pierna A — glúteo y femoral (rodilla-amable)',
    dayType: 'WEIGHTS',
    notes: '55–65 min. Sin sentadilla profunda con barra.',
    blocks: [
      legWarmup,
      {
        type: 'WEIGHTS',
        title: 'Pierna A',
        exercises: [
          { name: 'Peso muerto rumano con mancuernas', sets: 3, reps: ['10–12', '8–10', '6–8'], restSeconds: 120, restLabel: '2–3 min', tempo: '3-0-1-0', alternative: 'Buenos días con banda' },
          { name: 'Sentadilla goblet a banco (siéntate y sube)', sets: 3, reps: ['10–12', '8–12', '8–10'], restSeconds: 120, restLabel: '2 min', tempo: '3-1-1-0', alternative: 'Sentadilla en pared (isométrica) 3x30–45 s si duele la rodilla' },
          { name: 'Hip thrust con espalda en banco y mancuerna', sets: 3, reps: ['12–15', '10–12', '8–12'], restSeconds: 120, restLabel: '2 min', tempo: '2-1-1-1', alternative: 'Puente de glúteo en el suelo' },
          { name: 'Curl femoral con toalla deslizante o banda', sets: 3, reps: ['10–12', '10–12', '8–12'], restSeconds: 90, restLabel: '90 s', tempo: '3-0-1-0', alternative: 'Curl femoral con mancuerna entre pies, boca abajo' },
          { name: 'Elevación de talones de pie', sets: 3, reps: ['15–20', '12–15', '12–15'], restSeconds: 60, restLabel: '60 s', tempo: '2-1-1-1', alternative: 'A una pierna con mancuerna' },
          { name: 'Dead bug (core)', sets: 3, reps: all('8 por lado'), restSeconds: 60, restLabel: '60 s', tempo: 'lento', alternative: 'Plancha 30–45 s' },
        ],
      },
      legFinisher,
    ],
  },
  {
    weekday: 3,
    title: 'Cardio zona 2 + movilidad',
    dayType: 'REST',
    notes: '40–50 min. Día de descanso para la nutrición.',
    blocks: [
      {
        type: 'CARDIO',
        title: 'Zona 2',
        durationMin: 30,
        notes:
          '30 min en semanas 1–4 y 40 min en semanas 5–12. 110–130 lpm: puedes hablar en frases, no cantar. Bicicleta, elíptica o caminata en subida.',
      },
      mobility,
    ],
  },
  {
    weekday: 4,
    title: 'Torso B — énfasis espalda y hombro',
    dayType: 'WEIGHTS',
    notes: '65–75 min.',
    blocks: [
      torsoWarmup,
      {
        type: 'WEIGHTS',
        title: 'Torso B',
        exercises: [
          { name: 'Remo con mancuernas pecho apoyado en banco inclinado', sets: 3, reps: ['10–12', '8–10', '6–8'], restSeconds: 120, restLabel: '2–3 min', tempo: '2-0-1-1', alternative: 'Remo con banda sentado' },
          { name: 'Press de hombro sentado con mancuernas, agarre neutro, respaldo a 75–80°', sets: 3, reps: ['10–12', '8–10', '6–8'], restSeconds: 120, restLabel: '2–3 min', tempo: '3-0-1-0', alternative: 'Press inclinado alto (45°); si duele, cambia por 2 series más de laterales' },
          { name: 'Dominada asistida con banda o jalón con banda', sets: 3, reps: ['6–10', '6–10', '5–8'], restSeconds: 120, restLabel: '2 min', tempo: '3-0-1-0', alternative: 'Pullover con mancuerna' },
          { name: 'Aperturas con mancuernas en el suelo', sets: 3, reps: ['12–15', '10–12', '10–12'], restSeconds: 90, restLabel: '90 s', tempo: '3-1-1-0', alternative: 'Cruce de bandas' },
          { name: 'Pájaros (deltoides posterior) con mancuernas', sets: 3, reps: all('12–15'), restSeconds: 60, restLabel: '60–90 s', tempo: '2-0-1-1', alternative: 'Separación de banda' },
          { name: 'Curl martillo', sets: 3, reps: ['10–12', '10–12', '8–10'], restSeconds: 60, restLabel: '60–90 s', tempo: '3-0-1-0', alternative: 'Curl martillo con banda' },
          { name: 'Press cerrado con mancuernas, agarre neutro', sets: 3, reps: ['12–15', '10–12', '8–10'], restSeconds: 90, restLabel: '90 s', tempo: '3-0-1-0', alternative: 'Flexiones diamante con manos en banco' },
          { name: 'Rotación externa con banda', sets: 2, reps: all('15 por brazo'), restSeconds: 60, restLabel: '60 s', tempo: '2-0-2-0', alternative: 'Rotación acostado de lado con mancuerna ligera' },
        ],
      },
    ],
  },
  {
    weekday: 5,
    title: 'Pierna B — cuádriceps (rodilla-amable) + core',
    dayType: 'WEIGHTS',
    notes:
      '55–65 min. Los isométricos de rodilla (pared, sentadilla española) suelen reducir el dolor de rodilla durante un rato después; úsalos también como calentamiento si te molestan.',
    blocks: [
      legWarmup,
      {
        type: 'WEIGHTS',
        title: 'Pierna B',
        exercises: [
          { name: 'Peso muerto con mancuernas (tipo sumo, mancuerna al centro)', sets: 3, reps: ['10–12', '8–10', '6–8'], restSeconds: 120, restLabel: '2–3 min', tempo: '2-0-1-0', alternative: 'Hip thrust pesado' },
          { name: 'Step-up a cajón bajo (25–35 cm)', sets: 3, reps: ['10 por pierna', '8–10 por pierna', '8 por pierna'], restSeconds: 90, restLabel: '90 s', tempo: '2-0-1-0', alternative: 'Zancada inversa asistida (agarrado de algo)' },
          { name: 'Sentadilla isométrica en pared (90–110° de rodilla)', sets: 3, reps: ['30 s', '45 s', '45–60 s'], restSeconds: 90, restLabel: '90 s', tempo: 'isométrico', alternative: 'Sentadilla española con banda detrás de las rodillas' },
          { name: 'Puente de glúteo a una pierna', sets: 3, reps: all('10–12 por pierna'), restSeconds: 60, restLabel: '60–90 s', tempo: '2-1-1-1', alternative: 'Puente a dos piernas con mancuerna' },
          { name: 'Abducción con banda (de pie o sentado)', sets: 2, reps: all('15–20'), restSeconds: 60, restLabel: '60 s', tempo: '2-0-1-1', alternative: 'Caminata lateral con banda 2x12 pasos' },
          { name: 'Pallof press con banda', sets: 3, reps: all('10 por lado'), restSeconds: 60, restLabel: '60 s', tempo: '2-2-1-0', alternative: 'Plancha lateral 20–30 s' },
          { name: 'Crunch inverso en banco', sets: 3, reps: all('10–15'), restSeconds: 60, restLabel: '60 s', tempo: '2-0-1-1', alternative: 'Elevación de rodillas colgado' },
        ],
      },
      legFinisher,
    ],
  },
  {
    weekday: 6,
    title: 'Pecho y brazos (opcional) o zona 2',
    dayType: 'WEIGHTS',
    notes:
      'Opcional desde la semana 3. Solo si duermes 6,5 h o más y no tienes dolor articular: es tu "premio", volumen extra en lo que te gusta. Si no lo haces, haz zona 2 y come como día de descanso. 45 min.',
    blocks: [
      torsoWarmup,
      {
        type: 'WEIGHTS',
        title: 'Pecho y brazos',
        exercises: [
          { name: 'Press inclinado con mancuernas', sets: 3, reps: all('10–12'), restSeconds: 120, restLabel: '2 min', alternative: 'Flexiones con pies elevados' },
          { name: 'Cruce de bandas o aperturas en el suelo', sets: 3, reps: all('12–15'), restSeconds: 90, restLabel: '90 s', alternative: 'Flexiones con pausa abajo' },
          { name: 'Curl con mancuernas alterno + curl martillo (superserie)', sets: 3, reps: all('10 + 10'), restSeconds: 90, restLabel: '90 s', alternative: 'Bandas' },
          { name: 'Jalón de tríceps con banda + flexiones cerradas (superserie)', sets: 3, reps: all('12 + máx. RIR 2'), restSeconds: 90, restLabel: '90 s', alternative: 'Extensión acostado' },
          { name: 'Elevación lateral', sets: 3, reps: all('15–20'), restSeconds: 60, restLabel: '60 s', alternative: 'Con banda' },
        ],
      },
      {
        type: 'CARDIO',
        title: 'Alternativa: zona 2',
        durationMin: 30,
        notes: 'Si no haces pesas: 30 min (sem. 1–4) o 40 min (sem. 5–12) a 110–130 lpm.',
      },
    ],
  },
  {
    weekday: 7,
    title: 'Descanso total: solo pasos',
    dayType: 'REST',
    notes: 'Descanso total. Cumple tu meta de pasos y la movilidad.',
    blocks: [mobility],
  },
];

export const mesocycles = [
  { order: 1, name: 'Fase 1', startWeek: 1, endWeek: 4, notes: 'Adaptación (sem. 1–3) y descarga (sem. 4). Reps F1.' },
  { order: 2, name: 'Fase 2', startWeek: 5, endWeek: 8, notes: 'Hipertrofia (sem. 5–7) y descarga (sem. 8). Reps F2.' },
  { order: 3, name: 'Fase 3', startWeek: 9, endWeek: 12, notes: 'Fuerza-hipertrofia (sem. 9–11), descarga y test (sem. 12). Reps F3.' },
];

/** Calorías y macros: iguales las 12 semanas. */
const NUTRITION: Partial<Record<DayType, [kcal: number, p: number, c: number, f: number]>> = {
  WEIGHTS: [2200, 185, 220, 60],
  REST: [1950, 185, 160, 60],
};

export const planWeeks = [
  { week: 1, phase: 'Adaptación', setsLabel: '2', baseSets: 2, boostedCount: 0, rir: '3–4', focus: 'Aprende la técnica; elige pesos fáciles. Agujetas normales.', stepsGoal: 7000, zone2Min: 30 },
  { week: 2, phase: 'Adaptación', setsLabel: '2–3', baseSets: 3, boostedCount: 0, rir: '3', focus: 'Sube peso donde llegaste arriba del rango.', stepsGoal: 7000, zone2Min: 30 },
  { week: 3, phase: 'Adaptación', setsLabel: '3', baseSets: 3, boostedCount: 0, rir: '2', focus: 'Empieza el sábado opcional.', stepsGoal: 8000, zone2Min: 30 },
  { week: 4, phase: 'Descarga', setsLabel: '2', baseSets: 2, boostedCount: 0, rir: '4', focus: 'Mismo peso, mitad de series. Mide fuerza y medidas.', stepsGoal: 8000, zone2Min: 30 },
  { week: 5, phase: 'Hipertrofia', setsLabel: '3', baseSets: 3, boostedCount: 0, rir: '2', focus: 'Reps de F2.', stepsGoal: 9000, zone2Min: 40 },
  { week: 6, phase: 'Hipertrofia', setsLabel: '3 (4 en el ejercicio 1)', baseSets: 3, boostedCount: 1, rir: '2', focus: 'Sube peso o reps.', stepsGoal: 9000, zone2Min: 40 },
  { week: 7, phase: 'Hipertrofia', setsLabel: '3 (4 en ejercicios 1–2)', baseSets: 3, boostedCount: 2, rir: '1–2', focus: 'Semana más dura de la fase.', stepsGoal: 9000, zone2Min: 40 },
  { week: 8, phase: 'Descarga', setsLabel: '2', baseSets: 2, boostedCount: 0, rir: '4', focus: 'Recupera; revisa dolor de hombro y rodilla.', stepsGoal: 9000, zone2Min: 40 },
  { week: 9, phase: 'Fuerza-hipertrofia', setsLabel: '3', baseSets: 3, boostedCount: 0, rir: '2', focus: 'Reps de F3 en el ejercicio 1–2, el resto 8–12.', stepsGoal: 10000, zone2Min: 40 },
  { week: 10, phase: 'Fuerza-hipertrofia', setsLabel: '3–4', baseSets: 3, boostedCount: 2, rir: '1–2', focus: 'Sube peso.', stepsGoal: 10000, zone2Min: 40 },
  { week: 11, phase: 'Fuerza-hipertrofia', setsLabel: '4 en principales', baseSets: 3, boostedCount: 2, rir: '1', focus: 'Máxima exigencia del plan.', stepsGoal: 10000, zone2Min: 40 },
  { week: 12, phase: 'Descarga + test', setsLabel: '2', baseSets: 2, boostedCount: 0, rir: '3–4', focus: 'Jueves y viernes: test de reps y fotos finales.', stepsGoal: 10000, zone2Min: 40 },
];

// ---------- Menú de 7 días (pesos en cocido salvo que diga crudo) ----------

const MONDAY_BREAKFAST =
  'Avena 60 g cocida en 200 ml de leche descremada + 30 g de proteína whey + 1 plátano + 2 huevos revueltos';
const TUESDAY_BREAKFAST = '2 panes integrales + 2 huevos + 3 claras + queso fresco 30 g + papaya 200 g';

export type MealsTuple = [desayuno: string, almuerzo: string, merienda: string, cena: string];

export const MEAL_SLOTS = [
  { name: 'Desayuno', time: '07:00' },
  { name: 'Almuerzo', time: '13:00' },
  { name: 'Merienda pre-entreno', time: '17:30' },
  { name: 'Cena post-entreno', time: '20:45' },
];

export const mealDays: { weekday: number; label: string; dayType: DayType; calories: number; proteinG: number; meals: MealsTuple }[] = [
  {
    weekday: 1,
    label: 'Lunes (pesas)',
    dayType: 'WEIGHTS',
    calories: 2200,
    proteinG: 195,
    meals: [
      MONDAY_BREAKFAST,
      'Pechuga a la plancha 180 g + arroz 150 g + lentejas 100 g + ensalada 200 g + 10 g aceite de oliva + ají',
      'Yogur griego natural 200 g + 1 manzana',
      'Bonito al horno 180 g + papa sancochada 200 g + verduras salteadas 200 g + palta 50 g',
    ],
  },
  {
    weekday: 2,
    label: 'Martes (pesas)',
    dayType: 'WEIGHTS',
    calories: 2120,
    proteinG: 180,
    meals: [
      TUESDAY_BREAKFAST,
      'Lomo saltado adaptado: lomo fino 150 g, cebolla y tomate 200 g, arroz 200 g, 10 g aceite, sin papas fritas',
      'Whey 30 g en 250 ml de leche descremada + 1 plátano',
      'Pechuga al horno 180 g + camote 200 g + ensalada 200 g + 5 g aceite',
    ],
  },
  {
    weekday: 3,
    label: 'Miércoles (descanso)',
    dayType: 'REST',
    calories: 1940,
    proteinG: 190,
    meals: [
      'Omelette de 2 huevos + 4 claras con espinaca y tomate + 2 panes integrales + palta 40 g + yogur griego 150 g',
      'Ceviche de pescado (perico, jurel o corvina) 200 g crudo + camote 150 g + choclo 60 g + lechuga',
      'Whey 30 g en agua + 20 g de maní + 2 mandarinas',
      'Pechuga 180 g + quinoa 180 g + verduras 250 g + 10 g aceite',
    ],
  },
  {
    weekday: 4,
    label: 'Jueves (pesas)',
    dayType: 'WEIGHTS',
    calories: 2220,
    proteinG: 195,
    meals: [
      `Igual que el lunes: ${MONDAY_BREAKFAST}`,
      'Seco de pollo light: pechuga 180 g + frejol canario 100 g + arroz 150 g + ensalada criolla 150 g + 10 g aceite',
      'Yogur griego 200 g + 30 g avena + 1 cdta de miel',
      'Perico o tilapia a la plancha 200 g + papa 250 g + verduras 200 g + palta 50 g',
    ],
  },
  {
    weekday: 5,
    label: 'Viernes (pesas)',
    dayType: 'WEIGHTS',
    calories: 2100,
    proteinG: 190,
    meals: [
      `Igual que el martes + whey 30 g en agua: ${TUESDAY_BREAKFAST} + whey 30 g en agua`,
      'Arroz con pollo light: pechuga 180 g + arroz verde 230 g + arvejas y zanahoria 100 g + ensalada 150 g + 5 g aceite',
      'Yogur griego 150 g + 1 plátano',
      'Parrilla: lomo de res 150 g a la plancha + camote 200 g + ensalada 200 g',
    ],
  },
  {
    weekday: 6,
    label: 'Sábado (pesas o zona 2)',
    dayType: 'WEIGHTS',
    calories: 2050,
    proteinG: 175,
    meals: [
      `Igual que el lunes: ${MONDAY_BREAKFAST}`,
      'Pollo a la brasa: 1/4 pecho sin piel + ensalada grande sin mayonesa + 120 g de papas fritas + 1 cda de ají + bebida zero',
      'Whey 30 g en agua + 1 plátano',
      'Tortilla de 2 huevos + 3 claras con verduras + 1 pan integral',
    ],
  },
  {
    weekday: 7,
    label: 'Domingo (descanso)',
    dayType: 'REST',
    calories: 1950,
    proteinG: 185,
    meals: [
      '2 panes integrales + 2 huevos + palta 50 g + yogur griego 150 g',
      'Bonito a la plancha 200 g + quinoa 150 g + ensalada 250 g + 10 g aceite',
      'Whey 30 g en agua + 1 manzana + 20 g de maní',
      'Pechuga 150 g + papa 150 g + verduras 200 g',
    ],
  },
];

// ---------- Lista de compras (semanal del documento; mensual = 4 semanas) ----------

export const shopping: { category: string; name: string; weekly: string; monthly: string; perishable?: boolean }[] = [
  { category: 'Proteínas', name: 'Pechuga de pollo sin piel', weekly: '1,5 kg (crudo)', monthly: '6 kg (crudo)', perishable: true },
  { category: 'Proteínas', name: 'Pescado fresco (bonito, perico, jurel, corvina)', weekly: '1,1 kg', monthly: '4,4 kg', perishable: true },
  { category: 'Proteínas', name: 'Lomo fino o bistec magro', weekly: '450 g', monthly: '1,8 kg', perishable: true },
  { category: 'Proteínas', name: 'Huevos', weekly: '30 unidades (1 bandeja)', monthly: '120 unidades (4 bandejas)' },
  { category: 'Lácteos', name: 'Yogur griego natural sin azúcar', weekly: '1 kg', monthly: '4 kg' },
  { category: 'Lácteos', name: 'Leche descremada', weekly: '1 L', monthly: '4 L' },
  { category: 'Lácteos', name: 'Queso fresco', weekly: '250 g', monthly: '1 kg' },
  { category: 'Carbohidratos', name: 'Avena en hojuelas', weekly: '500 g', monthly: '2 kg' },
  { category: 'Carbohidratos', name: 'Pan integral', weekly: '1 bolsa (10–12 unidades)', monthly: '4 bolsas (40–48 unidades)' },
  { category: 'Carbohidratos', name: 'Arroz', weekly: '300 g crudo', monthly: '1,2 kg crudo' },
  { category: 'Carbohidratos', name: 'Quinoa', weekly: '150 g cruda', monthly: '600 g cruda' },
  { category: 'Carbohidratos', name: 'Lentejas', weekly: '250 g', monthly: '1 kg' },
  { category: 'Carbohidratos', name: 'Frejol canario', weekly: '250 g', monthly: '1 kg' },
  { category: 'Carbohidratos', name: 'Papa blanca o amarilla', weekly: '1 kg', monthly: '4 kg' },
  { category: 'Carbohidratos', name: 'Camote', weekly: '800 g', monthly: '3,2 kg' },
  { category: 'Carbohidratos', name: 'Choclo', weekly: '1 unidad', monthly: '4 unidades', perishable: true },
  { category: 'Carbohidratos', name: 'Arvejas', weekly: '200 g', monthly: '800 g', perishable: true },
  { category: 'Frutas', name: 'Plátanos', weekly: '6', monthly: '24', perishable: true },
  { category: 'Frutas', name: 'Manzanas', weekly: '3', monthly: '12', perishable: true },
  { category: 'Frutas', name: 'Papaya', weekly: '1 mediana', monthly: '4 medianas', perishable: true },
  { category: 'Frutas', name: 'Mandarinas', weekly: '6', monthly: '24', perishable: true },
  { category: 'Frutas', name: 'Granadillas', weekly: '2', monthly: '8', perishable: true },
  { category: 'Verduras', name: 'Lechuga', weekly: '2', monthly: '8', perishable: true },
  { category: 'Verduras', name: 'Tomate', weekly: '1 kg', monthly: '4 kg', perishable: true },
  { category: 'Verduras', name: 'Pepino', weekly: '3', monthly: '12', perishable: true },
  { category: 'Verduras', name: 'Cebolla roja', weekly: '1 kg', monthly: '4 kg', perishable: true },
  { category: 'Verduras', name: 'Brócoli', weekly: '2', monthly: '8', perishable: true },
  { category: 'Verduras', name: 'Vainita', weekly: '300 g', monthly: '1,2 kg', perishable: true },
  { category: 'Verduras', name: 'Zanahoria', weekly: '500 g', monthly: '2 kg', perishable: true },
  { category: 'Verduras', name: 'Espinaca', weekly: '1 atado', monthly: '4 atados', perishable: true },
  { category: 'Verduras', name: 'Zapallito italiano', weekly: '3', monthly: '12', perishable: true },
  { category: 'Condimentos', name: 'Limón', weekly: '1 kg', monthly: '4 kg', perishable: true },
  { category: 'Condimentos', name: 'Ají amarillo y ají limo · culantro · ajo', weekly: 'Para la semana', monthly: 'Reponer cada semana', perishable: true },
  { category: 'Condimentos', name: 'Especias sin sal agregada', weekly: 'Según necesites', monthly: 'Según necesites' },
  { category: 'Grasas', name: 'Palta mediana', weekly: '2', monthly: '8', perishable: true },
  { category: 'Grasas', name: 'Maní sin sal', weekly: '100 g', monthly: '400 g' },
  { category: 'Grasas', name: 'Aceite de oliva extra virgen', weekly: '1 botella de 500 ml dura ~4 semanas', monthly: '1 botella de 500 ml' },
  { category: 'Suplementos', name: 'Proteína whey', weekly: '~250 g (~8 scoops)', monthly: '~1 kg (~32 scoops)' },
];

// ---------- Suplementos (checklist diario) ----------

const supplements = [
  { name: 'Creatina monohidratada', dose: '5 g', timeOfDay: '07:00', notes: 'Con una comida. Continua, sin ciclos ni fase de carga.', isActive: true },
  { name: 'Café / cafeína', dose: '200–285 mg (2–3 mg/kg)', timeOfDay: '07:00', notes: 'Nunca después de las 14:00.', isActive: true },
  { name: 'Omega 3', dose: '1–2 g de EPA+DHA', timeOfDay: '13:00', notes: 'Con almuerzo o cena. Mira EPA+DHA en la etiqueta, no "aceite de pescado".', isActive: true },
  { name: 'Proteína whey', dose: '1–2 scoops (30–60 g)', timeOfDay: '17:30', notes: 'Donde el menú lo indica. Solo sirve para llegar a 185 g de proteína.', isActive: true },
  { name: 'Citrato de magnesio', dose: '200–300 mg (elemental)', timeOfDay: '22:00', notes: 'Opcional, antes de dormir. Si afloja el estómago, baja la dosis.', isActive: true },
  { name: 'Vitamina D3', dose: '1.000–2.000 UI/día', timeOfDay: '13:00', notes: 'Solo si sale baja en tus análisis. Con una comida con grasa, hasta repetir análisis (3 meses).', isActive: false },
];

// ---------- Guía (el resto del documento) ----------

export const RMD_GUIDE: GuideSection[] = [
  {
    id: 'evaluacion',
    emoji: '📋',
    title: 'Evaluación inicial',
    summary: 'Tus números, tu meta a 12 semanas y por qué este ritmo.',
    blocks: [
      { type: 'p', text: 'Tu objetivo es **recomposición con prioridad en perder grasa**: comerás unas 2.100 kcal de media (déficit de ~550 kcal/día), entrenarás fuerza 4–5 días y caminarás más.' },
      { type: 'callout', tone: 'success', text: '**Meta realista a 12 semanas:** bajar 6–9 kg (casi todo grasa), 6–10 cm de cintura y llegar a ~25–26 % de grasa, ganando fuerza.' },
      { type: 'heading', text: 'Tus números' },
      {
        type: 'table',
        headers: ['Dato', 'Valor', 'Qué significa'],
        rows: [
          ['Peso / estatura', '95,4 kg / 172 cm', 'IMC 32,2 (obesidad grado I)'],
          ['% grasa', '31,1 %', 'Masa grasa ≈ 29,7 kg; rango saludable masculino 12–20 %'],
          ['Masa libre de grasa', '≈ 65,7 kg', 'Base muscular decente para empezar; hay que protegerla en el déficit'],
          ['TMB (Mifflin-St Jeor)', '≈ 1.870 kcal', 'Gasto en reposo absoluto'],
          ['TMB (Katch-McArdle, usa tu % grasa)', '≈ 1.790 kcal', 'Más precisa en tu caso; uso la media: ~1.830 kcal'],
          ['TDEE actual (oficina, <6.000 pasos, entreno 4–5 días; factor ~1,45)', '≈ 2.650 kcal', 'Lo que gastas hoy en un día'],
          ['TDEE cuando llegues a 9.000–10.000 pasos', '≈ 2.800 kcal', 'El déficit crecerá solo al caminar más'],
          ['Calorías objetivo', '2.200 kcal día de pesas / 1.950 kcal día de descanso', 'Media semanal ≈ 2.130 kcal'],
          ['Ritmo de pérdida objetivo', '0,5–0,9 kg/semana (0,5–1 % del peso)', 'Más rápido = más pérdida de músculo'],
        ],
      },
      { type: 'p', text: '**Por qué no más agresivo:** con 6 h de sueño y estrés alto, un déficit grande dispara el hambre, baja el rendimiento y hace que pierdas más músculo. Dormir poco en déficit hace que hasta la mitad del peso perdido salga de masa magra en vez de grasa.' },
      { type: 'heading', text: 'Sobre el pecho y el abdomen' },
      {
        type: 'list',
        items: [
          'No existe la quema localizada: hacer press o abdominales no saca grasa de esa zona. La grasa del pecho y abdomen baja con el déficit total; el entrenamiento le da forma al músculo que queda debajo.',
          'El abdomen suele ser lo último en definirse en hombres. Espera ver cambios claros de cintura desde la semana 4–6.',
          'Revisa esto: si al palpar notas un disco firme y gomoso justo debajo del pezón (no grasa blanda), puede ser ginecomastia. Eso no se va con dieta y lo valora un endocrinólogo.',
        ],
      },
      { type: 'heading', text: 'Datos que faltaban (lo que se asumió)' },
      {
        type: 'list',
        items: [
          '**Medidas:** mide hoy cintura (a la altura del ombligo, relajado), cadera, pecho, brazo y muslo. Meta de salud: cintura menor a 86 cm (la mitad de tu estatura).',
          '**Horario:** jornada de ~10 h con ~1 h libre para entrenar, al final del día (19:00–20:30). Por eso las sesiones son de 60–75 min, no de 150.',
          '**Equipo en casa:** mancuernas ajustables (idealmente hasta 30 kg cada una), banco inclinable, bandas elásticas y barra de dominadas. Cada ejercicio trae alternativa si te falta algo.',
        ],
      },
    ],
  },
  {
    id: 'alertas',
    emoji: '🩺',
    title: 'Señales de alerta y médico',
    summary: 'Análisis, presión, hombros y rodillas, sueño y cuándo parar.',
    blocks: [
      {
        type: 'list',
        ordered: true,
        items: [
          '**Análisis de sangre** (hazlos en las semanas 1–2): hemograma, glucosa en ayunas, HbA1c, insulina basal (HOMA-IR), perfil lipídico, TGO/TGP, creatinina y urea, ácido úrico, TSH, vitamina D (25-OH) y ferritina. Opcional: testosterona total y SHBG, porque la obesidad suele bajarla. Con tu IMC y cintura probable, el riesgo de resistencia a la insulina, hígado graso y colesterol alto es real aunque no tengas síntomas.',
          '**Presión arterial:** mídela en una farmacia esta semana. Si da 140/90 o más, ve al médico antes de entrenar intenso.',
          '**Hombros y rodillas** (asumidas como molestias o lesiones antiguas sin cirugía): el plan usa ejercicios amables para articulaciones. Ve a traumatología o fisioterapia antes de empezar si tienes dolor nocturno, sensación de que se sale o falla, bloqueo, hinchazón, pérdida de fuerza, o dolor que te despierta.',
          '**Sueño:** si roncas fuerte, te despiertas cansado o te da sueño de día, pide evaluación de apnea del sueño. Es frecuente con este peso y frena la pérdida de grasa.',
          '**Para de entrenar y busca atención** si sientes dolor u opresión en el pecho, falta de aire desproporcionada, mareo o palpitaciones.',
        ],
      },
      { type: 'callout', tone: 'warn', text: '**Regla en el gimnasio:** dolor de hasta 3/10 durante el ejercicio es aceptable si al día siguiente no está peor; si pasa de eso, cambia a la alternativa.' },
    ],
  },
  {
    id: 'rutina',
    emoji: '🏋️',
    title: 'Rutina: semana tipo y cómo leerla',
    summary: 'Torso/Pierna x2 + sábado opcional, calentamiento, RIR y tempo.',
    blocks: [
      { type: 'p', text: 'Entrenarás fuerza **4 días fijos (Torso/Pierna x2)** más un día opcional de pecho y brazos, 60–75 min por sesión, con 2 días de cardio suave y 1 de descanso total.' },
      { type: 'p', text: 'Pediste 7 días de 150 min: no se recomienda. Como principiante que vuelve tras un mes parado, con 6 h de sueño, estrés alto y hombros y rodillas sensibles, ese volumen supera lo que puedes recuperar: más lesiones y abandono, no más resultados. **El músculo crece entre sesiones, no durante ellas.**' },
      { type: 'heading', text: 'Semana tipo' },
      {
        type: 'table',
        headers: ['Día', 'Sesión', 'Duración', 'Tipo de día (nutrición)'],
        rows: [
          ['Lunes', 'Torso A (énfasis pecho)', '65–75 min', 'Entreno'],
          ['Martes', 'Pierna A (énfasis glúteo y femoral)', '55–65 min', 'Entreno'],
          ['Miércoles', 'Cardio zona 2 + movilidad', '40–50 min', 'Descanso'],
          ['Jueves', 'Torso B (énfasis espalda y hombro)', '65–75 min', 'Entreno'],
          ['Viernes', 'Pierna B (énfasis cuádriceps amable) + core', '55–65 min', 'Entreno'],
          ['Sábado', 'Pecho y brazos (opcional, desde la semana 3) o zona 2', '45 min', 'Entreno'],
          ['Domingo', 'Descanso total: solo pasos', '—', 'Descanso'],
        ],
      },
      { type: 'p', text: 'Pierna va dos veces por semana aunque la odies: es la mitad de tu masa muscular, la que más calorías gasta, y unas rodillas fuertes duelen menos. Las sesiones son cortas y sin sentadilla profunda con barra.' },
      { type: 'heading', text: 'Calentamiento (8–10 min, antes de cada sesión)' },
      {
        type: 'list',
        ordered: true,
        items: [
          '3 min de marcha rápida, bicicleta o elíptica.',
          '**Días de torso:** separación de banda (band pull-apart) 2x15, rotación externa con banda 1x15 por brazo, flexiones escapulares 1x10, gato-camello 1x8.',
          '**Días de pierna:** puente de glúteo 2x12, sentadilla al banco sin peso 2x10, extensión terminal de rodilla con banda 2x15, balanceo de tobillo contra pared 10 por lado, estiramiento de flexor de cadera 30 s por lado.',
          'Dos series de aproximación del primer ejercicio: 10 reps al 50 % y 5 reps al 75 % del peso de trabajo.',
        ],
      },
      { type: 'heading', text: 'Cómo leer las tablas' },
      {
        type: 'list',
        items: [
          '**Reps F1 / F2 / F3:** repeticiones en la fase 1 (sem. 1–4), fase 2 (sem. 5–8) y fase 3 (sem. 9–12). La app te muestra las de tu fase.',
          '**RIR** = repeticiones en reserva: RIR 2 significa que terminas la serie sintiendo que te quedaban 2 reps. El RIR de cada semana está en la progresión.',
          '**Tempo** = bajada – pausa abajo – subida – pausa arriba, en segundos. Bajar en 3 s protege tus articulaciones y da más estímulo con menos peso.',
        ],
      },
    ],
  },
  {
    id: 'progresion',
    emoji: '📈',
    title: 'Progresión semana a semana',
    summary: 'Fases, series, RIR, regla de doble progresión y test.',
    blocks: [
      {
        type: 'table',
        headers: ['Semana', 'Fase', 'Series por ejercicio', 'RIR', 'Qué hacer'],
        rows: planWeeks.map((w) => [String(w.week), w.phase, w.setsLabel, w.rir, w.focus]),
      },
      { type: 'callout', tone: 'info', text: '**Regla de progresión (doble progresión):** cuando completes todas las series en el tope del rango con el RIR indicado, sube el peso 1–2 kg por mancuerna la sesión siguiente (o 1 nivel de banda). Si no llegas al mínimo del rango, baja el peso 5–10 %. Anota todo: peso, reps y RIR.' },
      { type: 'p', text: '**Test (semanas 1 y 12):** con el mismo peso, haz una serie hasta RIR 1 en press inclinado, remo con pecho apoyado, peso muerto rumano y flexiones. Si en la semana 12 haces al menos 30–50 % más reps, vas muy bien.' },
    ],
  },
  {
    id: 'cardio',
    emoji: '🚶',
    title: 'Cardio y pasos',
    summary: 'Pasos diarios, zona 2 y por qué no correr todavía.',
    blocks: [
      {
        type: 'table',
        headers: ['Tipo', 'Frecuencia', 'Duración', 'Intensidad'],
        rows: [
          ['Pasos diarios', 'Todos los días', 'Sem. 1–2: 7.000 · sem. 3–4: 8.000 · sem. 5–8: 9.000 · sem. 9–12: 10.000', 'Caminar a ritmo normal; divide en 3 paseos de 10 min tras comidas'],
          ['Zona 2', 'Miércoles (y sábado si no haces pesas)', '30 min sem. 1–4, 40 min sem. 5–12', '110–130 lpm: puedes hablar en frases, no cantar. Bicicleta, elíptica o caminata en subida'],
          ['Final de sesión (opcional, desde la semana 5)', 'Tras Pierna A y B', '10 min', 'Bicicleta a ritmo moderado-alto, RPE 6–7'],
        ],
      },
      { type: 'callout', tone: 'warn', text: '**No corras por ahora:** con 95 kg y rodillas sensibles cada zancada carga 2–3 veces tu peso. Retómalo bajo 85–88 kg si tus rodillas están bien. Los pasos te dan más gasto que 30 min de correr y no cansan para entrenar.' },
    ],
  },
  {
    id: 'alimentacion',
    emoji: '🍽️',
    title: 'Plan de alimentación',
    summary: 'Calorías y macros, horario de comidas, alcohol y comer fuera.',
    blocks: [
      { type: 'p', text: 'Comerás **2.200 kcal los días de pesas y 1.950 kcal los de descanso**, con **185 g de proteína** todos los días. Mantienes tus 3 comidas y agregas una merienda antes de entrenar. Sigues comiendo pollo a la brasa y parrilla, pero con porciones y acompañamientos controlados.' },
      {
        type: 'table',
        headers: ['', 'Día de pesas (lun, mar, jue, vie, sáb)', 'Día de descanso (mié, dom)'],
        rows: [
          ['Calorías', '2.200 kcal', '1.950 kcal'],
          ['Proteína', '185 g (≈ 1,9 g/kg de peso, 2,8 g/kg de masa magra)', '185 g'],
          ['Carbohidratos', '220 g', '160 g'],
          ['Grasas', '60 g', '60 g'],
          ['Fibra', '30–40 g', '30–40 g'],
        ],
      },
      { type: 'p', text: '**Por qué tanta proteína:** en déficit es lo que más protege tu músculo y lo que más sacia. Los carbohidratos se concentran en los días y horas de entreno para rendir. Si un día no haces el sábado opcional, cómelo como día de descanso.' },
      { type: 'heading', text: 'Horario de comidas (entreno a las 19:00)' },
      {
        type: 'table',
        headers: ['Comida', 'Hora', 'Clave'],
        rows: [
          ['Desayuno', '7:00', 'Proteína + carbohidrato; el café va aquí'],
          ['Almuerzo', '13:00', 'La comida más grande; mitad del plato verduras'],
          ['Merienda pre-entreno', '17:30', 'Carbohidrato rápido + algo de proteína, poca grasa y fibra'],
          ['Cena post-entreno', '20:45', 'Proteína + carbohidrato; puede ser tu comida "de antojo"'],
        ],
      },
      { type: 'p', text: 'El menú de 7 días está en la pestaña **Comidas**. Los totales son aproximados (± 5 %). Ensalada y verduras sin límite real: si tienes hambre, añade más. El ají casero de 1 cda (~40 kcal) está permitido en cualquier comida; el de pollada con mayonesa cuenta como grasa.' },
      { type: 'callout', tone: 'warn', text: '**Alcohol (1 vez por semana):** máximo 2 latas de cerveza (~300 kcal) o 2 tragos con mezcla zero. Ese día resta 1 porción de carbohidrato y 1 de grasa. Nunca la noche antes de Pierna o Torso, porque el alcohol baja la síntesis de proteína y empeora el sueño.' },
      { type: 'heading', text: 'Comiendo fuera (menú o chifa)' },
      { type: 'p', text: 'Pide la proteína a la plancha o al vapor, una sola porción de carbohidrato (arroz o papa, no ambos), y evita lo frito y las salsas con crema. En chifa, arroz chaufa cuenta como carbohidrato + grasa.' },
    ],
  },
  {
    id: 'intercambios',
    emoji: '🔁',
    title: 'Lista de intercambios',
    summary: 'Cambia un alimento por otro de la misma fila y mantienes los macros.',
    blocks: [
      { type: 'p', text: 'Cambia cualquier alimento por otro de la misma fila y mantienes los macros.' },
      {
        type: 'table',
        headers: ['Grupo (1 porción)', 'Equivale a'],
        rows: [
          ['Proteína: 180 g de pechuga cocida (~55 g P)', '200 g de pescado blanco (perico, tilapia, corvina) · 180 g de bonito o jurel · 2 latas de atún en agua escurrido (~240 g) · 160 g de lomo fino o bistec magro · 2 huevos + 7 claras · 2 scoops de whey (para emergencias, no siempre)'],
          ['Carbohidrato: 150 g de arroz cocido (~42 g C)', '200 g de papa blanca o amarilla · 180 g de camote · 110 g de yuca · 200 g de quinoa cocida · 200 g de choclo desgranado · 135 g de fideos cocidos · 60 g de avena · 2,5 panes integrales · 200 g de lentejas, frejoles o pallares (aportan 18 g extra de proteína)'],
          ['Grasa: 10 g de aceite de oliva (~10 g G)', '65 g de palta · 18 g de maní, almendras o nueces · 40 g de aceitunas · 40 g de queso fresco'],
          ['Fruta (~20 g C)', '1 manzana · 1 plátano pequeño · 2 mandarinas · 250 g de papaya · 2 granadillas · 150 g de piña · 200 g de fresas · 1 taza de arándanos'],
          ['Lácteo proteico (~20 g P)', '200 g de yogur griego natural · 1 scoop de whey · 500 ml de leche descremada · 150 g de queso cottage'],
        ],
      },
    ],
  },
  {
    id: 'pre-post',
    emoji: '⚡',
    title: 'Antes y después de entrenar · Hidratación',
    summary: 'Qué comer pre y post, café, y cuánta agua tomar.',
    blocks: [
      {
        type: 'list',
        items: [
          '**Pre (60–90 min antes):** 25–45 g de carbohidrato + 15–30 g de proteína, poca grasa y fibra. Ej.: whey + plátano, o yogur griego + avena.',
          '**Post (hasta 2 h después):** 40–60 g de proteína + 40–60 g de carbohidrato. La cena del menú ya cumple esto; no necesitas batido extra si cenas en menos de 2 h.',
          '**Café y prework:** si entrenas a las 19:00, la cafeína te quita sueño profundo aunque te duermas. Toma el café en la mañana y no tomes cafeína después de las 14:00. Para la noche usa un pre-entreno sin estimulantes, o solo la mitad de la dosis si entrenas antes de las 18:00.',
        ],
      },
      { type: 'heading', text: 'Hidratación' },
      {
        type: 'list',
        items: [
          '**Base:** 3,3 L de agua al día (35 ml por kg). El café y el té cuentan; las gaseosas normales y jugos no.',
          '**Al entrenar:** +500–750 ml por hora de sesión. Si sudas mucho (verano limeño), añade una pizca de sal y limón o un sobre de electrolitos sin azúcar.',
          '**Con creatina:** mantén la hidratación; no necesitas más agua, pero sí constante.',
          '**Control:** orina amarillo claro. Oscura = te falta agua.',
        ],
      },
    ],
  },
  {
    id: 'suplementos',
    emoji: '💊',
    title: 'Suplementación basada en evidencia',
    summary: 'Qué tomar, qué no vale la pena y precauciones.',
    blocks: [
      { type: 'p', text: 'De lo que ya tienes, retoma **creatina, proteína y omega 3** desde el día 1; el magnesio es opcional; la L-carnitina y la maca no te van a ayudar a perder grasa ni ganar músculo. No necesitas comprar nada más salvo vitamina D si sale baja en tus análisis.' },
      { type: 'heading', text: 'Qué tomar' },
      {
        type: 'table',
        headers: ['Suplemento', 'Evidencia', 'Dosis', 'Horario', 'Duración', 'Nota'],
        rows: [
          ['Creatina monohidratada (la tienes)', 'A: fuerte', '5 g/día', 'Cualquier hora, con una comida', 'Continua, sin ciclos ni fase de carga', '+fuerza y masa magra; sube 1–2 kg de agua dentro del músculo: no es grasa'],
          ['Proteína whey (la tienes)', 'A: fuerte (como alimento)', '1–2 scoops (30–60 g)', 'Donde el menú lo indica', 'Continua', 'Solo sirve para llegar a 185 g de proteína; no hace nada mágico extra'],
          ['Cafeína (café o prework)', 'A: fuerte para rendimiento', '200–285 mg (2–3 mg/kg)', '30–60 min antes, y nunca después de las 14:00', 'Según tolerancia', 'Con 6 h de sueño y estrés alto, cuidar el sueño vale más que el estimulante'],
          ['Omega 3 (lo tienes)', 'B: moderada (salud cardiovascular y triglicéridos)', '1–2 g de EPA+DHA (no de "aceite de pescado": mira la etiqueta)', 'Con almuerzo o cena', 'Continua', 'No quema grasa; úsalo por salud'],
          ['Vitamina D3', 'B: moderada, solo si hay déficit', '1.000–2.000 UI/día (más solo con receta si está muy baja)', 'Con una comida con grasa', 'Hasta repetir análisis (3 meses)', 'En Lima el cielo nublado de invierno baja la vitamina D con frecuencia'],
          ['Citrato de magnesio (lo tienes)', 'B–C: útil si tu dieta es baja en magnesio', '200–300 mg de magnesio elemental', 'Antes de dormir', 'Opcional', 'Puede ayudar un poco al sueño; el citrato afloja el estómago, baja la dosis si pasa'],
        ],
      },
      { type: 'heading', text: 'Lo que NO vale la pena' },
      {
        type: 'table',
        headers: ['Producto', 'Por qué'],
        rows: [
          ['L-carnitina (la tienes)', 'No aumenta la pérdida de grasa en personas sin déficit; tu dieta con carne ya te da suficiente. Puedes terminarla, pero no es parte del plan'],
          ['Maca negra (la tienes)', 'Estudios pequeños en libido y energía percibida; ninguno serio en músculo, grasa ni testosterona. Opcional si te gusta, no por resultados'],
          ['Prework con "blends"', 'Lo que funciona es la cafeína; el resto suele estar en dosis bajas. Revisa cuánta cafeína trae por scoop'],
          ['Quemadores de grasa, CLA, garcinia, té verde en cápsulas', 'Efecto nulo o mínimo y algunos tienen riesgo para el hígado'],
          ['BCAA y glutamina', 'Con 185 g de proteína al día no añaden nada'],
          ['"Boosters" de testosterona, ZMA, tribulus', 'Sin efecto real si tus niveles son normales; si salen bajos, es tema médico'],
          ['Colágeno para músculo', 'Proteína de baja calidad para hipertrofia; no reemplaza a la whey'],
        ],
      },
      { type: 'heading', text: 'Interacciones y precauciones' },
      {
        type: 'list',
        items: [
          'No tomas medicamentos, así que no hay interacciones relevantes hoy.',
          '**Creatina y análisis:** la creatina sube la creatinina en sangre sin dañar el riñón. Haz los análisis antes de retomarla, o avísale al médico que la tomas.',
          '**Cafeína y presión:** si tu presión sale 130/85 o más, limita a 200 mg/día y consulta.',
          '**Prework y alcohol:** no los mezcles el mismo día.',
          '**Omega 3:** si algún día te indican anticoagulantes o una cirugía, avísale al médico.',
        ],
      },
    ],
  },
  {
    id: 'habitos',
    emoji: '😴',
    title: 'Recuperación y hábitos',
    summary: 'Sueño, estrés, pasos, alcohol y tabaco, movilidad.',
    blocks: [
      { type: 'callout', tone: 'info', text: 'Tu mayor freno hoy no es el entrenamiento: es dormir 6 h con estrés alto. **Subir a 7–7,5 h es la palanca con mejor retorno de todo el plan.**' },
      { type: 'heading', text: 'Sueño (meta: 7–8 h)' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Hora fija para despertar todos los días, incluido el fin de semana (± 30 min).',
          'Adelanta la hora de acostarte 15 min cada semana hasta llegar a 7 h en cama como mínimo.',
          'Cafeína cero después de las 14:00.',
          'Cena post-entreno al menos 90 min antes de dormir.',
          'Pantallas fuera 30 min antes de dormir; cuarto oscuro, fresco (18–20 °C) y silencioso.',
          'Si te desvelas tras entrenar de noche: ducha tibia y 5 min de respiración lenta.',
        ],
      },
      { type: 'heading', text: 'Estrés' },
      {
        type: 'list',
        items: [
          '**Respiración:** 5 min al día de inhalar 4 s y exhalar 6 s, o el "suspiro fisiológico" (2 inhalaciones por nariz + exhalación larga por boca) 5 veces cuando sientas tensión.',
          '**Caminatas tras comidas:** 10 min después del almuerzo y la cena bajan el estrés y el azúcar en sangre, y suman ~2.000 pasos.',
          '**Entreno como cita fija:** bloquea tus horas en el calendario. Si un día llegas reventado, haz solo los 3 primeros ejercicios; cumplir a medias vale más que saltarse.',
        ],
      },
      { type: 'heading', text: 'Pasos diarios' },
      { type: 'p', text: 'Sube de menos de 6.000 a 10.000 en 9 semanas (metas en Cardio y pasos). Trucos: llamadas caminando, escaleras en vez de ascensor, bajarte un paradero antes, y 3 paseos de 10 min.' },
      { type: 'heading', text: 'Alcohol y tabaco' },
      {
        type: 'list',
        items: [
          'Alcohol: 1 vez por semana con el límite del plan de alimentación es compatible con el plan.',
          'Tabaco: aunque sea 1 vez cada 6 meses, lo ideal es cero; no aporta nada y afecta la recuperación vascular.',
        ],
      },
      { type: 'heading', text: 'Movilidad (10 min, miércoles y domingo)' },
      { type: 'p', text: 'Gato-camello 10, apertura torácica de lado 8 por lado, estiramiento de pectoral en marco de puerta 30 s por lado, flexor de cadera 30 s por lado, sentadilla profunda asistida 30 s, rotación externa con banda 15 por brazo.' },
    ],
  },
  {
    id: 'seguimiento',
    emoji: '📏',
    title: 'Seguimiento y ajustes',
    summary: 'Qué medir, cuándo, y cómo ajustar cada 2 semanas.',
    blocks: [
      { type: 'p', text: 'Juzga el progreso por el **promedio semanal del peso y por la cintura**, nunca por un pesaje suelto: el peso diario sube y baja 1–2 kg por agua, sal y creatina.' },
      { type: 'heading', text: 'Qué medir' },
      {
        type: 'table',
        headers: ['Qué', 'Cuándo', 'Cómo'],
        rows: [
          ['Peso', 'Diario', 'En ayunas, tras ir al baño; anota y saca el promedio de la semana'],
          ['Cintura', 'Cada lunes', 'A la altura del ombligo, relajado, sin apretar la cinta'],
          ['Pecho, cadera, brazo, muslo', 'Cada 2 semanas', 'Mismo punto y misma hora'],
          ['Fotos', 'Cada 2 semanas', 'Frente, perfil y espalda; misma luz, ropa y distancia'],
          ['Fuerza', 'Cada sesión', 'Peso, reps y RIR de cada ejercicio; test en semanas 1 y 12'],
          ['Pasos y sueño', 'Diario', 'Celular o reloj; promedio semanal'],
          ['Dolor de hombro y rodilla', 'Cada sesión', 'Escala de 0 a 10 durante y al día siguiente'],
          ['Hambre y energía', 'Cada semana', 'Escala de 1 a 5'],
        ],
      },
      { type: 'heading', text: 'Cómo ajustar (revísalo cada 2 semanas)' },
      {
        type: 'table',
        headers: ['Si pasa esto', 'Haz esto'],
        rows: [
          ['Bajas menos de 0,3 kg/semana y la cintura no baja (2 semanas seguidas)', 'Resta 150 kcal (35 g de carbohidrato) o suma 2.000 pasos; no ambos a la vez'],
          ['Bajas más de 1,2 kg/semana después de la semana 3', 'Suma 150 kcal en carbohidrato'],
          ['El peso no baja pero la cintura sí y la fuerza sube', 'No cambies nada: es recomposición'],
          ['La fuerza cae 2 sesiones seguidas o duermes menos de 6 h', 'Adelanta la descarga una semana y revisa sueño y calorías'],
          ['Dolor articular mayor a 3/10 o que empeora al día siguiente', 'Cambia a la alternativa del ejercicio; si persiste 2 semanas, ve a fisioterapia'],
          ['Hambre de 4–5 todo el día', 'Sube verduras, mueve 20 g de carbohidrato a la cena y revisa que llegues a 185 g de proteína'],
          ['Llegas a la semana 12', '1–2 semanas a mantenimiento (~2.600 kcal), repite análisis y armamos el siguiente bloque'],
        ],
      },
    ],
  },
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
          'Medirte la presión arterial',
          'Pedir cita para los análisis de sangre (antes de retomar la creatina)',
          'Tomarte medidas y fotos iniciales',
          'Confirmar qué equipo tienes en casa y qué lesión tienes en hombros y rodillas',
          'Hacer la semana 1 de entreno y anotar pesos',
        ],
      },
      { type: 'p', text: '**¿Cómo te fue?** Después de la primera semana revisa: peso promedio, cintura, cómo respondieron hombros y rodillas, si llegaste a los pasos y qué te costó del menú. Con eso se ajusta el plan.' },
    ],
  },
];

export interface ProgramSpec {
  name: string;
  startDate: string;
  guide: GuideSection[];
  nutrition: Partial<Record<DayType, [kcal: number, p: number, c: number, f: number]>>;
  mealDays: { weekday: number; label: string; dayType: DayType; calories: number; proteinG: number; meals: string[] }[];
  shopping: { category: string; name: string; weekly: string; monthly: string; perishable?: boolean }[];
  supplements: { name: string; dose: string; timeOfDay: string; notes: string; isActive: boolean }[];
  measurement?: { date: string; weightKg: number; bodyFatPct?: number | null; waistCm?: number | null; notes: string };
}

/**
 * Inserta un programa completo (plan, fases, progresión, rutina, menú, compras, guía,
 * suplementos y medición inicial) para un usuario. Todo en una transacción.
 * La rutina (días, ejercicios, progresión) es la misma estructura del plan RMD.
 */
export async function insertProgram(db: PrismaClient, userId: string, spec: ProgramSpec) {
  return db.$transaction(
    async (tx) => {
      const plan = await tx.plan.create({
        data: {
          userId,
          name: spec.name,
          startDate: new Date(`${spec.startDate}T00:00:00Z`),
          weeks: 12,
          guide: spec.guide as unknown as object,
          mesocycles: {
            create: mesocycles.map((m) => ({
              ...m,
              nutritionTargets: {
                create: Object.entries(spec.nutrition).map(([dayType, [calories, proteinG, carbsG, fatG]]) => ({
                  dayType: dayType as DayType,
                  calories,
                  proteinG,
                  carbsG,
                  fatG,
                })),
              },
            })),
          },
          planWeeks: { create: planWeeks },
          mealDays: {
            create: spec.mealDays.map((d) => ({
              weekday: d.weekday,
              label: d.label,
              dayType: d.dayType,
              calories: d.calories,
              proteinG: d.proteinG,
              meals: {
                create: d.meals.map((description, i) => ({
                  order: i + 1,
                  name: MEAL_SLOTS[i]!.name,
                  time: MEAL_SLOTS[i]!.time,
                  description,
                })),
              },
            })),
          },
          shoppingItems: {
            create: spec.shopping.map((s, i) => ({
              order: i + 1,
              category: s.category,
              name: s.name,
              weeklyQty: s.weekly,
              monthlyQty: s.monthly,
              perishable: s.perishable ?? false,
            })),
          },
        },
        include: { mesocycles: { orderBy: { order: 'asc' } } },
      });

      for (const day of days) {
        await tx.workoutDay.create({
          data: {
            planId: plan.id,
            weekday: day.weekday,
            title: day.title,
            dayType: day.dayType,
            notes: day.notes,
            blocks: {
              create: day.blocks.map(({ exercises = [], ...block }, blockIndex) => ({
                ...block,
                order: blockIndex + 1,
                exercises: {
                  create: exercises.map((exercise, exerciseIndex) => ({
                    order: exerciseIndex + 1,
                    name: exercise.name,
                    restSeconds: exercise.restSeconds,
                    restLabel: exercise.restLabel,
                    tempo: exercise.tempo,
                    alternative: exercise.alternative,
                    prescriptions: {
                      create: plan.mesocycles.map((mesocycle, phaseIndex) => ({
                        mesocycleId: mesocycle.id,
                        sets: exercise.sets,
                        reps: exercise.reps[phaseIndex]!,
                      })),
                    },
                  })),
                },
              })),
            },
          },
        });
      }

      if ((await tx.supplement.count({ where: { userId } })) === 0) {
        await tx.supplement.createMany({ data: spec.supplements.map((s) => ({ ...s, userId })) });
      }

      if (spec.measurement) {
        const m = spec.measurement;
        await tx.bodyMeasurement.upsert({
          where: { userId_date: { userId, date: new Date(`${m.date}T00:00:00Z`) } },
          update: {},
          create: {
            userId,
            date: new Date(`${m.date}T00:00:00Z`),
            weightKg: m.weightKg,
            bodyFatPct: m.bodyFatPct ?? null,
            waistCm: m.waistCm ?? null,
            notes: m.notes,
          },
        });
      }

      return plan;
    },
    { timeout: 30_000 },
  );
}

/** Crea el programa RMD de Richard (documento del 29 nov 2026). */
export function createRmdProgram(db: PrismaClient, userId: string, startDate = RMD_START_DATE) {
  return insertProgram(db, userId, {
    name: RMD_PLAN_NAME,
    startDate,
    guide: RMD_GUIDE,
    nutrition: NUTRITION,
    mealDays,
    shopping,
    supplements,
    measurement: {
      date: '2026-11-29',
      weightKg: 95.4,
      bodyFatPct: 31.1,
      notes: 'Evaluación inicial del plan RMD: 172 cm, IMC 32,2.',
    },
  });
}
