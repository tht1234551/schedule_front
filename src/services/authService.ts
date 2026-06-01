import axios, { AxiosError } from 'axios';
import type { User } from '@/types';
import api, { extractBearerToken, setAccessToken } from '@/api/instance';

interface UserResponse {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
}

const toUser = (dto: UserResponse): User => ({
  id: String(dto.id),
  name: dto.name,
  email: dto.email,
  avatar: dto.avatar ?? undefined,
});

const readErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const data = (err as AxiosError<{ message?: string } | string>).response?.data;
    if (typeof data === 'string' && data) return data;
    if (data && typeof data === 'object' && 'message' in data && data.message) {
      return String(data.message);
    }
  }
  return fallback;
};

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const token = extractBearerToken(res.headers['authorization']);
      if (!token) {
        throw new Error('로그인에 실패했습니다. (토큰 없음)');
      }
      setAccessToken(token);

      const me = await api.get<UserResponse>('/users/me');
      return toUser(me.data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
      }
      throw new Error(readErrorMessage(err, '로그인에 실패했습니다.'));
    }
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch {
      // 서버 실패해도 클라이언트 토큰은 폐기
    } finally {
      setAccessToken(null);
    }
  },

  signup: async (name: string, email: string, password: string): Promise<User> => {
    try {
      const res = await api.post<UserResponse>('/auth/signup', { name, email, password });
      return toUser(res.data);
    } catch (err) {
      throw new Error(readErrorMessage(err, '회원가입에 실패했습니다.'));
    }
  },

  /**
   * refreshToken 쿠키로 세션 복원 시도.
   * 성공 시 access token 저장 후 /me로 유저 조회.
   */
  restoreSession: async (): Promise<User | null> => {
    try {
      const refreshRes = await api.post('/auth/refresh');
      const token = extractBearerToken(refreshRes.headers['authorization']);
      if (!token) return null;
      setAccessToken(token);

      const me = await api.get<UserResponse>('/users/me');
      return toUser(me.data);
    } catch {
      setAccessToken(null);
      return null;
    }
  },
};