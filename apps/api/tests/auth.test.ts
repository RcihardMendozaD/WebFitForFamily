import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ACCESS_TOKEN_TTL_SECONDS } from '@fitplan/shared';
import { prisma } from '../src/lib/prisma';
import { app, registerUser, validUser } from './helpers';

describe('POST /api/v1/auth/register', () => {
  it('crea el usuario y devuelve tokens sin exponer la contraseña', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(validUser).expect(201);

    expect(res.body.user).toMatchObject({
      email: validUser.email,
      name: validUser.name,
      timezone: 'America/Lima',
    });
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).toEqual(expect.any(String));
    expect(res.body.expiresIn).toBe(ACCESS_TOKEN_TTL_SECONDS);
    expect(JSON.stringify(res.body)).not.toContain('password');
    expect(JSON.stringify(res.body)).not.toContain('$2');

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: validUser.email } });
    expect(stored.passwordHash).not.toBe(validUser.password);
    expect(stored.passwordHash.startsWith('$2')).toBe(true); // hash bcrypt
  });

  it('normaliza el correo (trim + minúsculas)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, email: '  Ana@Example.COM ' })
      .expect(201);
    expect(res.body.user.email).toBe('ana@example.com');
  });

  it('rechaza un correo duplicado con 409', async () => {
    await registerUser();
    const res = await request(app).post('/api/v1/auth/register').send(validUser).expect(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('valida los datos con Zod y responde 400 con el detalle', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'R', email: 'no-es-correo', password: '123' })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('responde 400 con JSON mal formado', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"email": ')
      .expect(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});

describe('POST /api/v1/auth/login', () => {
  it('inicia sesión con credenciales correctas', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validUser.email, password: validUser.password })
      .expect(200);
    expect(res.body.user.email).toBe(validUser.email);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it('el access token dura 15 minutos', async () => {
    const { accessToken } = await registerUser();
    const decoded = jwt.decode(accessToken) as { iat: number; exp: number };
    expect(decoded.exp - decoded.iat).toBe(15 * 60);
  });

  it('rechaza contraseña incorrecta con 401 y mensaje genérico', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validUser.email, password: 'otraClave999' })
      .expect(401);
    expect(res.body.error.message).toBe('Correo o contraseña incorrectos');
  });

  it('rechaza un correo inexistente con el mismo mensaje', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nadie@example.com', password: 'loquesea123' })
      .expect(401);
    expect(res.body.error.message).toBe('Correo o contraseña incorrectos');
  });
});

describe('GET /api/v1/auth/me', () => {
  it('devuelve el usuario con un access token válido', async () => {
    const { accessToken, user } = await registerUser();
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(res.body.user).toEqual(user);
  });

  it('responde 401 sin token', async () => {
    await request(app).get('/api/v1/auth/me').expect(401);
  });

  it('responde 401 con un token manipulado', async () => {
    const { accessToken } = await registerUser();
    await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}x`)
      .expect(401);
  });

  it('responde 401 con un token vencido', async () => {
    const { user } = await registerUser();
    const expired = jwt.sign({}, process.env.JWT_ACCESS_SECRET!, {
      subject: user.id,
      issuer: 'fitplan-api',
      expiresIn: -10,
    });
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expired}`)
      .expect(401);
    expect(res.body.error.message).toBe('El token venció');
  });

  it('responde 401 con un token firmado con otro secreto', async () => {
    const { user } = await registerUser();
    const forged = jwt.sign({}, 'otro_secreto_cualquiera_de_32_caracteres!!', {
      subject: user.id,
      issuer: 'fitplan-api',
    });
    await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${forged}`).expect(401);
  });
});

describe('POST /api/v1/auth/refresh', () => {
  it('entrega tokens nuevos y rota el refresh token', async () => {
    const { refreshToken } = await registerUser();
    const res = await request(app).post('/api/v1/auth/refresh').send({ refreshToken }).expect(200);

    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).not.toBe(refreshToken);

    // El nuevo access token funciona
    await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${res.body.accessToken}`)
      .expect(200);
  });

  it('detecta la reutilización de un refresh token y revoca toda la sesión', async () => {
    const { refreshToken: first } = await registerUser();
    const rotated = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: first }).expect(200);

    // Reusar el token viejo -> 401
    await request(app).post('/api/v1/auth/refresh').send({ refreshToken: first }).expect(401);
    // ...y el token nuevo también quedó revocado
    await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: rotated.body.refreshToken })
      .expect(401);
  });

  it('rechaza un refresh token desconocido', async () => {
    await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: 'x'.repeat(64) })
      .expect(401);
  });

  it('rechaza un refresh token vencido', async () => {
    const { refreshToken, user } = await registerUser();
    await prisma.refreshToken.updateMany({
      where: { userId: user.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await request(app).post('/api/v1/auth/refresh').send({ refreshToken }).expect(401);
  });

  it('guarda solo el hash del refresh token', async () => {
    const { refreshToken, user } = await registerUser();
    const stored = await prisma.refreshToken.findFirstOrThrow({ where: { userId: user.id } });
    expect(stored.tokenHash).not.toBe(refreshToken);
    expect(stored.tokenHash).toHaveLength(64);
  });
});

describe('POST /api/v1/auth/logout', () => {
  it('revoca el refresh token', async () => {
    const { refreshToken } = await registerUser();
    await request(app).post('/api/v1/auth/logout').send({ refreshToken }).expect(204);
    await request(app).post('/api/v1/auth/refresh').send({ refreshToken }).expect(401);
  });

  it('una sesión cerrada no afecta a otra sesión del mismo usuario', async () => {
    const session1 = await registerUser();
    const login2 = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validUser.email, password: validUser.password })
      .expect(200);

    await request(app)
      .post('/api/v1/auth/logout')
      .send({ refreshToken: session1.refreshToken })
      .expect(204);
    await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: login2.body.refreshToken })
      .expect(200);
  });
});
