import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from './helpers';

describe('GET /api/v1/health', () => {
  it('responde ok y confirma la conexión a la base', async () => {
    const res = await request(app).get('/api/v1/health').expect(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'ok' });
  });

  it('devuelve 404 con formato estándar para rutas que no existen', async () => {
    const res = await request(app).get('/api/v1/no-existe').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('incluye cabeceras de seguridad (helmet) y oculta x-powered-by', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
