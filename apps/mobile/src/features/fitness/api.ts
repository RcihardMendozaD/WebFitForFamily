// Llamadas a la API del plan, entrenos, nutrición, suplementos y progreso,
// con sus hooks de TanStack Query (caché + recarga automática tras guardar).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  BodyMeasurementView,
  CompleteWorkoutInput,
  DayType,
  FoodEntryInput,
  FoodEntryView,
  MeasurementInput,
  NutritionDayView,
  OnboardingInput,
  PlanOverview,
  ProgressView,
  SetLogView,
  SupplementInput,
  SupplementView,
  UpdateSupplementInput,
  UpsertSetInput,
  WorkoutHistoryItem,
  WorkoutSessionView,
} from '@fitplan/shared';
import { ApiError, apiRequest } from '@/lib/api-client';

export const queryKeys = {
  plan: ['plan'] as const,
  workout: (date: string) => ['workout', date] as const,
  workoutHistory: ['workouts', 'history'] as const,
  nutrition: (date: string) => ['nutrition', date] as const,
  supplements: ['supplements'] as const,
  progress: ['progress'] as const,
};

const api = {
  plan: () => apiRequest<PlanOverview>('/api/v1/plan', { auth: true }),
  createPlan: () => apiRequest<PlanOverview>('/api/v1/plan', { method: 'POST', auth: true }),
  workout: (date: string) => apiRequest<WorkoutSessionView>(`/api/v1/workouts/${date}`, { auth: true }),
  workoutHistory: () => apiRequest<WorkoutHistoryItem[]>('/api/v1/workouts?limit=30', { auth: true }),
  upsertSet: (date: string, body: UpsertSetInput) =>
    apiRequest<SetLogView>(`/api/v1/workouts/${date}/sets`, { method: 'PUT', body, auth: true }),
  setBlockDone: (date: string, blockId: string, done: boolean) =>
    apiRequest(`/api/v1/workouts/${date}/blocks/${blockId}`, { method: 'PUT', body: { done }, auth: true }),
  completeWorkout: (date: string, body: CompleteWorkoutInput) =>
    apiRequest(`/api/v1/workouts/${date}/complete`, { method: 'PUT', body, auth: true }),
  nutrition: (date: string) => apiRequest<NutritionDayView>(`/api/v1/nutrition/${date}`, { auth: true }),
  addFood: (date: string, body: FoodEntryInput) =>
    apiRequest<FoodEntryView>(`/api/v1/nutrition/${date}/entries`, { method: 'POST', body, auth: true }),
  deleteFood: (id: string) => apiRequest<void>(`/api/v1/nutrition/entries/${id}`, { method: 'DELETE', auth: true }),
  setDayType: (date: string, dayType: DayType | null) =>
    apiRequest<NutritionDayView>(`/api/v1/nutrition/${date}/day-type`, {
      method: 'PUT',
      body: { dayType },
      auth: true,
    }),
  supplements: () => apiRequest<SupplementView[]>('/api/v1/supplements', { auth: true }),
  createSupplement: (body: SupplementInput) =>
    apiRequest<SupplementView>('/api/v1/supplements', { method: 'POST', body, auth: true }),
  updateSupplement: (id: string, body: UpdateSupplementInput) =>
    apiRequest<SupplementView>(`/api/v1/supplements/${id}`, { method: 'PATCH', body, auth: true }),
  deleteSupplement: (id: string) => apiRequest<void>(`/api/v1/supplements/${id}`, { method: 'DELETE', auth: true }),
  setSupplementTaken: (id: string, date: string, taken: boolean) =>
    apiRequest(`/api/v1/supplements/${id}/taken/${date}`, { method: 'PUT', body: { taken }, auth: true }),
  progress: () => apiRequest<ProgressView>('/api/v1/progress', { auth: true }),
  saveMeasurement: (date: string, body: MeasurementInput) =>
    apiRequest<BodyMeasurementView>(`/api/v1/progress/${date}`, { method: 'PUT', body, auth: true }),
  deleteMeasurement: (date: string) => apiRequest<void>(`/api/v1/progress/${date}`, { method: 'DELETE', auth: true }),
};

// ---------- Consultas ----------

export const usePlan = () =>
  useQuery({
    queryKey: queryKeys.plan,
    queryFn: api.plan,
    // 404 = "no tienes plan": no tiene sentido reintentar.
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  });

export const useWorkout = (date: string) =>
  useQuery({ queryKey: queryKeys.workout(date), queryFn: () => api.workout(date) });

export const useWorkoutHistory = () =>
  useQuery({ queryKey: queryKeys.workoutHistory, queryFn: api.workoutHistory });

