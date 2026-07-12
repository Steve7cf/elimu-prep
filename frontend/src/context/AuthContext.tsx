import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { User, LoginPayload, RegisterPayload } from "../types/auth";
import * as authApi from "../api/auth";
import { api, setAccessToken } from "../api/axios";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

const STORAGE_KEY = "elimu_prep_user";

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
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) setUser(JSON.parse(cached));

    api
      .post("/auth/refresh", {})
      .then((res) => setAccessToken(res.data.accessToken))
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

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout, logoutAll }),
    [user, isLoading, login, register, logout, logoutAll],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
