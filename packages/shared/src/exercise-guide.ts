// Cómo se hace cada ejercicio de la rutina (botón "Detalle").
// Los videos e imágenes se abren como búsqueda en YouTube / Google Imágenes con el nombre
// del ejercicio, para no depender de enlaces que puedan desaparecer.

export interface ExerciseGuide {
  /** Pasos de ejecución, en orden. */
  steps: string[];
  /** Errores comunes / cuidados. */
  tips: string[];
  /** Texto para buscar el video o la imagen. */
  search: string;
}

const G = (search: string, steps: string[], tips: string[]): ExerciseGuide => ({ search, steps, tips });

const GUIDES: Record<string, ExerciseGuide> = {
  'press inclinado (15–30°) con mancuernas, agarre neutro': G(
    'press inclinado con mancuernas agarre neutro',
    [
      'Banco a 15–30°. Siéntate con una mancuerna en cada muslo y recuéstate llevándolas al pecho.',
      'Palmas mirándose (agarre neutro), codos a unos 45° del cuerpo, escápulas juntas y pies firmes.',
      'Baja en 3 s hasta que las mancuernas queden a los lados del pecho, pausa 1 s.',
      'Empuja hacia arriba y un poco hacia adentro sin chocar las mancuernas.',
    ],
    ['No abras los codos a 90°: carga el hombro.', 'Si molesta el hombro, haz floor press (en el suelo).'],
  ),
  'remo a una mano apoyado en banco': G(
    'remo a una mano con mancuerna apoyado en banco',
    [
      'Rodilla y mano del mismo lado sobre el banco; espalda plana, paralela al suelo.',
      'Mancuerna colgando con el brazo estirado.',
      'Lleva el codo hacia la cadera (no hacia arriba) apretando la espalda.',
      'Pausa 1 s arriba y baja controlado.',
    ],
    ['No gires el tronco para subir más peso.', 'Mantén el cuello neutro, mirando al suelo.'],
  ),
  'press plano con mancuernas, agarre neutro': G(
    'press plano con mancuernas agarre neutro',
    [
      'Banco plano, mancuernas sobre el pecho con palmas mirándose.',
      'Escápulas juntas y hacia abajo, glúteos y pies apoyados.',
      'Baja en 3 s hasta la altura del pecho, pausa 1 s.',
      'Empuja hasta casi estirar los codos.',
    ],
    ['No rebotes en el pecho.', 'Si cuesta, flexiones con las manos en el banco.'],
  ),
  'jalón con banda o dominada asistida con banda': G(
    'dominada asistida con banda elástica',
    [
      'Banda colgada de la barra y una rodilla (o pie) dentro de la banda.',
      'Agarra la barra un poco más ancho que los hombros.',
      'Baja los hombros y lleva el pecho hacia la barra tirando con los codos hacia abajo.',
      'Baja controlado hasta estirar los brazos.',
    ],
    ['Sin balanceo.', 'Jalón con banda: ancla la banda arriba y tira hacia el pecho sentado o de rodillas.'],
  ),
  'elevación lateral con mancuernas': G(
    'elevaciones laterales con mancuernas',
    [
      'De pie, mancuernas a los lados, codos un poco flexionados.',
      'Sube los brazos hacia los lados hasta la altura de los hombros (o 60–70° si duele).',
      'Pausa breve y baja en 2 s.',
    ],
    ['No subas los hombros hacia las orejas.', 'Usa poco peso: es un músculo pequeño.'],
  ),
  'curl inclinado con mancuernas': G(
    'curl inclinado con mancuernas',
    [
      'Banco a 45–60°, espalda apoyada y brazos colgando detrás del cuerpo.',
      'Flexiona los codos girando las palmas hacia arriba.',
      'Baja en 3 s hasta estirar el brazo.',
    ],
    ['Los codos no se mueven hacia adelante.', 'Sin impulso de la espalda.'],
  ),
  'extensión de tríceps acostado con mancuernas, agarre neutro': G(
    'extensión de tríceps acostado con mancuernas',
    [
      'Acostado en el banco, mancuernas arriba con palmas mirándose.',
      'Flexiona solo los codos bajando las mancuernas a los lados de la cabeza en 3 s.',
      'Estira los codos sin mover los hombros.',
    ],
    ['Los codos apuntan al techo todo el tiempo.', 'Si molesta el codo, jalón de tríceps con banda.'],
  ),
  'face pull con banda (salud del hombro)': G(
    'face pull con banda elástica',
    [
      'Ancla la banda a la altura de la cara y agárrala con las palmas hacia abajo.',
      'Tira hacia la cara separando las manos, codos altos.',
      'Termina con los puños a los lados de la cabeza, pausa 1 s.',
    ],
    ['Movimiento lento y controlado.', 'Es para la salud del hombro: no uses mucha tensión.'],
  ),
  'peso muerto rumano con mancuernas': G(
    'peso muerto rumano con mancuernas',
    [
      'De pie, mancuernas delante de los muslos, rodillas ligeramente flexionadas.',
      'Lleva la cadera hacia atrás bajando las mancuernas pegadas a las piernas, espalda recta.',
      'Baja en 3 s hasta sentir estiramiento detrás del muslo (debajo de la rodilla).',
      'Sube empujando la cadera hacia adelante y aprieta los glúteos.',
    ],
    ['Nunca redondees la espalda.', 'Las rodillas casi no se mueven: es bisagra de cadera.'],
  ),
  'sentadilla goblet a banco (siéntate y sube)': G(
    'sentadilla goblet a banco',
    [
      'Mancuerna vertical pegada al pecho, pies al ancho de hombros frente al banco.',
      'Baja en 3 s llevando la cadera atrás hasta tocar el banco, pausa 1 s.',
      'Sube empujando el suelo con todo el pie.',
    ],
    ['Rodillas en la línea de los pies.', 'Si duele la rodilla: sentadilla isométrica en pared.'],
  ),
  'hip thrust con espalda en banco y mancuerna': G(
    'hip thrust con mancuerna en banco',
    [
      'Parte alta de la espalda apoyada en el banco, mancuerna sobre la cadera.',
      'Pies al ancho de cadera, rodillas a 90° arriba.',
      'Sube la cadera apretando glúteos, pausa 1 s, y baja controlado.',
    ],
    ['Mentón hacia el pecho, sin arquear la zona lumbar.', 'Alternativa: puente de glúteo en el suelo.'],
  ),
  'curl femoral con toalla deslizante o banda': G(
    'curl femoral con toalla deslizante',
    [
      'Boca arriba, talones sobre una toalla en piso liso, cadera elevada.',
      'Lleva los talones hacia los glúteos manteniendo la cadera arriba.',
      'Vuelve en 3 s estirando las piernas.',
    ],
    ['No dejes caer la cadera.', 'Con banda: boca abajo, banda en los tobillos.'],
  ),
  'elevación de talones de pie': G(
    'elevación de talones de pie gemelos',
    [
      'De pie con la punta de los pies en un escalón, talones en el aire.',
      'Sube lo más alto posible y aguanta 1 s.',
      'Baja lento hasta estirar el gemelo, pausa 1 s.',
    ],
    ['Rango completo, sin rebotes.', 'Agárrate de algo para el equilibrio.'],
  ),
  'dead bug (core)': G(
    'dead bug ejercicio abdomen',
    [
      'Boca arriba, brazos al techo y rodillas a 90° en el aire.',
      'Pega la zona lumbar al suelo.',
      'Estira lento un brazo y la pierna contraria sin despegar la espalda; vuelve y cambia de lado.',
    ],
    ['Exhala al estirar.', 'Si la espalda se despega, reduce el recorrido.'],
  ),
  'remo con mancuernas pecho apoyado en banco inclinado': G(
    'remo con mancuernas pecho apoyado banco inclinado',
    [
      'Banco a 30–45°, pecho apoyado, mancuernas colgando.',
      'Tira de los codos hacia atrás y hacia la cadera, apretando la espalda.',
      'Pausa 1 s arriba y baja controlado.',
    ],
    ['El pecho no se despega del banco.', 'Sin subir los hombros a las orejas.'],
  ),
  'press de hombro sentado con mancuernas, agarre neutro, respaldo a 75–80°': G(
    'press de hombro sentado con mancuernas agarre neutro',
    [
      'Banco casi vertical (75–80°), mancuernas a la altura de los hombros con palmas mirándose.',
      'Empuja hacia arriba hasta casi estirar los codos.',
      'Baja en 3 s hasta la altura de la barbilla.',
    ],
    ['Espalda apoyada, sin arquear la zona lumbar.', 'Si duele: press inclinado alto o más laterales.'],
  ),
  'dominada asistida con banda o jalón con banda': G(
    'dominada asistida con banda elástica',
    [
      'Banda en la barra y rodilla o pie dentro de la banda.',
      'Agarre al ancho de hombros o un poco más.',
      'Sube llevando el pecho a la barra con los codos hacia abajo; baja en 3 s.',
    ],
    ['Sin balanceo.', 'Si no tienes barra: jalón con banda o pullover con mancuerna.'],
  ),
  'aperturas con mancuernas en el suelo': G(
    'aperturas con mancuernas en el suelo',
    [
      'Acostado en el suelo, mancuernas arriba con palmas mirándose, codos un poco flexionados.',
      'Abre los brazos en 3 s hasta que los codos toquen el suelo, pausa 1 s.',
      'Cierra como si abrazaras un árbol.',
    ],
    ['El suelo limita el recorrido y protege el hombro.', 'Codos siempre algo flexionados.'],
  ),
  'pájaros (deltoides posterior) con mancuernas': G(
    'pájaros deltoides posterior con mancuernas',
    [
      'Inclinado hacia adelante (o pecho apoyado en banco inclinado), mancuernas colgando.',
      'Abre los brazos hacia los lados con codos semiflexionados.',
      'Pausa 1 s arriba y baja controlado.',
    ],
    ['Peso ligero.', 'No uses la espalda baja para subir.'],
  ),
  'curl martillo': G(
    'curl martillo con mancuernas',
    [
      'De pie, mancuernas a los lados con palmas mirándose.',
      'Flexiona los codos sin girar las muñecas.',
      'Baja en 3 s.',
    ],
    ['Codos pegados al cuerpo.', 'Sin balancear el tronco.'],
  ),
  'press cerrado con mancuernas, agarre neutro': G(
    'press cerrado con mancuernas agarre neutro',
    [
      'Acostado en el banco, mancuernas juntas sobre el pecho con palmas mirándose.',
      'Baja en 3 s rozando el cuerpo con los codos pegados.',
      'Empuja hasta estirar los brazos.',
    ],
    ['Trabaja tríceps: codos cerca del cuerpo.', 'Alternativa: flexiones diamante con manos en banco.'],
  ),
  'rotación externa con banda': G(
    'rotación externa de hombro con banda',
    [
      'Banda anclada a la altura del codo, codo pegado a la cintura a 90°.',
      'Gira el antebrazo hacia afuera sin despegar el codo.',
      'Vuelve en 2 s.',
    ],
    ['Muy poca tensión: es salud del hombro.', 'Una toalla entre codo y cuerpo ayuda a no despegarlo.'],
  ),
  'peso muerto con mancuernas (tipo sumo, mancuerna al centro)': G(
    'peso muerto sumo con mancuerna',
    [
      'Pies más abiertos que los hombros, puntas hacia afuera, una mancuerna vertical al centro.',
      'Baja con cadera atrás y pecho alto, espalda recta, hasta tomar la mancuerna.',
      'Sube empujando el suelo y aprieta glúteos arriba.',
    ],
    ['Rodillas hacia afuera, en la línea de los pies.', 'La espalda no se redondea.'],
  ),
  'step-up a cajón bajo (25–35 cm)': G(
    'step up a cajón bajo',
    [
      'Frente a un cajón o escalón de 25–35 cm, un pie completo arriba.',
      'Sube empujando con la pierna de arriba, sin impulsarte con la de abajo.',
      'Baja controlado. Haz todas las reps de una pierna y cambia.',
    ],
    ['Rodilla alineada con el pie.', 'Agárrate de algo si pierdes el equilibrio.'],
  ),
  'sentadilla isométrica en pared (90–110° de rodilla)': G(
    'sentadilla isométrica en pared wall sit',
    [
      'Espalda contra la pared, baja hasta que las rodillas queden entre 90° y 110°.',
      'Aguanta el tiempo indicado respirando normal.',
    ],
    ['Pies un poco adelante para que las rodillas no pasen los dedos.', 'Suele aliviar el dolor de rodilla.'],
  ),
  'puente de glúteo a una pierna': G(
    'puente de glúteo a una pierna',
    [
      'Boca arriba, un pie apoyado y la otra pierna estirada en el aire.',
      'Sube la cadera empujando con el talón, pausa 1 s arriba.',
      'Baja controlado; termina las reps y cambia de pierna.',
    ],
    ['La cadera sube recta, sin girarse.', 'Alternativa: a dos piernas con mancuerna.'],
  ),
  'abducción con banda (de pie o sentado)': G(
    'abducción de cadera con banda',
    [
      'Banda alrededor de las rodillas (o tobillos).',
      'Sentado: abre las rodillas contra la banda. De pie: lleva una pierna hacia el lado.',
      'Vuelve lento.',
    ],
    ['Tronco quieto.', 'Alternativa: caminata lateral con banda.'],
  ),
  'pallof press con banda': G(
    'pallof press con banda',
    [
      'Banda anclada a la altura del pecho, de lado al anclaje.',
      'Manos juntas en el pecho; empuja al frente estirando los brazos.',
      'Aguanta 2 s sin dejar que el tronco gire y vuelve.',
    ],
    ['Abdomen firme, pies al ancho de hombros.', 'Haz las reps de un lado y cambia.'],
  ),
  'crunch inverso en banco': G(
    'crunch inverso en banco',
    [
      'Acostado en el banco, agarrado detrás de la cabeza, rodillas a 90°.',
      'Lleva las rodillas al pecho despegando la cadera del banco.',
      'Baja lento sin dejar caer las piernas.',
    ],
    ['Sin impulso.', 'Alternativa: elevación de rodillas colgado.'],
  ),
  'press inclinado con mancuernas': G(
    'press inclinado con mancuernas',
    [
      'Banco a 15–30°, mancuernas a la altura del pecho.',
      'Empuja hacia arriba y baja controlado en 2–3 s.',
    ],
    ['Escápulas juntas.', 'Codos a 45° del cuerpo.'],
  ),
  'cruce de bandas o aperturas en el suelo': G(
    'cruce de bandas pecho',
    [
      'Banda anclada detrás a la altura del pecho (o aperturas en el suelo con mancuernas).',
      'Junta las manos al frente en arco con codos semiflexionados.',
      'Vuelve lento sintiendo el estiramiento del pecho.',
    ],
    ['No dobles más los codos durante el movimiento.', 'Controla la vuelta.'],
  ),
  'curl con mancuernas alterno + curl martillo (superserie)': G(
    'curl alterno con mancuernas y curl martillo',
    [
      'Haz 10 curls alternos (palmas arriba).',
      'Sin descanso, haz 10 curls martillo (palmas mirándose).',
      'Descansa 90 s y repite.',
    ],
    ['Codos pegados al cuerpo.', 'Sin balancear el tronco.'],
  ),
  'jalón de tríceps con banda + flexiones cerradas (superserie)': G(
    'jalón de tríceps con banda y flexiones cerradas',
    [
      'Banda anclada arriba: 12 extensiones de codo hacia abajo con los codos pegados.',
      'Sin descanso: flexiones con manos juntas hasta quedar a 2 reps del fallo (RIR 2).',
      'Descansa 90 s y repite.',
    ],
    ['Codos quietos en el jalón.', 'Flexiones con el cuerpo recto (rodillas en el suelo si cuesta).'],
  ),
  'elevación lateral': G(
    'elevaciones laterales con mancuernas',
    ['De pie, sube los brazos hacia los lados hasta la altura de los hombros.', 'Baja en 2 s.'],
    ['Hombros lejos de las orejas.', 'Poco peso, muchas reps.'],
  ),
};

const normalize = (name: string) => name.trim().toLowerCase();

/** Guía del ejercicio (o una genérica con búsqueda por nombre si no está en la biblioteca). */
export function exerciseGuide(name: string): ExerciseGuide {
  return (
    GUIDES[normalize(name)] ?? {
      search: name.replace(/\(.*?\)/g, '').trim(),
      steps: [],
      tips: [],
    }
  );
}

export function exerciseVideoUrl(name: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exerciseGuide(name).search} técnica`)}`;
}

export function exerciseImagesUrl(name: string): string {
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(exerciseGuide(name).search)}`;
}
