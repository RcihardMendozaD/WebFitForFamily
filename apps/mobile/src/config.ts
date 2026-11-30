// Las variables EXPO_PUBLIC_* se leen del archivo apps/mobile/.env al compilar.
// Ojo: son públicas (van dentro de la app), nunca pongas secretos aquí.
//
// - Web y simulador iOS: http://localhost:4000
// - Emulador Android:    http://10.0.2.2:4000
// - Teléfono físico:     http://<IP-de-tu-PC-en-la-red>:4000
//
// Producción: EXPO_PUBLIC_FITPLAN_API (en apps/mobile/.env.production) tiene prioridad.
// Usa un nombre distinto a propósito: así un EXPO_PUBLIC_API_URL viejo guardado en el panel
// de Vercel no puede pisar la dirección correcta.
// (Expo solo reemplaza process.env.EXPO_PUBLIC_* escrito así, con punto; no lo cambies a [..]).
export const API_URL = (
  process.env.EXPO_PUBLIC_FITPLAN_API ||
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:4000'
).replace(/\/$/, '');
