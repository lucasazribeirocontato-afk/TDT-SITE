import { createClient } from "@supabase/supabase-js";

type Env = {
  VITE_SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  TDT_DISCORD_API_SECRET: string;
  PAINEL_ADMIN_EMAILS?: string;
};

type PanelPayload = Record<string, any>;

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

function sameSecret(received: string | null, expected: string | undefined) {
  return Boolean(received && expected && received.length === expected.length && received === expected);
}

function adminEmails(env: Env) {
  return (env.PAINEL_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

async function requireAdmin(request: Request, env: Env) {
  const authorization = request.headers.get("Authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return { error: json({ error: "autenticação necessária" }, 401) };

  const supabase = createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return { error: json({ error: "sessão inválida" }, 401) };

  const allowed = adminEmails(env);
  if (allowed.length > 0 && (!data.user.email || !allowed.includes(data.user.email.toLowerCase()))) {
    return { error: json({ error: "usuário sem permissão" }, 403) };
  }
  return { supabase, user: data.user };
}

async function readState(supabase: ReturnType<typeof createClient>) {
  const { data, error } = await supabase
    .from("tdt_panel_state")
    .select("payload, updated_at")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.VITE_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Supabase do servidor não configurado" }, 503);
  }

  const supabase = createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const botAuthorized = sameSecret(request.headers.get("x-tdt-secret"), env.TDT_DISCORD_API_SECRET);

  if (request.method === "POST") {
    if (!botAuthorized) return json({ error: "segredo inválido" }, 401);
    const text = await request.text();
    if (text.length > 1_000_000) return json({ error: "payload grande demais" }, 413);

    let payload: PanelPayload;
    try {
      payload = JSON.parse(text) as PanelPayload;
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }

    const { error } = await supabase.from("tdt_panel_state").upsert({
      id: 1,
      payload,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.error("[Painel] falha ao salvar:", error.message);
      return json({ error: "falha ao salvar painel" }, 500);
    }
    return json({ ok: true });
  }

  if (request.method === "GET") {
    // O bot usa este caminho para sincronizar a meta sem receber a chave do Supabase.
    if (botAuthorized) {
      try {
        const data = await readState(supabase);
        return json({ meta: data?.payload?.meta ?? null }, 200, { "Cache-Control": "no-store" });
      } catch (error) {
        console.error("[Painel] falha ao ler para o bot:", error);
        return json({ error: "falha ao carregar configuração" }, 500);
      }
    }

    const auth = await requireAdmin(request, env);
    if (auth.error) return auth.error;
    try {
      const data = await readState(auth.supabase);
      if (!data) return json(null, 200, { "Cache-Control": "no-store" });
      return json(data.payload, 200, { "Cache-Control": "no-store" });
    } catch (error) {
      console.error("[Painel] falha ao ler:", error);
      return json({ error: "falha ao carregar painel" }, 500);
    }
  }

  if (request.method !== "PATCH") return json({ error: "método não permitido" }, 405);

  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  let body: { valor?: unknown };
  try {
    body = await request.json() as { valor?: unknown };
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  const valor = Number(body.valor);
  if (!Number.isInteger(valor) || valor < 1 || valor > 10_000_000) {
    return json({ error: "A meta deve ser um número inteiro entre 1 e 10.000.000." }, 422);
  }

  try {
    const current = await readState(auth.supabase);
    const payload: PanelPayload = current?.payload && typeof current.payload === "object" ? current.payload : {};
    const currentMeta = payload.meta && typeof payload.meta === "object" ? payload.meta : {};
    payload.meta = { ...currentMeta, valor };

    const { error } = await auth.supabase.from("tdt_panel_state").upsert({
      id: 1,
      payload,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    return json({ ok: true, meta: payload.meta });
  } catch (error) {
    console.error("[Painel] falha ao atualizar meta:", error);
    return json({ error: "falha ao atualizar meta" }, 500);
  }
};
