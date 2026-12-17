import { FormEvent, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  PackageOpen,
  UserPlus,
  UserRoundMinus,
} from "lucide-react";
import { toast } from "sonner";

const campo = "management-control-input";
const botao = "management-control-button";

type Comando = {
  id: number;
  comando: { acao: string; item?: string; nome?: string; id?: string };
  status: string;
  erro?: string | null;
};

export default function Gerenciar({ token }: { token: string }) {
  const [lista, setLista] = useState<Comando[]>([]);
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  const buscar = () =>
    fetch("/api/comando", { headers })
      .then((response) => (response.ok ? response.json() : []))
      .then(setLista)
      .catch(() => {});
  useEffect(() => {
    buscar();
    const timer = setInterval(buscar, 10000);
    return () => clearInterval(timer);
  }, [token]);

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement;
    const acao = submitter?.value;
    if (
      ["retirada", "membro_remove", "ausencia_remove"].includes(acao) &&
      !form.dataset.ok
    ) {
      form.dataset.ok = "1";
      toast("Clique novamente para confirmar a ação.");
      return;
    }
    delete form.dataset.ok;
    const response = await fetch("/api/comando", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), acao }),
    });
    if (!response.ok)
      return void toast.error(
        ((await response.json().catch(() => ({}))) as { error?: string })
          .error ?? "Não foi possível enviar.",
      );
    toast.success("Comando enviado ao Discord.");
    form.reset();
    buscar();
  };

  return (
    <div className="management-controls-grid">
      <form onSubmit={enviar} className="management-control-card">
        <div className="management-control-heading">
          <span className="management-control-icon">
            <UserPlus size={17} />
          </span>
          <div>
            <span className="management-eyebrow">
              <span /> EFETIVO
            </span>
            <h3>Gerenciar membros</h3>
          </div>
        </div>
        <p>
          Adicionar ou retirar membros da tropa. A ação é enviada para o bot e
          refletida no Discord.
        </p>
        <label>
          Nome do membro
          <input name="nome" placeholder="Nome na cidade" className={campo} />
        </label>
        <label>
          RG / ID
          <input
            name="id"
            required
            inputMode="numeric"
            placeholder="Ex: 1042"
            className={campo}
          />
        </label>
        <div className="management-control-actions">
          <button value="membro_add" className={botao}>
            <UserPlus size={14} /> Adicionar
          </button>
          <button value="membro_remove" className={`${botao} is-muted`}>
            <UserRoundMinus size={14} /> Retirar
          </button>
        </div>
      </form>

      <form onSubmit={enviar} className="management-control-card">
        <div className="management-control-heading">
          <span className="management-control-icon amber">
            <Clock3 size={17} />
          </span>
          <div>
            <span className="management-eyebrow">
              <span /> ACOMPANHAMENTO
            </span>
            <h3>Gerenciar ausências</h3>
          </div>
        </div>
        <p>
          Registre o período e o motivo da ausência para a gerência e o Discord
          acompanharem.
        </p>
        <div className="management-control-fields">
          <label>
            Nome
            <input
              name="nome"
              required
              placeholder="Nome na cidade"
              className={campo}
            />
          </label>
          <label>
            RG / ID
            <input
              name="id"
              required
              inputMode="numeric"
              placeholder="Ex: 1042"
              className={campo}
            />
          </label>
        </div>
        <div className="management-control-fields">
          <label>
            Período
            <input
              name="periodo"
              required
              placeholder="Ex: 18 a 22/12"
              className={campo}
            />
          </label>
          <label>
            Motivo
            <input
              name="motivo"
              required
              placeholder="Motivo da ausência"
              className={campo}
            />
          </label>
        </div>
        <div className="management-control-actions">
          <button value="ausencia_add" className={botao}>
            <Clock3 size={14} /> Registrar
          </button>
          <button value="ausencia_remove" className={`${botao} is-muted`}>
            <CheckCircle2 size={14} /> Encerrar
          </button>
        </div>
      </form>

      <form onSubmit={enviar} className="management-control-card">
        <div className="management-control-heading">
          <span className="management-control-icon">
            <PackageOpen size={17} />
          </span>
          <div>
            <span className="management-eyebrow">
              <span /> INVENTÁRIO
            </span>
            <h3>Mexer no cofre</h3>
          </div>
        </div>
        <p>
          Envie entradas e retiradas de itens diretamente para a fila do bot.
        </p>
        <div className="management-control-fields">
          <label>
            Tipo
            <input
              name="tipo"
              required
              placeholder="Arma, munição..."
              className={campo}
            />
          </label>
          <label>
            Item
            <input
              name="item"
              required
              placeholder="Nome do item"
              className={campo}
            />
          </label>
        </div>
        <div className="management-control-fields">
          <label>
            Quantidade
            <input
              name="quantidade"
              required
              type="number"
              min="1"
              placeholder="0"
              className={campo}
            />
          </label>
          <label>
            Motivo
            <input name="motivo" placeholder="Motivo" className={campo} />
          </label>
        </div>
        <div className="management-control-actions">
          <button value="entrada" className={botao}>
            Adicionar
          </button>
          <button value="retirada" className={`${botao} is-muted`}>
            Retirar
          </button>
        </div>
      </form>

      {lista.length > 0 && (
        <div className="management-command-log">
          <div className="management-control-heading">
            <span className="management-control-icon">
              <CheckCircle2 size={17} />
            </span>
            <div>
              <span className="management-eyebrow">
                <span /> FILA DO BOT
              </span>
              <h3>Últimos comandos</h3>
            </div>
          </div>
          <div className="management-command-log-list">
            {lista.map((command) => (
              <div key={command.id}>
                <span>{command.comando.acao.replaceAll("_", " ")}</span>
                <strong>
                  {command.comando.nome ??
                    command.comando.item ??
                    command.comando.id}
                </strong>
                <small className={command.erro ? "is-error" : ""}>
                  {command.erro ?? command.status}
                </small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
