import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

const campo = "rounded border border-neutral-700 bg-neutral-800 p-2 text-sm text-white";
const botao = "rounded bg-red-700 px-4 py-2 text-sm font-bold hover:bg-red-600";

export default function Gerenciar({ token }: { token: string }) {
  const [lista, setLista] = useState<any[]>([]);
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const buscar = () => fetch("/api/comando", { headers }).then((r) => (r.ok ? r.json() : [])).then(setLista).catch(() => {});
  useEffect(() => { buscar(); const t = setInterval(buscar, 10000); return () => clearInterval(t); }, [token]);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const acao = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value;
    if ((acao === "retirada" || acao === "membro_remove") && !form.dataset.ok) {
      form.dataset.ok = "1";
      toast("Clique de novo para confirmar a retirada.");
      return;
    }
    delete form.dataset.ok;
    const r = await fetch("/api/comando", { method: "POST", headers, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), acao }) });
    if (!r.ok) return void toast.error(((await r.json().catch(() => ({}))) as any).error ?? "Não foi possível enviar.");
    toast.success("Pedido enviado ao bot.");
    form.reset();
    buscar();
  };

  return (
    <div className="mb-4 grid gap-4 md:grid-cols-2">
      <form onSubmit={enviar} className="tdt-card grid gap-2 p-4">
        <h2 className="tdt-title text-xl text-red-500">Mexer no cofre</h2>
        <input name="tipo" required placeholder="Tipo (arma, munição...)" className={campo} />
        <input name="item" required placeholder="Item" className={campo} />
        <input name="quantidade" required type="number" min="1" placeholder="Quantidade" className={campo} />
        <input name="motivo" placeholder="Motivo" className={campo} />
        <div className="flex gap-2"><button value="entrada" className={botao}>Adicionar</button><button value="retirada" className={botao}>Retirar</button></div>
      </form>
      <form onSubmit={enviar} className="tdt-card grid content-start gap-2 p-4">
        <h2 className="tdt-title text-xl text-red-500">Membros</h2>
        <input name="nome" placeholder="Nome (só para adicionar)" className={campo} />
        <input name="id" required inputMode="numeric" placeholder="ID na cidade" className={campo} />
        <div className="flex gap-2"><button value="membro_add" className={botao}>Adicionar</button><button value="membro_remove" className={botao}>Remover</button></div>
      </form>
      {lista.length > 0 && (
        <ul className="tdt-card p-4 text-sm md:col-span-2">
          {lista.map((c) => <li key={c.id}>{c.comando.acao.replace("_", " ")}: {c.comando.item ?? c.comando.nome ?? c.comando.id} ({c.erro || c.status})</li>)}
        </ul>
      )}
    </div>
  );
}
