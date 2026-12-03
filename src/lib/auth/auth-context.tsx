"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  apiRequest,
  ApiClientError,
  AUTH_SESSION_EXPIRED_EVENT,
} from "@/lib/api/api-client";
import {
  ACCESS_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  clearStoredAuthSession,
} from "@/lib/auth/storage";
import {
  isPlatformAdmin,
  type AdminIdentity,
  type AdminLoginData,
  type AdminLoginRequest,
} from "@/lib/auth/auth.types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "forbidden" | "error";

interface AuthContextValue {
  readonly status: AuthStatus;
  readonly user: AdminIdentity | null;
  readonly errorMessage: string | null;
  readonly login: (credentials: AdminLoginRequest) => Promise<AdminIdentity>;
  readonly logout: () => void;
  readonly refreshCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  readonly children: ReactNode;
}

/** Owns the browser session for the dedicated global Platform Admin application. */
export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AdminIdentity | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const acceptAdmin = useCallback((nextUser: AdminIdentity): void => {
    if (!isPlatformAdmin(nextUser)) {
      clearStoredAuthSession();
      setUser(null);
      setStatus("forbidden");
      setErrorMessage("This account does not have platform administrator access.");
      return;
    }

    window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setStatus("authenticated");
    setErrorMessage(null);
  }, []);

  const handleSessionFailure = useCallback((error: unknown): void => {
    if (error instanceof ApiClientError && error.status === 403) {
      clearStoredAuthSession();
      setUser(null);
      setStatus("forbidden");
      setErrorMessage("This account does not have platform administrator access.");
      return;
    }

    if (error instanceof ApiClientError && error.status === 401) {
      clearStoredAuthSession();
      setUser(null);
      setStatus("unauthenticated");
      setErrorMessage(null);
      return;
    }

    setStatus("error");
    setErrorMessage(error instanceof Error ? error.message : "Unable to verify your Admin session.");
  }, []);

  const refreshCurrentUser = useCallback(async (): Promise<void> => {
    try {
      const response = await apiRequest<AdminIdentity>("/auth/admin/me", { method: "GET" });
      if (!isPlatformAdmin(response.data)) {
        clearStoredAuthSession();
        setUser(null);
        setStatus("forbidden");
        setErrorMessage("This account does not have platform administrator access.");
        return;
      }
      acceptAdmin(response.data);
    } catch (error: unknown) {
      handleSessionFailure(error);
      throw error;
    }
  }, [acceptAdmin, handleSessionFailure]);

  // Any protected API request can discover an expired JWT. The API client
  // clears storage and emits this event; synchronize React auth state so the
  // workspace guard redirects the user to /login immediately.
  useEffect(() => {
    const handleSessionExpired = (): void => {
      setUser(null);
      setErrorMessage(null);
      setStatus("unauthenticated");
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, []);

  // Revalidate the token with the backend after every page reload; stored UI data is not trusted.
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async (): Promise<void> => {
      const accessToken = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
      if (!accessToken) {
        if (isMounted) setStatus("unauthenticated");
        return;
      }

      try {
        const response = await apiRequest<AdminIdentity>("/auth/admin/me", { method: "GET" });
        if (isMounted) acceptAdmin(response.data);
      } catch (error: unknown) {
        if (isMounted) handleSessionFailure(error);
      }
    };

    void restoreSession();
    return () => {
      isMounted = false;
    };
  }, [acceptAdmin, handleSessionFailure]);

  const login = useCallback(async (credentials: AdminLoginRequest): Promise<AdminIdentity> => {
    const response = await apiRequest<AdminLoginData>(
      "/auth/admin/login",
      {
        method: "POST",
        body: JSON.stringify(credentials),
      },
      { authenticated: false },
    );

    if (!isPlatformAdmin(response.data.user) || !response.data.accessToken) {
      clearStoredAuthSession();
      setUser(null);
      setStatus("forbidden");
      throw new ApiClientError("This account does not have platform administrator access.", 403);
    }

    // Persist only the Admin token under a namespaced key, separate from the Vite application.
    window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, response.data.accessToken);
    acceptAdmin(response.data.user);
    return response.data.user;
  }, [acceptAdmin]);

  const logout = useCallback((): void => {
    clearStoredAuthSession();
    setUser(null);
    setErrorMessage(null);
    setStatus("unauthenticated");
  }, []);

  const contextValue = useMemo<AuthContextValue>(() => ({
    status,
    user,
    errorMessage,
    login,
    logout,
    refreshCurrentUser,
  }), [status, user, errorMessage, login, logout, refreshCurrentUser]);

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

/** Access Admin authentication state from Client Components. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
