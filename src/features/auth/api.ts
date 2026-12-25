export type AuthUser = {
  id: string;
  /**
   * ANONYMOUS: an account made silently on the visitor's first save. It lives
   * in this browser only, until they sign in and it becomes REGISTERED.
   */
  type: "ANONYMOUS" | "REGISTERED";
  phone: string | null;
  name: string | null;
  createdAt: string;
};

type UserResponse = { user: AuthUser };

type OtpResponse = {
  phone: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
};

export class AuthError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const unavailable = "Sign-in is temporarily unavailable. Please try again.";

async function authRequest(path: string, method = "GET", body?: Record<string, string>) {
  let response: Response;
  try {
    response = await fetch("/api/auth" + path, {
      method,
      credentials: "include",
      cache: "no-store",
      ...(body && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new AuthError(0, unavailable);
  }

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as {
      message?: unknown;
      retryAfterSeconds?: unknown;
    } | null;
    const message = error?.message;
    const retry = error?.retryAfterSeconds;
    throw new AuthError(
      response.status,
      (response.status === 400 || response.status === 429) && typeof message === "string"
        ? message
        : response.status === 401
          ? "Your session ended. Sign in again."
          : unavailable,
      typeof retry === "number" && Number.isFinite(retry) && retry > 0 ? retry : undefined,
    );
  }

  return response;
}

async function authJson<T>(path: string, method?: string, body?: Record<string, string>) {
  const response = await authRequest(path, method, body);
  try {
    return (await response.json()) as T;
  } catch {
    throw new AuthError(response.status, unavailable);
  }
}

export function authMessage(error: unknown) {
  return error instanceof AuthError ? error.message : unavailable;
}

export function requestOtp(phone: string) {
  return authJson<OtpResponse>("/otp/request", "POST", { phone });
}

export function verifyOtp(phone: string, code: string) {
  return authJson<UserResponse & { needsName: boolean; isNewUser: boolean }>(
    "/otp/verify",
    "POST",
    { phone, code },
  );
}

/** `credential` is the ID token from Google's button. */
export function verifyGoogle(credential: string) {
  return authJson<UserResponse & { needsName: boolean; isNewUser: boolean }>("/google", "POST", {
    credential,
  });
}

/** The account this browser already has, or a new anonymous one. */
export function startAnonymous() {
  return authJson<UserResponse & { created: boolean }>("/anonymous", "POST");
}

export function getProfile() {
  return authJson<UserResponse>("/me");
}

export function saveProfile(name: string) {
  return authJson<UserResponse>("/me", "PATCH", { name });
}

export async function logout() {
  await authRequest("/logout", "POST");
}
