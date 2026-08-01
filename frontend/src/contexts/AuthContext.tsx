import { useCallback, useEffect, useMemo, useState } from 'react';
import { loginRequest, registerRequest } from '../api/authApi';
import type { LoginRequest, RegisterRequest } from '../types/auth';
import { clearStoredToken, getStoredToken, storeToken } from '../utils/authStorage';
import { AuthContext } from './authContextValue';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    setToken(getStoredToken());
    setIsInitializing(false);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
  }, []);

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const login = useCallback(async (payload: LoginRequest) => {
    const response = await loginRequest(payload);
    storeToken(response.token);
    setToken(response.token);
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    await registerRequest(payload);
  }, []);

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      isInitializing,
      login,
      register,
      logout,
    }),
    [token, isInitializing, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
