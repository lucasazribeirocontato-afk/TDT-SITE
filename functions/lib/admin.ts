import { createClient } from "@supabase/supabase-js";

export const json = (d: unknown, status = 200) =>
  new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export const banco = (env: any) =>
  createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

export async function admin(request: Request, env: any) {
  const token = (request.headers.get("Authorization") ?? "").replace("Bearer ", "");
  const { data } = await banco(env).auth.getUser(token);
  const email = data.user?.email?.toLowerCase();
  const lista = String(env.PAINEL_ADMIN_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim());
  return email && lista.includes(email) ? email : null;
}
