import { admin, banco, json } from "../lib/admin";

export const onRequest: PagesFunction<any> = async ({ request, env }) => {
  const email = await admin(request, env);
  if (!email) return json({ error: "sem permissão" }, 403);
  const tabela = banco(env).from("tdt_comandos");
  if (request.method === "GET") {
    const { data, error } = await tabela
      .select("id, comando, status, erro")
      .order("id", { ascending: false })
      .limit(8);
    return error ? json({ error: error.message }, 500) : json(data);
  }
  if (request.method !== "POST")
    return json({ error: "método não permitido" }, 405);
  const c: any = await request.json().catch(() => ({}));
  const texto = (v: unknown) =>
    String(v ?? "")
      .trim()
      .slice(0, 100);
  const cofre = ["entrada", "retirada"].includes(c.acao);
  const ausencia = ["ausencia_add", "ausencia_remove"].includes(c.acao);
  const q = Number(c.quantidade);
  const comando = cofre
    ? {
        acao: c.acao,
        tipo: texto(c.tipo),
        item: texto(c.item),
        quantidade: q,
        motivo: texto(c.motivo),
        por: email,
      }
    : ausencia
      ? {
          acao: c.acao,
          nome: texto(c.nome),
          id: texto(c.id).replace(/\D/g, ""),
          periodo: texto(c.periodo),
          motivo: texto(c.motivo),
          por: email,
        }
      : {
          acao: c.acao,
          nome: texto(c.nome),
          id: texto(c.id).replace(/\D/g, ""),
          por: email,
        };
  const valido = cofre
    ? comando.tipo && comando.item && Number.isInteger(q) && q > 0 && q <= 1e9
    : ausencia
      ? (c.acao === "ausencia_add" &&
          comando.nome &&
          comando.id &&
          comando.periodo &&
          comando.motivo) ||
        (c.acao === "ausencia_remove" && comando.id)
      : (c.acao === "membro_add" && comando.nome && comando.id) ||
        (c.acao === "membro_remove" && comando.id);
  if (!valido) return json({ error: "preencha os campos" }, 400);
  const { error } = await tabela.insert({ comando });
  return error ? json({ error: error.message }, 500) : json({ ok: true });
};
