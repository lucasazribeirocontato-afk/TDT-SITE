import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageOpen,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import Gerenciar from "@/components/Gerenciar";
import { useAuth } from "@/_core/hooks/useAuth";

type Dados = {
  atualizado: string;
  meta: {
    valor: number;
    semana: string;
    total: number;
    ranking: { nome: string; valor: number }[];
  };
  membros: { nome: string; id: string }[];
  estoque: { item: string; tipo: string; quantidade: number }[];
  movimentos: {
    operacao: string;
    item: string;
    quantidade: number;
    nome: string;
    motivo: string;
    criado_em: string;
  }[];
  ausencias: {
    nome: string;
    periodo: string;
    motivo: string;
    status: string;
  }[];
};

const n = (value: number) => value.toLocaleString("pt-BR");
const WEEKLY_TARGET_PER_MEMBER = 50_000;

function Login({
  onSubmit,
  email,
  setEmail,
  password,
  setPassword,
  error,
  loading,
  configured,
}: {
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
    <main className="management-shell management-login">
      <form onSubmit={onSubmit} className="management-login-card">
        <div className="management-login-mark">
          <img src="/tdt-logo.png" alt="Tropa da Turquia" />
        </div>
        <span className="management-eyebrow red">
          <span /> ÁREA RESTRITA
        </span>
        <h1>
          Acessar
          <br />
          <em>gerência.</em>
        </h1>
        <p>Entre com o usuário autorizado para acompanhar a operação da TDT.</p>
        {!configured && (
          <div className="management-alert">
            Configure as chaves do Supabase no Cloudflare Pages para ativar o
            acesso.
          </div>
        )}
        <label>
          E-mail
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@empresa.com"
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Sua senha"
          />
        </label>
        {error && <p className="management-error">{error}</p>}
        <button
          disabled={!configured || loading}
          className="management-login-button"
        >
          {loading ? "Validando…" : "Entrar na gerência"}
          <ArrowUpRight size={17} />
        </button>
      </form>
    </main>
  );
}

