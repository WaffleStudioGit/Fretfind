"use client";

import Link from "next/link";
import { Suspense, useMemo, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

type Mode = "login" | "register";

function safeNext(raw: string | null): string {
  if (!raw) return "/saved/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/saved/";
  return raw;
}

function AccountInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(() => safeNext(searchParams.get("next")), [searchParams]);
  const { ready, dbAvailable, user, login, register, logout } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [loginId, setLoginId] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (!dbAvailable) {
        setError("Accounts are temporarily unavailable. Try again later.");
        return;
      }
      if (mode === "login") {
        const res = await login(loginId.trim(), password);
        if (!res.ok) setError(res.message || "Login failed.");
        else {
          setMessage("Signed in. Opening your cloud tabs…");
          router.push(nextPath);
        }
      } else {
        const res = await register(username.trim(), email.trim(), password);
        if (!res.ok) setError(res.message || "Sign-up failed.");
        else {
          setMessage("Account created. Opening your cloud tabs…");
          router.push(nextPath);
        }
      }
    } catch {
      setError("Network error talking to the account API.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell py-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start xl:gap-12">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--fg-muted)]">
            Fretfind account
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold md:text-4xl">
            Save tabs to the cloud
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[var(--fg-muted)] md:text-base">
            Search, practice tabs, chords, and tools work without signing in. Favorites and My
            tabs require an account so your list follows you — not just this browser.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-[var(--fg-dim)]">
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              <span>
                <strong className="font-semibold text-[var(--fg)]">Guests:</strong> search, open
                tabs, practice tools, themes — no login.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              <span>
                <strong className="font-semibold text-[var(--fg)]">Signed in:</strong> Save tab and
                My tabs sync to MySQL cloud storage.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
              <span>
                <strong className="font-semibold text-[var(--fg)]">Recent searches</strong> still
                stay on this device only.
              </span>
            </li>
          </ul>

          {!ready ? <p className="mt-8 text-[var(--fg-dim)]">Loading…</p> : null}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/saved/"
              className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-4 transition hover:border-[var(--accent)]"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                My tabs
              </div>
              <p className="mt-1 text-sm text-[var(--fg)]">
                Cloud favorites list (sign-in required).
              </p>
            </Link>
            <Link
              href="/search/"
              className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-4 transition hover:border-[var(--accent)]"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                Search
              </div>
              <p className="mt-1 text-sm text-[var(--fg)]">
                Find guitar tabs without an account.
              </p>
            </Link>
          </div>

          {error && <p className="mt-4 text-sm text-[var(--red)]">{error}</p>}
          {message && <p className="mt-4 text-sm text-[var(--aqua)]">{message}</p>}
          {!dbAvailable && ready && !user ? (
            <p className="mt-4 text-sm text-[var(--fg-dim)]">
              Cloud accounts are offline right now. You can still search and practice.
            </p>
          ) : null}
        </div>

        <div className="min-w-0 lg:sticky lg:top-16">
          {!ready ? null : user ? (
            <section className="account-panel h-full rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                Signed in
              </p>
              <p className="mt-2 text-xl font-semibold text-[var(--fg)]">{user.username}</p>
              <p className="text-sm text-[var(--fg-muted)]">{user.email}</p>
              <p className="mt-3 text-sm text-[var(--fg-dim)]">
                Your saved tabs sync to the cloud. Use My tabs to open the list.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/saved/" className="tool-btn tool-btn-active">
                  Open My tabs
                </Link>
                <button
                  type="button"
                  className="tool-btn"
                  onClick={async () => {
                    await logout();
                    setMessage("Signed out. Favorites stay in the cloud until you sign back in.");
                  }}
                >
                  Sign out
                </button>
              </div>
            </section>
          ) : (
            <section className="account-panel h-full rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-5 sm:p-6">
              <div className="mb-5 flex gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-1">
                <button
                  type="button"
                  className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${
                    mode === "login"
                      ? "bg-[var(--accent)] text-[var(--control-fg)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                  onClick={() => setMode("login")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${
                    mode === "register"
                      ? "bg-[var(--accent)] text-[var(--control-fg)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                  onClick={() => setMode("register")}
                >
                  Create account
                </button>
              </div>

              <form onSubmit={onSubmit} className="mx-auto w-full max-w-md space-y-3 lg:mx-0 lg:max-w-none">
                {mode === "login" ? (
                  <label className="block text-sm">
                    <span className="text-[var(--fg-muted)]">Username or email</span>
                    <input
                      className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      autoComplete="username"
                      required
                      disabled={busy || !dbAvailable}
                    />
                  </label>
                ) : (
                  <>
                    <label className="block text-sm">
                      <span className="text-[var(--fg-muted)]">Username</span>
                      <input
                        className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                        disabled={busy || !dbAvailable}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[var(--fg-muted)]">Email</span>
                      <input
                        type="email"
                        className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                        disabled={busy || !dbAvailable}
                      />
                    </label>
                  </>
                )}
                <label className="block text-sm">
                  <span className="text-[var(--fg-muted)]">Password</span>
                  <input
                    type="password"
                    className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    minLength={8}
                    disabled={busy || !dbAvailable}
                  />
                </label>
                <button
                  type="submit"
                  className="tool-btn tool-btn-active w-full justify-center"
                  disabled={busy || !dbAvailable}
                >
                  {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
                </button>
              </form>
              <p className="mt-4 text-xs leading-relaxed text-[var(--fg-dim)]">
                After you sign in, any leftover browser favorites from older builds are migrated
                once into the cloud, then cleared from this device.
              </p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="shell py-16 text-center text-[var(--fg-dim)]">Loading account…</div>
      }
    >
      <AccountInner />
    </Suspense>
  );
}
