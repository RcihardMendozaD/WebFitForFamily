import { Router } from 'express';
import { onboardingSchema, type OnboardingData } from '@fitplan/shared';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { parseDateParam } from '../../lib/params';
import { planService } from './plan.service';

export const planRouter = Router();
planRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

// GET /api/v1/plan -> plan completo (fases, progresión semanal, split y ejercicios)
planRouter.get('/', async (_req, res) => {
  res.json(await planService.getOverview(userId(res)));
});

// POST /api/v1/plan -> crea el plan base de 12 semanas para quien no tiene uno (409 si ya tiene)
planRouter.post('/', async (_req, res) => {
  res.status(201).json(await planService.createDefault(userId(res)));
});

// POST /api/v1/plan/personalized -> crea el plan a partir del perfil (peso, estatura, objetivo...)
planRouter.post('/personalized', validateBody(onboardingSchema), async (req, res) => {
  res.status(201).json(await planService.createPersonalized(userId(res), req.body as OnboardingData));
});

// GET /api/v1/plan/days/2026-11-30 -> qué toca ese día
planRouter.get('/days/:date', async (req, res) => {
  res.json(await planService.getDay(userId(res), parseDateParam(req.params.date)));
});

// GET /api/v1/plan/meals -> menú de 7 días
planRouter.get('/meals', async (_req, res) => {
  res.json(await planService.getMeals(userId(res)));
});

// GET /api/v1/plan/shopping -> lista de compras (cantidades semanal y mensual)
planRouter.get('/shopping', async (_req, res) => {
  res.json(await planService.getShopping(userId(res)));
});

// GET /api/v1/plan/guide -> guía del plan (evaluación, cardio, intercambios, hábitos...)
planRouter.get('/guide', async (_req, res) => {
  res.json(await planService.getGuide(userId(res)));
});