export const useNutrition = (date: string) =>
  useQuery({ queryKey: queryKeys.nutrition(date), queryFn: () => api.nutrition(date) });

export const useSupplements = () => useQuery({ queryKey: queryKeys.supplements, queryFn: api.supplements });

export const useProgress = () => useQuery({ queryKey: queryKeys.progress, queryFn: api.progress });

// ---------- Cambios ----------

/** Crea el plan personalizado con los datos del perfil y recarga todo. */
export function useCreatePersonalPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: OnboardingInput) =>
      apiRequest<PlanOverview>('/api/v1/plan/personalized', { method: 'POST', body, auth: true }),
    onSuccess: (plan) => {
      qc.setQueryData(queryKeys.plan, plan);
      void qc.invalidateQueries({ queryKey: ['workout'] });
      void qc.invalidateQueries({ queryKey: ['nutrition'] });
      void qc.invalidateQueries({ queryKey: queryKeys.supplements });
      void qc.invalidateQueries({ queryKey: queryKeys.progress });
      void qc.invalidateQueries({ queryKey: ['program'] });
    },
  });
}

/** Crea el plan de 12 semanas y recarga todo lo que depende de él. */
export function useCreatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createPlan,
    onSuccess: (plan) => {
      qc.setQueryData(queryKeys.plan, plan);
      void qc.invalidateQueries({ queryKey: ['workout'] });
      void qc.invalidateQueries({ queryKey: ['nutrition'] });
      void qc.invalidateQueries({ queryKey: queryKeys.supplements });
      void qc.invalidateQueries({ queryKey: queryKeys.progress });
      void qc.invalidateQueries({ queryKey: ['program'] });
    },
  });
}

export function useUpsertSet(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpsertSetInput) => api.upsertSet(date, body),
    // Actualizamos la caché al instante para que la serie se vea marcada sin esperar.
    onSuccess: (saved) => {
      qc.setQueryData<WorkoutSessionView>(queryKeys.workout(date), (old) => {
        if (!old) return old;
        const others = old.sets.filter(
          (s) => !(s.exerciseId === saved.exerciseId && s.setNumber === saved.setNumber),
        );
        return { ...old, sets: [...others, saved] };
      });
      void qc.invalidateQueries({ queryKey: queryKeys.workoutHistory });
    },
  });
}

export function useSetBlockDone(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ blockId, done }: { blockId: string; done: boolean }) => api.setBlockDone(date, blockId, done),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.workout(date) });
      void qc.invalidateQueries({ queryKey: queryKeys.workoutHistory });
    },
  });
}

export function useCompleteWorkout(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CompleteWorkoutInput) => api.completeWorkout(date, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.workout(date) });
      void qc.invalidateQueries({ queryKey: queryKeys.workoutHistory });
    },
  });
}

function useInvalidateNutrition(date: string) {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.nutrition(date) });
}

export function useAddFood(date: string) {
  const invalidate = useInvalidateNutrition(date);
  return useMutation({ mutationFn: (body: FoodEntryInput) => api.addFood(date, body), onSuccess: invalidate });
}

export function useDeleteFood(date: string) {
  const invalidate = useInvalidateNutrition(date);
  return useMutation({ mutationFn: api.deleteFood, onSuccess: invalidate });
}

export function useSetDayType(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dayType: DayType | null) => api.setDayType(date, dayType),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.nutrition(date), data);
      void qc.invalidateQueries({ queryKey: queryKeys.workout(date) });
    },
  });
}

export function useSetSupplementTaken(date: string) {
  const invalidate = useInvalidateNutrition(date);
  return useMutation({
    mutationFn: ({ id, taken }: { id: string; taken: boolean }) => api.setSupplementTaken(id, date, taken),
    onSuccess: invalidate,
  });
}

function useInvalidateSupplements() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: queryKeys.supplements });
    void qc.invalidateQueries({ queryKey: ['nutrition'] });
  };
}

export function useCreateSupplement() {
  return useMutation({ mutationFn: api.createSupplement, onSuccess: useInvalidateSupplements() });
}

export function useUpdateSupplement() {
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateSupplementInput & { id: string }) => api.updateSupplement(id, body),
    onSuccess: useInvalidateSupplements(),
  });
}

export function useDeleteSupplement() {
  return useMutation({ mutationFn: api.deleteSupplement, onSuccess: useInvalidateSupplements() });
}

export function useSaveMeasurement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ date, ...body }: MeasurementInput & { date: string }) => api.saveMeasurement(date, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.progress }),
  });
}

export function useDeleteMeasurement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteMeasurement,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.progress }),
  });
}
