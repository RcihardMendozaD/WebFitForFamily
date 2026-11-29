import request from 'supertest';
import type { AuthResponse } from '@fitplan/shared';
import { createApp } from '../src/app';

export const app = createApp();

export const validUser = {
  name: 'Ana Prueba',
  email: 'ana@example.com',
  password: 'SuperSecreta123',
};

/** Registra un usuario y devuelve la respuesta (tokens + usuario). */
export async function registerUser(overrides: Partial<typeof validUser> = {}): Promise<AuthResponse> {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ ...validUser, ...overrides })
    .expect(201);
  return res.body as AuthResponse;
}
