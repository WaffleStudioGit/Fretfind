export type AuthUser = {
  id: number;
  username: string;
  email: string;
  createdAt?: string;
};

export type AuthStatus = {
  ok: boolean;
  db: boolean;
  user: AuthUser | null;
  message?: string;
};

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T;
  return data;
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  try {
    const res = await fetch("/api/auth.php?action=me", {
      credentials: "include",
      headers: { accept: "application/json" },
    });
    const data = await parseJson<AuthStatus & { error?: string }>(res);
    if (!res.ok && data.error === "db_unavailable") {
      return { ok: true, db: false, user: null, message: data.message };
    }
    return {
      ok: Boolean(data.ok),
      db: Boolean(data.db),
      user: data.user ?? null,
      message: data.message,
    };
  } catch {
    return { ok: true, db: false, user: null, message: "Auth API unreachable." };
  }
}

export async function registerAccount(input: {
  username: string;
  email: string;
  password: string;
}): Promise<{ ok: boolean; user?: AuthUser | null; message?: string; error?: string }> {
  const res = await fetch("/api/auth.php?action=register", {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function loginAccount(input: {
  login: string;
  password: string;
}): Promise<{ ok: boolean; user?: AuthUser | null; message?: string; error?: string }> {
  const res = await fetch("/api/auth.php?action=login", {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function logoutAccount(): Promise<void> {
  await fetch("/api/auth.php?action=logout", {
    method: "POST",
    credentials: "include",
    headers: { accept: "application/json" },
    body: "{}",
  }).catch(() => undefined);
}
