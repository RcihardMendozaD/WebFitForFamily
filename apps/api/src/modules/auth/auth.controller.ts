// Controlador: traduce HTTP (req/res) a llamadas al servicio. Sin lógica de negocio.
import type { Request, Response } from 'express';
import type { LoginInput, RefreshInput, RegisterInput } from '@fitplan/shared';
import { authService } from './auth.service';

// Request<{}, unknown, RegisterInput> le dice a TypeScript qué forma tiene req.body
// (ya validado por el middleware validateBody).
type BodyRequest<T> = Request<Record<string, string>, unknown, T>;

export const authController = {
  async register(req: BodyRequest<Required<RegisterInput>>, res: Response) {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  },

  async login(req: BodyRequest<Required<LoginInput>>, res: Response) {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  },

  async refresh(req: BodyRequest<RefreshInput>, res: Response) {
    const tokens = await authService.refresh(req.body.refreshToken);
    res.status(200).json(tokens);
  },

  async logout(req: BodyRequest<RefreshInput>, res: Response) {
    await authService.logout(req.body.refreshToken);
    res.status(204).send();
  },

  async me(_req: Request, res: Response) {
    const user = await authService.me(res.locals.userId as string);
    res.status(200).json({ user });
  },
};
