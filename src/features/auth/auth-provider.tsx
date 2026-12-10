"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { AuthError, getProfile, logout, saveProfile, verifyOtp, type AuthUser } from "./api";

type Session =
  | { status: "loading" | "signed-out" | "unavailable"; user: null }
  | { status: "signed-in"; user: AuthUser };

type AuthContextValue = Session & {
  refreshSession: () => Promise<void>;
  signInWithCode: (phone: string, code: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });
  const revision = useRef(0);
  const refreshing = useRef<Promise<void> | null>(null);

  const setUser = useCallback((user: AuthUser | null) => {
    revision.current++;
    setSession(user ? { status: "signed-in", user } : { status: "signed-out", user: null });
  }, []);

  const refreshSession = useCallback(() => {
    if (refreshing.current) return refreshing.current;
    const startedAt = revision.current;

    // A slow /me response must not undo a login or logout that already succeeded.
    const check = getProfile()
      .then(({ user }) => {
        if (revision.current === startedAt) setSession({ status: "signed-in", user });
      })
      .catch((error: unknown) => {
        if (revision.current !== startedAt) return;
        if (error instanceof AuthError && error.status === 401) {
          setSession({ status: "signed-out", user: null });
        } else {
          setSession((current) => (current.user ? current : { status: "unavailable", user: null }));
        }
      })
      .finally(() => {
        refreshing.current = null;
      });
    refreshing.current = check;
    return check;
  }, []);

  const signInWithCode = useCallback(
    async (phone: string, code: string) => {
      const { user } = await verifyOtp(phone, code);
      setUser(user);
    },
    [setUser],
  );

  const updateName = useCallback(
    async (name: string) => {
      const startedAt = revision.current;
      try {
        const { user } = await saveProfile(name);
        if (revision.current === startedAt) setUser(user);
      } catch (error) {
        if (revision.current === startedAt && error instanceof AuthError && error.status === 401) {
          setUser(null);
        }
        throw error;
      }
    },
    [setUser],
  );

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch (error) {
      if (!(error instanceof AuthError && error.status === 401)) throw error;
    }
    setUser(null);
  }, [setUser]);

  const value = useMemo(
    () => ({ ...session, refreshSession, signInWithCode, updateName, signOut }),
    [session, refreshSession, signInWithCode, updateName, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used within AuthProvider.");

  const { refreshSession } = auth;
  // Guest pages without an account control never need a session request.
  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  return auth;
}
