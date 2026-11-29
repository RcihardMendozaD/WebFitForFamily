// Las variables EXPO_PUBLIC_* se leen del archivo apps/mobile/.env al compilar.
// Ojo: son públicas (van dentro de la app), nunca pongas secretos aquí.
//
// - Web y simulador iOS: http://localhost:4000
// - Emulador Android:    http://10.0.2.2:4000
// - Teléfono físico:     http://<IP-de-tu-PC-en-la-red>:4000
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
