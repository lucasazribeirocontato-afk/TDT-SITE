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

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.VITE_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "Supabase do servidor não configurado" }, 503);
  }

  const supabase = createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (request.method === "POST") {
    if (!sameSecret(request.headers.get("x-tdt-secret"), env.TDT_DISCORD_API_SECRET)) {
      return json({ error: "segredo inválido" }, 401);
    }
    const text = await request.text();
    if (text.length > 1_000_000) return json({ error: "payload grande demais" }, 413);

    let payload: PanelPayload;
    try {
      payload = JSON.parse(text) as PanelPayload;
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }

    const feitos = Array.isArray(payload.feitos) ? (payload.feitos as any[]) : [];
    delete payload.feitos;
    for (const f of feitos) await supabase.from("tdt_comandos").update({ status: f.erro ? "falhou" : "feito", erro: f.erro ?? null }).eq("id", f.id);

    const { error } = await supabase.from("tdt_panel_state").upsert({
      id: 1,
      payload,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.error("[Painel] falha ao salvar:", error.message);
      return json({ error: "falha ao salvar painel" }, 500);
    }
    // marca como enviado antes de entregar, para nunca aplicar duas vezes
    const { data: comandos } = await supabase.from("tdt_comandos").update({ status: "enviado" }).eq("status", "pendente").select("id, comando");
    return json({ ok: true, comandos: (comandos ?? []).sort((a, b) => a.id - b.id) });
  }

  if (request.method === "GET") {
    if (sameSecret(request.headers.get("x-tdt-secret"), env.TDT_DISCORD_API_SECRET)) {
      const { data, error } = await supabase.from("tdt_panel_state").select("payload").eq("id", 1).maybeSingle();
      if (error) return json({ error: "falha ao carregar configuração" }, 500);
      return json({ meta: data?.payload?.meta ?? null }, 200, { "Cache-Control": "no-store" });
    }
    const auth = await requireAdmin(request, env);
    if (auth.error) return auth.error;
    const { data, error } = await auth.supabase.from("tdt_panel_state").select("payload, updated_at").eq("id", 1).maybeSingle();
    if (error) return json({ error: "falha ao carregar painel" }, 500);
    if (!data) return json(null, 200, { "Cache-Control": "no-store" });
    return json(data.payload, 200, { "Cache-Control": "no-store" });
  }

  if (request.method !== "PATCH") return json({ error: "método não permitido" }, 405);
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;
  let body: { valor?: unknown };
  try { body = await request.json() as { valor?: unknown }; } catch { return json({ error: "JSON inválido" }, 400); }
  const valor = Number(body.valor);
  if (!Number.isInteger(valor) || valor < 1 || valor > 10000000) return json({ error: "A meta deve ser um número inteiro entre 1 e 10.000.000." }, 422);
  const { data: current, error: readError } = await auth.supabase.from("tdt_panel_state").select("payload").eq("id", 1).maybeSingle();
  if (readError) return json({ error: "falha ao carregar painel" }, 500);
  const payload: PanelPayload = current?.payload && typeof current.payload === "object" ? current.payload : {};
  payload.meta = { ...(payload.meta && typeof payload.meta === "object" ? payload.meta : {}), valor };
  const { error: updateError } = await auth.supabase.from("tdt_panel_state").upsert({ id: 1, payload, updated_at: new Date().toISOString() });
  if (updateError) return json({ error: "falha ao atualizar meta" }, 500);
  return json({ ok: true, meta: payload.meta });
};
