// Tema oscuro de FitPlan: alto contraste, textos grandes y zonas táctiles amplias
// (pensado para usar con una mano y con las manos sudadas en el gimnasio).

export const colors = {
  background: '#0B0F14',
  surface: '#151B23',
  surfaceRaised: '#1E2631',
  border: '#2A3441',
  text: '#F2F5F8',
  textMuted: '#9AA7B6',
  primary: '#3DDC84', // verde energía
  primaryPressed: '#2FB56C',
  onPrimary: '#06130B',
  danger: '#FF6B6B',
  dangerSurface: '#3A1A1D',
  focus: '#7CC4FF',
  warning: '#F5B544',
  warningSurface: '#3A2E14',
  infoSurface: '#14283A',
  successSurface: '#123222',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const fontSize = {
  sm: 15,
  md: 18,
  lg: 22,
  xl: 28,
  xxl: 36,
} as const;

export const radius = {
  md: 14,
  lg: 20,
} as const;

/** Altura mínima de botones e inputs (las guías piden ≥ 48; usamos más). */
export const TOUCH_MIN_HEIGHT = 60;

/** Ancho máximo del contenido en celular / pantallas angostas. */
export const MAX_CONTENT_WIDTH = 560;
/** Ancho máximo del contenido en pantallas anchas (web en computadora, tablet horizontal). */
export const MAX_WIDE_CONTENT_WIDTH = 1120;
/** Desde este ancho la app usa menú lateral y 2 columnas. */
export const WIDE_BREAKPOINT = 900;
