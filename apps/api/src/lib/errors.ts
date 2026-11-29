// Error de aplicación con código HTTP. Los servicios lanzan AppError
// y el middleware de errores lo convierte en una respuesta JSON uniforme.
export class AppError extends Error {
  // "readonly" = no se puede cambiar después de crear el objeto.
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const unauthorized = (message = 'No autorizado') =>
  new AppError(401, 'UNAUTHORIZED', message);

export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);

export const notFound = (message = 'Recurso no encontrado') =>
  new AppError(404, 'NOT_FOUND', message);
