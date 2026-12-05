"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/AuthProvider";

type Mode = "login" | "register";

export default function AccountPage() {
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
      if (mode === "login") {
        const res = await login(loginId.trim(), password);
        if (!res.ok) setError(res.message || "Login failed.");
        else setMessage("Signed in. Local favorites were synced when possible.");
      } else {
        const res = await register(username.trim(), email.trim(), password);
        if (!res.ok) setError(res.message || "Sign-up failed.");
        else setMessage("Account created. Local favorites were synced when possible.");
      }
    } catch {
      setError("Network error talking to the account API.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell py-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start xl:gap-10">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold md:text-4xl">
            Account
          </h1>
          <p className="mt-2 text-sm text-[var(--fg-muted)] md:text-base">
            Optional. Search, practice tabs, chords, and themes work without signing in.
            Local saves stay in this browser; with MySQL configured, login syncs favorites
            to the cloud.
          </p>

          {!ready ? (
            <p className="mt-8 text-[var(--fg-dim)]">Loading…</p>
          ) : (
            <div
              className={`mt-6 rounded-md border px-4 py-3 text-sm ${
                dbAvailable
                  ? "border-[var(--aqua)]/40 bg-[var(--bg-soft)] text-[var(--fg)]"
                  : "border-[var(--yellow)]/50 bg-[var(--bg-soft)] text-[var(--fg)]"
              }`}
            >
              {dbAvailable
                ? "MySQL is configured — cloud accounts are available."
                : "MySQL is not configured yet. Paste credentials into htdocs/api/config.local.php (see config.example.php) and import migrations/schema-mysql.sql. Until then, everything still works with localStorage."}
            </div>
          )}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/saved/"
              className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-4 transition hover:border-[var(--accent)]"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                My tabs
              </div>
              <p className="mt-1 text-sm text-[var(--fg)]">
                Open saved favorites and recent searches.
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
                Find guitar tabs and practice sheets.
              </p>
            </Link>
          </div>

          {error && <p className="mt-4 text-sm text-[var(--red)]">{error}</p>}
          {message && <p className="mt-4 text-sm text-[var(--aqua)]">{message}</p>}
        </div>

        <div className="min-w-0 lg:sticky lg:top-16">
          {!ready ? null : user ? (
            <section className="h-full rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-5 shadow-[var(--shadow-soft)] sm:p-6">
              <p className="text-sm text-[var(--fg-dim)]">Signed in as</p>
              <p className="mt-1 text-lg font-semibold text-[var(--fg)]">{user.username}</p>
              <p className="text-sm text-[var(--fg-muted)]">{user.email}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/saved/" className="tool-btn">
                  My tabs
                </Link>
                <button
                  type="button"
                  className="tool-btn"
                  onClick={async () => {
                    await logout();
                    setMessage("Signed out.");
                  }}
                >
                  Sign out
                </button>
              </div>
            </section>
          ) : (
            <section className="h-full rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-5 shadow-[var(--shadow-soft)] sm:p-6">
              <div className="mb-4 flex gap-2">
                <button
                  type="button"
                  className={`tool-btn ${mode === "login" ? "tool-btn-active" : ""}`}
                  onClick={() => setMode("login")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={`tool-btn ${mode === "register" ? "tool-btn-active" : ""}`}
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
                      className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      autoComplete="username"
                      required
                      disabled={!dbAvailable || busy}
                    />
                  </label>
                ) : (
                  <>
                    <label className="block text-sm">
                      <span className="text-[var(--fg-muted)]">Username</span>
                      <input
                        className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                        disabled={!dbAvailable || busy}
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="text-[var(--fg-muted)]">Email</span>
                      <input
                        type="email"
                        className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                        disabled={!dbAvailable || busy}
                      />
                    </label>
                  </>
                )}
                <label className="block text-sm">
                  <span className="text-[var(--fg-muted)]">Password</span>
                  <input
                    type="password"
                    className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    minLength={8}
                    disabled={!dbAvailable || busy}
                  />
                </label>
                <button
                  type="submit"
                  className="tool-btn tool-btn-active"
                  disabled={!dbAvailable || busy}
                >
                  {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
