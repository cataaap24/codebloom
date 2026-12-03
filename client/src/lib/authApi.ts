type Credentials = { email: string; password: string; name?: string };

async function post(path: string, body: Credentials) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (res.ok) return;
  const data = (await res.json().catch(() => null)) as { error?: string } | null;
  throw new Error(data?.error ?? "Algo falló. Vuelve a intentarlo.");
}

export const login = (body: Credentials) => post("/api/auth/login", body);
export const register = (body: Credentials) => post("/api/auth/register", body);
