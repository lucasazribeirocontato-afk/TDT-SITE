import { FormEvent, ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";

type Dados = {
  atualizado: string;
  meta: { valor: number; semana: string; total: number; ranking: { nome: string; valor: number }[] } | null;
  membros: { nome: string; id: string }[];
  estoque: { item: string; tipo: string; quantidade: number }[];
  movimentos: { operacao: string; item: string; quantidade: number; nome: string; motivo: string; criado_em: string }[];
  ausencias: { nome: string; periodo: string; motivo: string; status: string }[];
};

const n = (v: number) => v.toLocaleString("pt-BR");

function Bloco({ titulo, linhas }: { titulo: string; linhas: ReactNode[] }) {
  return (
    <section className="rounded-xl border border-red-900 bg-neutral-900 p-4">
      <h2 className="mb-3 text-lg font-bold text-red-500">{titulo}</h2>
      {linhas.length ? (
        <ul className="max-h-80 divide-y divide-neutral-800 overflow-auto text-sm">
          {linhas.map((l, i) => <li className="py-2" key={i}>{l}</li>)}
        </ul>
      ) : <p className="text-sm text-neutral-500">Nada por aqui ainda.</p>}
    </section>
  );
}

function Login({ onSubmit, email, setEmail, password, setPassword, error, loading, configured }: {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  error: string;
  loading: boolean;
  configured: boolean;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 p-4 text-neutral-100">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-red-900 bg-neutral-900 p-7 shadow-2xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-red-500">TDT · Gerência</p>
        <h1 className="mb-2 text-3xl font-bold">Acessar painel</h1>
        <p className="mb-6 text-sm text-neutral-400">Entre com o usuário cadastrado no Supabase Auth.</p>
        {!configured && <p className="mb-4 rounded-lg bg-amber-950 p-3 text-sm text-amber-300">Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no Cloudflare Pages.</p>}
        <label className="mb-3 block text-sm text-neutral-300">E-mail<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-800 p-3 text-white outline-none focus:border-red-600" placeholder="admin@empresa.com" /></label>
        <label className="mb-4 block text-sm text-neutral-300">Senha<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-800 p-3 text-white outline-none focus:border-red-600" placeholder="Sua senha" /></label>
        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
        <button disabled={!configured || loading} className="w-full rounded-lg bg-red-700 px-5 py-3 font-bold transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}

export default function Painel() {
  const { user, session, loading: authLoading, error: authError, isConfigured, signIn, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dados, setDados] = useState<Dados | null>(null);
  const [metaValor, setMetaValor] = useState("");
  const [aviso, setAviso] = useState("");
  const [loadingData, setLoadingData] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const entrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginLoading(true);
    try {
      await signIn(email, password);
    } catch {
      // The hook exposes the readable error below the form.
    } finally {
      setLoginLoading(false);
    }
  };

  useEffect(() => {
    if (!session?.access_token) return;
    let ativo = true;
    const buscar = async () => {
      setLoadingData(true);
      try {
        const response = await fetch("/api/painel", { headers: { Authorization: `Bearer ${session.access_token}` } });
        if (!response.ok) {
          if (response.status === 403) throw new Error("Seu usuário não está autorizado para o painel.");
          throw new Error("Não consegui carregar os dados.");
        }
        const data = await response.json() as Dados | null;
        if (!ativo) return;
        setDados(data);
        setMetaValor(data?.meta?.valor ? String(data.meta.valor) : "");
        setAviso(data ? "" : "Aguardando o primeiro envio do bot.");
      } catch (error) {
        if (ativo) setAviso(error instanceof Error ? error.message : "Não consegui carregar os dados.");
      } finally {
        if (ativo) setLoadingData(false);
      }
    };
    buscar();
    const timer = setInterval(buscar, 60000);
    return () => { ativo = false; clearInterval(timer); };
  }, [session?.access_token]);

  const salvarMeta = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session?.access_token) return;
    const valor = Number(metaValor);
    if (!Number.isInteger(valor) || valor < 1 || valor > 10_000_000) {
      setAviso("Informe uma meta inteira entre 1 e 10.000.000.");
      return;
    }
    setSavingMeta(true);
    try {
      const response = await fetch("/api/painel", {
        method: "PATCH",
        headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ valor }),
      });
      const result = await response.json() as { error?: string; meta?: { valor: number } };
      if (!response.ok) throw new Error(result.error ?? "Não consegui atualizar a meta.");
      setDados((atual) => atual && atual.meta ? { ...atual, meta: { ...atual.meta, valor: result.meta?.valor ?? valor } } : atual);
      setAviso("Meta atualizada. O bot aplicará o novo valor na próxima sincronização.");
    } catch (error) {
      setAviso(error instanceof Error ? error.message : "Não consegui atualizar a meta.");
    } finally {
      setSavingMeta(false);
    }
  };

  if (authLoading) return <main className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-400">Carregando…</main>;
  if (!user) return <Login onSubmit={entrar} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={authError?.message ?? ""} loading={loginLoading} configured={isConfigured} />;
  const meta = dados?.meta;

  return (
    <main className="min-h-screen bg-neutral-950 p-4 text-neutral-100">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl font-bold">TDT • <span className="text-red-500">Gerência</span></h1><p className="text-xs text-neutral-500">{user.email}</p></div>
          <div className="flex items-center gap-4"><a className="text-sm underline" href="/recrutamento">Recrutamento</a><button onClick={() => logout()} className="text-sm text-red-400 hover:text-red-300">Sair</button></div>
        </header>
        {aviso && <p className="mb-4 text-sm text-amber-400">{loadingData ? "Carregando…" : aviso}</p>}
        {dados && (
          <>
            <p className="mb-4 text-xs text-neutral-500">Atualizado em {new Date(dados.atualizado).toLocaleString("pt-BR")}</p>
            <section className="mb-4 rounded-xl border border-red-900 bg-neutral-900 p-4">
              <h2 className="mb-1 text-lg font-bold text-red-500">Configuração das metas</h2>
              <p className="mb-3 text-sm text-neutral-400">Altere o valor semanal usado pelo bot para aprovações, ranking, fechamento e advertências.</p>
              <form onSubmit={salvarMeta} className="flex flex-wrap items-end gap-3">
                <label className="block text-sm text-neutral-300">Meta semanal
                  <input type="number" min="1" max="10000000" step="1" required value={metaValor} onChange={(e) => setMetaValor(e.target.value)} className="mt-1 w-48 rounded-lg border border-neutral-700 bg-neutral-800 p-3 text-white outline-none focus:border-red-600" />
                </label>
                <button disabled={savingMeta} className="rounded-lg bg-red-700 px-5 py-3 font-bold transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50">{savingMeta ? "Salvando…" : "Salvar meta"}</button>
              </form>
            </section>
            <div className="grid gap-4 md:grid-cols-2">
              {meta && <Bloco titulo={`Metas: $${n(meta.total)} na semana`} linhas={meta.ranking.map(x => `${x.nome}: $${n(x.valor)} de $${n(meta.valor)}${x.valor >= meta.valor ? " ✅" : ""}`)} />}
              <Bloco titulo="Cofre" linhas={dados.estoque.map(x => `${x.item} (${x.tipo}): ${n(x.quantidade)}`)} />
              <Bloco titulo="Movimentações" linhas={dados.movimentos.map(x => `${x.operacao === "entrada" ? "➕" : "➖"} ${n(x.quantidade)} ${x.item}, por ${x.nome}. ${x.motivo}`)} />
              <Bloco titulo="Ausências" linhas={dados.ausencias.map(x => `${x.nome}: ${x.periodo} (${x.status}). ${x.motivo}`)} />
              <Bloco titulo={`Membros ativos: ${dados.membros.length}`} linhas={dados.membros.map(x => `${x.nome} | ${x.id}`)} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
