"use client";

import { Link } from "@/components/ui/link";
import { ArrowRight, Heart, NotebookPen, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentProps, type FormEvent } from "react";

import { Button, Field, Input } from "@/components/ui";
import { googleClientId, phoneSignInEnabled } from "@/config/features";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import { AuthError, authMessage, requestOtp } from "./api";
import { useAuth } from "./auth-provider";
import { GoogleButton } from "./google-button";
import styles from "./login.module.css";

const codeLength = 6;

type Challenge = { phone: string; expiresAt: number; resendAt: number };

function readPhone(input: string) {
  const text = input.trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, "");
  if (text.startsWith("+")) {
    return /^[1-9]\d{7,14}$/.test(digits) ? "+" + digits : null;
  }
  const national = digits.replace(/^0(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(national) ? "+91" + national : null;
}

function maskPhone(phone: string) {
  return (phone.startsWith("+91") ? "+91 " : "+") + "•••••••" + phone.slice(-3);
}

function countdown(seconds: number) {
  return (
    String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0")
  );
}

function PhoneInput({ className, ...props }: ComponentProps<typeof Input>) {
  const indianPrefix = typeof props.value !== "string" || !props.value.trimStart().startsWith("+");
  return (
    <div className={styles.phoneField}>
      {indianPrefix && (
        <span className={styles.countryCode} aria-hidden>
          +91
        </span>
      )}
      <Input {...props} className={cn(className, indianPrefix && styles.withPrefix)} />
    </div>
  );
}

export function LoginForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const { user: account, signInWithCode, signInWithGoogle, updateName } = useAuth();
  // An anonymous account is not a login: signing in turns it into this host's account.
  const user = account?.type === "REGISTERED" ? account : null;
  const [phoneInput, setPhoneInput] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [now, setNow] = useState(0);
  const [pending, setPending] = useState<"send" | "verify" | "google" | "name" | null>(null);
  const [error, setError] = useState("");

  const step = user ? (user.name ? "complete" : "name") : challenge ? "code" : "phone";
  const previousStep = useRef(step);
  const inputRef = useRef<HTMLInputElement>(null);
  const expiresAt = challenge?.expiresAt;
  const resendAt = challenge?.resendAt;
  const remaining = resendAt ? Math.max(0, Math.ceil((resendAt - now) / 1000)) : 0;
  const expired = expiresAt !== undefined && now >= expiresAt;

  useEffect(() => {
    if (step !== "code" || expiresAt === undefined || resendAt === undefined) return;
    // Absolute deadlines also stay accurate after the browser throttles a background tab.
    const timer = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= Math.max(expiresAt, resendAt)) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [step, expiresAt, resendAt]);

  useEffect(() => {
    if (step === "complete") {
      router.replace(returnTo);
    } else if (step !== previousStep.current) {
      inputRef.current?.focus({ preventScroll: true });
    }
    previousStep.current = step;
  }, [returnTo, router, step]);

  async function sendCode(phone: string) {
    setPending("send");
    setError("");
    try {
      const result = await requestOtp(phone);
      const requestedAt = Date.now();
      setNow(requestedAt);
      setChallenge({
        phone: result.phone,
        expiresAt: requestedAt + result.expiresInSeconds * 1000,
        resendAt: requestedAt + result.resendAfterSeconds * 1000,
      });
      setCode("");
    } catch (error) {
      if (error instanceof AuthError && error.status === 429 && error.retryAfterSeconds) {
        const timestamp = Date.now();
        const retryAt = timestamp + error.retryAfterSeconds * 1000;
        setNow(timestamp);
        setChallenge((current) => (current ? { ...current, resendAt: retryAt } : current));
      }
      setError(authMessage(error));
    } finally {
      setPending(null);
    }
  }

  function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const phone = readPhone(phoneInput);
    if (!phone) {
      setError("Enter a valid mobile number. Include the country code for numbers outside India.");
      return;
    }
    void sendCode(phone);
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || pending) return;
    if (Date.now() >= challenge.expiresAt) {
      setNow(Date.now());
      return;
    }
    if (code.length !== codeLength) {
      setError("Enter the six-digit code.");
      return;
    }

    setPending("verify");
    setError("");
    try {
      await signInWithCode(challenge.phone, code);
      setCode("");
      setChallenge(null);
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setPending(null);
    }
  }

  async function submitGoogle(credential: string) {
    setPending("google");
    setError("");
    try {
      await signInWithGoogle(credential);
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setPending(null);
    }
  }

  async function submitName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Enter your name.");
      return;
    }

    setPending("name");
    setError("");
    try {
      await updateName(trimmed);
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setPending(null);
    }
  }

  function changeNumber() {
    setChallenge(null);
    setCode("");
    setError("");
  }

  return (
    <section className={styles.panel} aria-labelledby="login-title">
      <div className={styles.step} key={step}>
        {step === "phone" && (
          <>
            <h1 className={styles.title} id="login-title">
              Make it yours
            </h1>
            <p className={styles.lead}>Sign in to save and edit your invitations.</p>

            {googleClientId && (
              <GoogleButton onCredential={submitGoogle} busy={pending === "google"} />
            )}
            {googleClientId && phoneSignInEnabled && (
              <div className={styles.divider}>or use your phone</div>
            )}
            {error && !phoneSignInEnabled && <p className={styles.error}>{error}</p>}

            {phoneSignInEnabled && (
              <form
                className={styles.form}
                noValidate
                onSubmit={submitPhone}
                aria-busy={Boolean(pending)}
              >
                <Field label="Mobile number" error={error || undefined}>
                  <PhoneInput
                    ref={inputRef}
                    type="tel"
                    name="phone"
                    aria-label="Mobile number, defaults to country code +91"
                    placeholder="Enter mobile number"
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={32}
                    required
                    className={styles.input}
                    value={phoneInput}
                    onChange={(event) => {
                      setPhoneInput(event.currentTarget.value);
                      setError("");
                    }}
                  />
                </Field>
                <Button
                  type="submit"
                  size="lg"
                  fullWidth

                  disabled={Boolean(pending)}
                >
                  {pending === "send" ? "Sending code…" : "Send code"}
                  <ArrowRight aria-hidden />
                </Button>
              </form>
            )}
            <ul className={styles.benefits} aria-label="Invitation benefits">
              <li>
                <Heart aria-hidden />
                Free to start
              </li>
              <li>
                <NotebookPen aria-hidden />
                Save drafts
              </li>
              <li>
                <Send aria-hidden />
                Easy sharing
              </li>
            </ul>
            <p className={styles.guest}>
              Here as a guest? Open your invitation link.
              <br />
              No sign-in needed.
            </p>
          </>
        )}

        {step === "code" && challenge && (
          <>
            <h1 className={styles.title} id="login-title">
              Enter your code
            </h1>
            <p className={styles.lead}>
              Enter the six-digit code for {maskPhone(challenge.phone)}.
            </p>
            {process.env.NODE_ENV === "development" && (
              <p className={styles.devHint}>
                Development: no SMS is sent. Use <strong>111111</strong> (the API&rsquo;s
                DEV_OTP_CODE) or the code printed in the API terminal.
              </p>
            )}
            <form
              className={styles.form}
              noValidate
              onSubmit={submitCode}
              aria-busy={Boolean(pending)}
            >
              <Field
                label="Verification code"
                error={error || (expired ? "This code expired. Request a new one." : undefined)}
              >
                <Input
                  ref={inputRef}
                  type="text"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter six digits"
                  maxLength={codeLength}
                  required
                  className={styles.input}
                  value={code}
                  onChange={(event) => {
                    setCode(event.currentTarget.value.replace(/\D/g, "").slice(0, codeLength));
                    setError("");
                  }}
                  onPaste={(event) => {
                    const digits = event.clipboardData.getData("text").replace(/\D/g, "");
                    if (digits.length !== codeLength) return;
                    event.preventDefault();
                    setCode(digits);
                    setError("");
                  }}
                />
              </Field>
              <Button
                type="submit"
                size="lg"
                fullWidth

                disabled={Boolean(pending) || expired}
              >
                {pending === "verify" ? "Verifying…" : "Verify and sign in"}
                <ArrowRight aria-hidden />
              </Button>
            </form>
            <div className={styles.codeActions}>
              <Button variant="link" onClick={changeNumber} disabled={Boolean(pending)}>
                Change number
              </Button>
              {remaining > 0 ? (
                <span className={styles.timer}>Resend in {countdown(remaining)}</span>
              ) : (
                <Button
                  variant="link"
                  onClick={() => void sendCode(challenge.phone)}
                  disabled={Boolean(pending)}
                >
                  {pending === "send" ? "Sending code…" : "Resend code"}
                </Button>
              )}
            </div>
          </>
        )}

        {step === "name" && (
          <>
            <h1 className={styles.title} id="login-title">
              What should we call you?
            </h1>
            <p className={styles.lead}>Add a name to your host account.</p>
            <form
              className={styles.form}
              noValidate
              onSubmit={submitName}
              aria-busy={Boolean(pending)}
            >
              <Field label="Your name" error={error || undefined}>
                <Input
                  ref={inputRef}
                  name="name"
                  autoComplete="name"
                  maxLength={60}
                  required
                  className={styles.input}
                  value={name}
                  onChange={(event) => {
                    setName(event.currentTarget.value);
                    setError("");
                  }}
                />
              </Field>
              <Button
                type="submit"
                size="lg"
                fullWidth

                disabled={Boolean(pending)}
              >
                {pending === "name" ? "Saving…" : "Continue"}
                <ArrowRight aria-hidden />
              </Button>
            </form>
          </>
        )}

        {step === "complete" && (
          <>
            <h1 className={styles.title} id="login-title">
              You’re signed in
            </h1>
            <p className={styles.lead} role="status">
              Opening your next page…
            </p>
          </>
        )}

        {error && (
          <p className="sr-only" role="alert">
            {error}
          </p>
        )}
      </div>
      <footer className={styles.legal}>
        <Link href={routes.privacy}>Privacy Policy</Link>
        <span aria-hidden>·</span>
        <Link href={routes.terms}>Terms of Use</Link>
      </footer>
    </section>
  );
}
