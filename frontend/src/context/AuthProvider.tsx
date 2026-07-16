import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AxiosResponse } from "axios";
import type { LoginPayload, RegisterPayload, User } from "../types/auth";
import * as authApi from "../api/auth";
import { api, setAccessToken } from "../api/axios";
import { AuthContext } from "./AuthContext";

interface RefreshResponse {
  accessToken: string;
}

const STORAGE_KEY = "elimu_prep_user";

function getCachedUser(): User | null {
  const cached = localStorage.getItem(STORAGE_KEY);
  return cached ? JSON.parse(cached) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistUser = (nextUser: User) => {
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
  };

  const clearSession = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    const cached = getCachedUser();

    api
      .post<RefreshResponse>("/auth/refresh", {})
      .then((res: AxiosResponse<RefreshResponse>) => {
        setAccessToken(res.data.accessToken);
        if (cached) setUser(cached);
      })
      .catch(() => clearSession())
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await authApi.login(payload);
    setAccessToken(data.accessToken);
    persistUser(data.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await authApi.register(payload);
    setAccessToken(data.accessToken);
    persistUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    clearSession();
  }, []);

  const logoutAll = useCallback(async () => {
    await authApi.logoutAll();
    clearSession();
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    persistUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout, logoutAll, updateUser }),
    [user, isLoading, login, register, logout, logoutAll, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
