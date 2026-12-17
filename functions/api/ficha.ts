import { json } from "../lib/admin";

export const onRequestPost: PagesFunction<any> = async ({ request, env }) => {
  if (!env.DISCORD_FICHA_WEBHOOK) return json({ error: "webhook não configurado" }, 503);
  const f: any = await request.json().catch(() => ({}));
  const campos = [["Função", f.funcao], ["Personagem", f.nome], ["ID na cidade", f.id], ["Discord", f.discord], ["Por que a TDT", f.motivo]]
    .map(([name, v]) => ({ name, value: String(v ?? "").trim().slice(0, 900) }));
  if (campos.some((c) => !c.value)) return json({ error: "preencha tudo" }, 400);
  const r = await fetch(env.DISCORD_FICHA_WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [{ title: "Nova ficha para a tropa", color: 0xe30a17, fields: campos }] }),
  });
  return r.ok ? json({ ok: true }) : json({ error: "Discord recusou" }, 502);
};
