// Datos del programa: perfiles, menú, compras, guía y checklists.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FamilyProfile, GuideView, MealDayView, ShoppingItemView } from '@fitplan/shared';
import { ApiError, apiRequest } from '@/lib/api-client';
import { familyCodeStorage } from '@/lib/family-code';

const noRetryOn404 = (count: number, error: Error) =>
  !(error instanceof ApiError && error.status === 404) && count < 1;

export const programKeys = {
  profiles: ['profiles'] as const,
  meals: ['program', 'meals'] as const,
  shopping: ['program', 'shopping'] as const,
  guide: ['program', 'guide'] as const,
  checks: (prefix: string) => ['checks', prefix] as const,
};

/** Pide los perfiles con un código dado (o el guardado en el dispositivo). */
export async function fetchProfiles(code?: string | null): Promise<FamilyProfile[]> {
  const familyCode = code ?? (await familyCodeStorage.get());
  return apiRequest<FamilyProfile[]>('/api/v1/auth/profiles', {
    headers: familyCode ? { 'X-Family-Code': familyCode } : undefined,
  });
}

export const isFamilyCodeError = (error: unknown) =>
  error instanceof ApiError && error.code === 'FAMILY_CODE_REQUIRED';

export const useProfiles = () =>
  useQuery({
    queryKey: programKeys.profiles,
    queryFn: () => fetchProfiles(),
    retry: (count, error) => !isFamilyCodeError(error) && count < 1,
  });

export const useMeals = () =>
  useQuery({
    queryKey: programKeys.meals,
    queryFn: () => apiRequest<MealDayView[]>('/api/v1/plan/meals', { auth: true }),
    retry: noRetryOn404,
    staleTime: 5 * 60_000,
  });

export const useShopping = () =>
  useQuery({
    queryKey: programKeys.shopping,
    queryFn: () => apiRequest<ShoppingItemView[]>('/api/v1/plan/shopping', { auth: true }),
    retry: noRetryOn404,
    staleTime: 5 * 60_000,
  });

export const useGuide = () =>
  useQuery({
    queryKey: programKeys.guide,
    queryFn: () => apiRequest<GuideView>('/api/v1/plan/guide', { auth: true }),
    retry: noRetryOn404,
    staleTime: 5 * 60_000,
  });

/** Marcas guardadas que empiezan con un prefijo (ej. "shop:week:2026-11-30"). */
export const useChecks = (prefix: string) =>
  useQuery({
    queryKey: programKeys.checks(prefix),
    queryFn: () => apiRequest<string[]>(`/api/v1/checks?prefix=${encodeURIComponent(prefix)}`, { auth: true }),
  });

/** Marca o desmarca al instante (actualización optimista) y lo guarda en la API. */
export function useToggleCheck(prefix: string) {
  const qc = useQueryClient();
  const key = programKeys.checks(prefix);
  return useMutation({
    mutationFn: (input: { key: string; checked: boolean }) =>
      apiRequest('/api/v1/checks', { method: 'PUT', body: input, auth: true }),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<string[]>(key);
      qc.setQueryData<string[]>(key, (old = []) =>
        input.checked ? [...new Set([...old, input.key])] : old.filter((k) => k !== input.key),
      );
      return { previous };
    },
    onError: (_error, _input, context) => qc.setQueryData(key, context?.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export function useResetChecks(prefix: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<void>(`/api/v1/checks?prefix=${encodeURIComponent(prefix)}`, { method: 'DELETE', auth: true }),
    onSuccess: () => qc.setQueryData(programKeys.checks(prefix), []),
  });
}
