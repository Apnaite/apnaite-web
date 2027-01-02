"use client";

import { rememberTemplate } from "./login-template";

import { identifyAccount } from "@/lib/analytics";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  AuthError,
  getProfile,
  logout,
  saveProfile,
  startAnonymous,
  verifyGoogle,
  verifyOtp,
  type AuthUser,
} from "./api";

type Session =
  | { status: "loading" | "signed-out" | "unavailable"; user: null }
  | { status: "signed-in"; user: AuthUser };

type AuthContextValue = Session & {
  refreshSession: () => Promise<void>;
  /**
   * Makes sure this browser has an account before something is saved: a visitor who has not
   * signed in gets an anonymous one. `created` is true when this call made it.
   */
  ensureAccount: () => Promise<{ created: boolean }>;
  signInWithCode: (phone: string, code: string) => Promise<void>;
  signInWithGoogle: (credential: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * A localStorage key that exists while this browser is signed in. The session cookie can't be
 * read by scripts, so pages that only want to skip a request when signed out check this instead
 * of asking the server. Never used to decide what someone may see.
 */
export const signedInHint = "apnaite-signed-in";
const hintChanged = "apnaite-session-change";

function subscribeToHint(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(hintChanged, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(hintChanged, notify);
  };
}

function readHint() {
  try {
    return window.localStorage.getItem(signedInHint) !== null;
  } catch {
    return false;
  }
}

/** Whether this browser has an account (signed in or anonymous), without asking the server. */
export function useSignedInHint() {
  return useSyncExternalStore(subscribeToHint, readHint, () => false);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });
  const revision = useRef(0);
  const refreshing = useRef<Promise<void> | null>(null);

  const setUser = useCallback((user: AuthUser | null) => {
    identifyAccount(user?.type === "REGISTERED" ? user.id : null);
    revision.current++;
    setSession(user ? { status: "signed-in", user } : { status: "signed-out", user: null });
  }, []);

  const refreshSession = useCallback(() => {
    if (refreshing.current) return refreshing.current;
    const startedAt = revision.current;

    // A slow /me response must not undo a login or logout that already succeeded.
    const check = getProfile()
      .then(({ user }) => {
        if (revision.current !== startedAt) return;
        identifyAccount(user.type === "REGISTERED" ? user.id : null);
        setSession({ status: "signed-in", user });
      })
      .catch((error: unknown) => {
        if (revision.current !== startedAt) return;
        if (error instanceof AuthError && error.status === 401) {
          identifyAccount(null);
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

  useEffect(() => {
    try {
      if (session.status === "signed-in") window.localStorage.setItem(signedInHint, "1");
      else if (session.status === "signed-out") window.localStorage.removeItem(signedInHint);
      else return;
      window.dispatchEvent(new Event(hintChanged));
    } catch {
      // Storage is blocked: viewed designs are not recorded.
    }
  }, [session.status]);

  const account = useRef<AuthUser | null>(null);
  const starting = useRef<Promise<{ created: boolean }> | null>(null);
  useEffect(() => {
    account.current = session.user;
  }, [session.user]);

  const ensureAccount = useCallback(() => {
    if (account.current) return Promise.resolve({ created: false });
    // With a session cookie the server answers with that account and creates nothing.
    starting.current ??= startAnonymous()
      .then(({ user, created }) => {
        account.current = user;
        setUser(user);
        return { created };
      })
      .finally(() => {
        starting.current = null;
      });
    return starting.current;
  }, [setUser]);

  const signInWithCode = useCallback(
    async (phone: string, code: string) => {
      const { user } = await verifyOtp(phone, code);
      setUser(user);
    },
    [setUser],
  );

  const signInWithGoogle = useCallback(
    async (credential: string) => {
      const { user } = await verifyGoogle(credential);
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
    rememberTemplate(null);
    setUser(null);
  }, [setUser]);

  const value = useMemo(
    () => ({
      ...session,
      refreshSession,
      ensureAccount,
      signInWithCode,
      signInWithGoogle,
      updateName,
      signOut,
    }),
    [session, refreshSession, ensureAccount, signInWithCode, signInWithGoogle, updateName, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth({ checkSession = true } = {}) {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used within AuthProvider.");

  const { refreshSession } = auth;
  // Public pages can skip the lookup when the request had no session cookie.
  useEffect(() => {
    if (checkSession) void refreshSession();
  }, [checkSession, refreshSession]);

  return auth;
}
