import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ApiErrorBody } from '@fitplan/shared';
import { AppError } from '../lib/errors';

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ApiErrorBody = {
    error: { code: 'NOT_FOUND', message: `Ruta no encontrada: ${req.method} ${req.path}` },
  };
  res.status(404).json(body);
};

// Express reconoce un middleware de errores porque recibe 4 parámetros.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const body: ApiErrorBody = {
      error: { code: err.code, message: err.message, details: err.details },
    };
    res.status(err.status).json(body);
    return;
  }

  // JSON mal formado en el body
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'JSON mal formado' } });
    return;
  }

  // Error inesperado: lo registramos (sin datos del body) y respondemos genérico.
  console.error('[error]', err instanceof Error ? err.stack : err);
  const body: ApiErrorBody = {
    error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor' },
  };
  res.status(500).json(body);
};
