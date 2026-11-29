import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@fitplan/shared';
import { apiRequest } from '@/lib/api-client';

export const authApi = {
  login(input: LoginInput) {
    return apiRequest<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: input });
  },

  profileLogin(email: string) {
    return apiRequest<AuthResponse>('/api/v1/auth/profile-login', { method: 'POST', body: { email } });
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
