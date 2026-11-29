import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@fitplan/shared';
import { apiRequest } from '@/lib/api-client';
import { familyCodeStorage } from '@/lib/family-code';

export const authApi = {
  login(input: LoginInput) {
    return apiRequest<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: input });
  },

  async profileLogin(email: string) {
    const accessCode = (await familyCodeStorage.get()) ?? undefined;
    return apiRequest<AuthResponse>('/api/v1/auth/profile-login', { method: 'POST', body: { email, accessCode } });
  },

  register(input: RegisterInput) {
    return apiRequest<AuthResponse>('/api/v1/auth/register', { method: 'POST', body: input });
  },

  logout(refreshToken: string) {
    return apiRequest<void>('/api/v1/auth/logout', { method: 'POST', body: { refreshToken } });
  },

  async me(): Promise<PublicUser> {
    const { user } = await apiRequest<{ user: PublicUser }>('/api/v1/auth/me', { auth: true });
    return user;
  },
};
