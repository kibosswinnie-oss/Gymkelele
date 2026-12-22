import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, refreshSession, setAccessToken } from "./api";
import type { ApiUser, GymMembershipInfo } from "@/types/api";

type Account = ApiUser & { memberships?: GymMembershipInfo[] };

type AuthState = {
  user: Account | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Account>;
  register: (input: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
  }) => Promise<Account>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const account = await api.get<Account>("/auth/me");
      setUser(account);
    } catch {
      setUser(null);
    }
  }, []);

  // A page reload has no access token in memory, so it restores the session
  // from the httpOnly refresh cookie.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const token = await refreshSession();
      if (cancelled) return;
      if (token) {
        await reload();
      }
      if (!cancelled) setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [reload]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.post<{ user: Account; accessToken: string }>("/auth/login", {
      email,
      password,
    });
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback<AuthState["register"]>(async (input) => {
    const result = await api.post<{ user: Account; accessToken: string }>("/auth/register", input);
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, loading, login, register, logout, reload }),
    [user, loading, login, register, logout, reload],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