function Metric({
  icon,
  label,
  value,
  note,
  accent = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  accent?: string;
}) {
  return (
    <article className={`management-metric ${accent}`}>
      <span className="management-metric-icon">{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function DataPanel({
  id,
  title,
  eyebrow,
  children,
  action,
}: {
  id: string;
  title: string;
  eyebrow: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section id={id} className="management-data-panel">
      <div className="management-panel-heading">
        <div>
          <span className="management-eyebrow">
            <span /> {eyebrow}
          </span>
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function Painel() {
  const {
    user,
    session,
    loading: authLoading,
    error: authError,
    isConfigured,
    signIn,
    logout,
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dados, setDados] = useState<Dados | null>(null);
  const [aviso, setAviso] = useState("");
  const [loadingData, setLoadingData] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [metaValor, setMetaValor] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [active, setActive] = useState("visao-geral");

  const buscarDados = async () => {
    if (!session?.access_token) return;
    setLoadingData(true);
    try {
      const response = await fetch("/api/painel", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!response.ok) {
        if (response.status === 403)
          throw new Error("Seu usuário não está autorizado para a gerência.");
        throw new Error("Não consegui carregar os dados da operação.");
      }
      const data = (await response.json()) as Dados | null;
      setDados(data);
      setMetaValor(data?.meta?.valor ? String(data.meta.valor) : "");
      setAviso(data ? "" : "Aguardando o primeiro envio do bot.");
    } catch (error) {
      setAviso(
        error instanceof Error
          ? error.message
          : "Não consegui carregar os dados.",
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (!session?.access_token) return;
    buscarDados();
    const timer = setInterval(buscarDados, 60000);
    return () => clearInterval(timer);
  }, [session?.access_token]);

  const entrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginLoading(true);
    try {
      await signIn(email, password);
    } finally {
      setLoginLoading(false);
    }
  };

  const salvarMeta = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session?.access_token) return;
    const valor = Number(metaValor);
    if (!Number.isInteger(valor) || valor < 1 || valor > 10000000) {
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

  const goTo = (id: string) => {
    setActive(id);
    setMobileMenu(false);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const stats = useMemo(() => {
    const target = (dados?.membros.length ?? 0) * (dados?.meta?.valor ?? WEEKLY_TARGET_PER_MEMBER);
    const current = dados?.meta.total ?? 0;
    return {
      target,
      current,
      progress: target
        ? Math.min(100, Math.round((current / target) * 100))
        : 0,
    };
  }, [dados]);

  if (authLoading)
    return (
      <main className="management-shell management-loading">
        Carregando gerência…
      </main>
    );
  if (!user)
    return (
      <Login
        onSubmit={entrar}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={authError?.message ?? ""}
        loading={loginLoading}
        configured={isConfigured}
      />
    );

  const nav = [
    {
      id: "visao-geral",
      label: "Visão geral",
      icon: <LayoutDashboard size={17} />,
    },
    {
      id: "operacao",
      label: "Operação",
      icon: <Target size={17} />,
      count: dados?.movimentos.length,
    },
    {
      id: "membros",
      label: "Membros",
      icon: <Users size={17} />,
      count: dados?.membros.length,
    },
    { id: "cofre", label: "Cofre", icon: <PackageOpen size={17} /> },
    {
      id: "ausencias",
      label: "Ausências",
      icon: <Clock3 size={17} />,
      count: dados?.ausencias.length,
    },
  ];

  return (
    <div className="management-shell">
      <aside className={`management-sidebar ${mobileMenu ? "is-open" : ""}`}>
        <div className="management-brand">
          <span className="tdt-symbol">
            <img src="/tdt-mark.png" alt="" />
            TDT
            <span />
          </span>
          <span>
            <strong>TROPA DA TURQUIA</strong>
            <small>GERÊNCIA CENTRAL</small>
          </span>
        </div>
        <div className="server-card">
          <i className="server-dot" />
          <span>
            <strong>Servidor TDT</strong>
            <small>Operação online</small>
          </span>
          <Shield size={15} />
        </div>
        <div className="management-nav-label">COMANDO</div>
        <nav className="management-nav">
          {nav.map((item) => (
            <button
              key={item.id}
              className={active === item.id ? "active" : ""}
              onClick={() => goTo(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <b className={item.count ? "" : "soft"}>{item.count ?? 0}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="management-nav-label separated">ACESSOS</div>
        <nav className="management-nav">
          <button onClick={() => goTo("recrutamento")}>
            <Sparkles size={17} />
            <span>Recrutamento</span>
            <b className="soft">GER</b>
          </button>
          <a className="management-sidebar-link" href="/recrutamento">
            <ArrowUpRight size={16} />
            <span>Área pública</span>
          </a>
        </nav>
        <div className="management-sidebar-foot">
          <div className="bot-mini-card">
            <i className="pulse-dot" />
            <span>
              <strong>Bot TDT conectado</strong>
              <small>Sincronização ativa</small>
            </span>
            <CheckCircle2 size={15} />
          </div>
          <div className="management-user">
            <span>{(user.email ?? "GE").slice(0, 2).toUpperCase()}</span>
            <strong>{user.email}</strong>
            <small>Administrador</small>
            <button onClick={() => logout()} aria-label="Sair">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <main className="management-main">
        <header className="management-header">
          <button
            className="management-mobile-button"
            onClick={() => setMobileMenu((open) => !open)}
            aria-label="Abrir menu"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div>
            <span className="management-eyebrow red">
              <span /> CENTRAL DE COMANDO
            </span>
            <h1>
              Bom corre, <span>gerência.</span>
            </h1>
            <p>Visão rápida da operação e das decisões que movem a tropa.</p>
          </div>
          <div className="management-actions">
            <button
              className="notification-button"
              onClick={buscarDados}
              aria-label="Atualizar dados"
            >
              <RefreshCw
                size={16}
                className={loadingData ? "is-spinning" : ""}
              />
            </button>
            <span className="management-avatar">
              {(user.email ?? "GE").slice(0, 2).toUpperCase()}
            </span>
          </div>
        </header>
        {aviso && (
          <div className="management-alert global">
            {loadingData ? "Atualizando dados…" : aviso}
          </div>
        )}
        <section id="visao-geral" className="management-command-hero">
          <div>
            <span className="management-eyebrow red">
              <span /> STATUS DA OPERAÇÃO
            </span>
            <h2>
              Controle a casa.
              <br />
              <em>Faça a tropa avançar.</em>
            </h2>
            <p>
              Metas, estoque e membros em um só lugar para a gerência tomar
              decisões rápidas.
            </p>
            <div className="management-hero-actions">
              <button
                className="management-red-button"
                onClick={() => goTo("operacao")}
              >
                Ver operação <ChevronRight size={16} />
              </button>
              <button className="management-ghost-button" onClick={buscarDados}>
                <RefreshCw size={15} /> Sincronizar
              </button>
            </div>
          </div>
          <div className="management-radar">
            <span className="radar-ring outer" />
            <span className="radar-ring middle" />
            <span className="radar-ring inner" />
            <span className="radar-line" />
            <strong>
              {stats.progress}
              <small>%</small>
            </strong>
            <span>meta semanal</span>
            <i className="radar-point one" />
            <i className="radar-point two" />
            <i className="radar-point three" />
          </div>
        </section>

        <section className="management-metrics" aria-label="Indicadores">
          <Metric
            icon={<CircleDollarSign size={17} />}
            label="META DA SEMANA"
            value={`$${n(stats.current)}`}
            note={`$${n(dados?.meta?.valor ?? WEEKLY_TARGET_PER_MEMBER)} por membro · alvo $${n(stats.target)}`}
            accent="red"
          />
          <Metric
            icon={<Users size={17} />}
            label="MEMBROS ATIVOS"
            value={String(dados?.membros.length ?? 0).padStart(2, "0")}
            note="na tropa hoje"
          />
          <Metric
            icon={<Boxes size={17} />}
            label="ITENS NO COFRE"
            value={String(dados?.estoque.length ?? 0).padStart(2, "0")}
            note="categorias registradas"
          />
          <Metric
            icon={<Clock3 size={17} />}
            label="AUSÊNCIAS"
            value={String(dados?.ausencias.length ?? 0).padStart(2, "0")}
            note="pedidos em acompanhamento"
          />
        </section>

        <section id="operacao" className="management-operation">
          <div className="management-section-heading">
            <div>
              <span className="management-eyebrow">
                <span /> CENTRO OPERACIONAL
              </span>
              <h2>Ações da gerência</h2>
            </div>
            <span className="management-last-sync">
              {dados
                ? `Atualizado ${new Date(dados.atualizado).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
                : "Sem sincronização"}
            </span>
          </div>
          {session?.access_token && <Gerenciar token={session.access_token} />}
          <form id="configuracao-metas" onSubmit={salvarMeta} className="management-command-card" style={{ marginTop: 20 }}>
            <div>
              <span className="management-eyebrow"><span /> CONFIGURAÇÃO</span>
              <h3>Meta semanal</h3>
              <p>Altere o valor usado pelo bot em aprovações, ranking, fechamento e advertências.</p>
            </div>
            <label>
              Valor da meta
              <input type="number" min="1" max="10000000" step="1" required value={metaValor} onChange={(event) => setMetaValor(event.target.value)} />
            </label>
            <button type="submit" className="management-red-button" disabled={savingMeta}>{savingMeta ? "Salvando…" : "Salvar meta"}</button>
          </form>
        </section>

        <div className="management-data-grid">
          <DataPanel
            id="membros"
            eyebrow="EFETIVO"
            title="Membros ativos"
            action={
              <span className="management-panel-count">
                {dados?.membros.length ?? 0} cadastrados
              </span>
            }
          >
            <div className="management-list">
              {dados?.membros.slice(0, 8).map((member) => (
                <div className="management-list-row" key={member.id}>
                  <span className="list-avatar">
                    {member.nome.slice(0, 2).toUpperCase()}
                  </span>
                  <span>
                    <strong>{member.nome}</strong>
                    <small>RG {member.id}</small>
                  </span>
                  <CheckCircle2 size={15} />
                </div>
              )) ?? (
                <p className="management-empty">Aguardando dados do bot.</p>
              )}
            </div>
          </DataPanel>
          <DataPanel
            id="cofre"
            eyebrow="INVENTÁRIO"
            title="Cofre da tropa"
            action={
              <span className="management-panel-count">
                {dados?.estoque.length ?? 0} itens
              </span>
            }
          >
            <div className="management-list">
              {dados?.estoque.slice(0, 8).map((item) => (
                <div
                  className="management-list-row"
                  key={`${item.item}-${item.tipo}`}
                >
                  <span className="list-icon">
                    <PackageOpen size={16} />
                  </span>
                  <span>
                    <strong>{item.item}</strong>
                    <small>{item.tipo}</small>
                  </span>
                  <b>{n(item.quantidade)}</b>
                </div>
              )) ?? (
                <p className="management-empty">Aguardando dados do bot.</p>
              )}
            </div>
          </DataPanel>
          <DataPanel
            id="ausencias"
            eyebrow="ACOMPANHAMENTO"
            title="Ausências recentes"
            action={
              <span className="management-panel-count">
                {dados?.ausencias.length ?? 0} registros
              </span>
            }
          >
            <div className="management-list">
              {dados?.ausencias.slice(0, 6).map((absence) => (
                <div
                  className="management-list-row"
                  key={`${absence.nome}-${absence.periodo}`}
                >
                  <span className="list-icon amber">
                    <Clock3 size={16} />
                  </span>
                  <span>
                    <strong>{absence.nome}</strong>
                    <small>
                      {absence.periodo} · {absence.status}
                    </small>
                  </span>
                  <ChevronRight size={15} />
                </div>
              )) ?? (
                <p className="management-empty">Nenhuma ausência registrada.</p>
              )}
            </div>
          </DataPanel>
          <DataPanel
            id="recrutamento"
            eyebrow="ACESSO DA GERÊNCIA"
            title="Recrutamento"
            action={
              <a className="management-panel-link" href="/recrutamento">
                Ver área pública <ArrowUpRight size={14} />
              </a>
            }
          >
            <div className="recruitment-management-card">
              <Sparkles size={20} />
              <strong>Entrada por Aviãozinho</strong>
              <p>
                Todos começam pela base. A liderança acompanha presença, postura
                e destaque para decidir a progressão.
              </p>
            </div>
          </DataPanel>
        </div>
        <footer className="management-footer">
          <span>
            TDT GERÊNCIA CENTRAL <b>•</b> SISTEMA OPERACIONAL
          </span>
          <span>
            Última atualização <i className="sync-dot" />
          </span>
        </footer>
      </main>
    </div>
  );
}
