import { toast } from "sonner";
import {
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Clock3,
  Crosshair,
  FileText,
  Flag,
  Instagram,
  MapPin,
  Menu,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type Job = {
  id: number;
  title: string;
  area: string;
  location: string;
  mode: string;
  type: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
};

const jobs: Job[] = [
  {
    id: 1,
    title: "Soldado",
    area: "Linha de frente",
    location: "Cidade TDT",
    mode: "Noite",
    type: "Membro",
    description:
      "É a presença da tropa na rua. Disciplina, visão e disposição para fechar em cada ação.",
    responsibilities: [
      "Defender a área",
      "Participar das ações marcadas",
      "Seguir a voz da liderança",
    ],
    requirements: [
      "Respeitar as regras da cidade",
      "Ter microfone",
      "Não abandonar irmão",
    ],
    benefits: ["Colete da tropa", "Apoio dos irmãos", "Parte no cofre"],
  },
  {
    id: 2,
    title: "Piloto de fuga",
    area: "Volante",
    location: "Cidade TDT",
    mode: "Noite",
    type: "Membro",
    description:
      "Tira a tropa do sufoco sem deixar ninguém para trás. Controle, mapa e sangue frio.",
    responsibilities: [
      "Conduzir nas ações",
      "Cuidar dos veículos",
      "Conhecer as rotas",
    ],
    requirements: [
      "Mandar bem no volante",
      "Ter calma sob pressão",
      "Conhecer o mapa",
    ],
    benefits: ["Colete da tropa", "Apoio dos irmãos", "Parte no cofre"],
  },
  {
    id: 3,
    title: "Farmador",
    area: "Corre",
    location: "Cidade TDT",
    mode: "Qualquer horário",
    type: "Membro",
    description:
      "Mantém o cofre cheio e a operação em movimento com constância e responsabilidade.",
    responsibilities: [
      "Bater a meta semanal",
      "Registrar entradas no Discord",
      "Abastecer o estoque",
    ],
    requirements: ["Constância", "Organização", "Honestidade com o cofre"],
    benefits: ["Colete da tropa", "Apoio dos irmãos", "Parte no cofre"],
  },
  {
    id: 4,
    title: "Recrutador",
    area: "Recrutamento",
    location: "Cidade TDT",
    mode: "Dia",
    type: "Membro",
    description:
      "Encontra quem tem o perfil da casa e acompanha cada novo membro no primeiro corre.",
    responsibilities: [
      "Entrevistar novatos",
      "Explicar as regras",
      "Acompanhar o período de teste",
    ],
    requirements: ["Boa conversa", "Paciência", "Conhecer o RP"],
    benefits: ["Colete da tropa", "Apoio dos irmãos", "Parte no cofre"],
  },
];

const areas = [
  "Todas as áreas",
  ...Array.from(new Set(jobs.map((job) => job.area))),
];
const modes = [
  "Todos os horários",
  ...Array.from(new Set(jobs.map((job) => job.mode))),
];
const ENTRY_ROLE = "Aviãozinho";

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`tdt-brand-mark ${compact ? "is-compact" : ""}`}
      aria-label="TDT"
    >
      <img src="/tdt-mark.png" alt="" />
      <span>TDT</span>
    </span>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("Todas as áreas");
  const [mode, setMode] = useState("Todos os horários");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplication, setShowApplication] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();
    return jobs.filter((job) => {
      const matchesQuery =
        !normalizedQuery ||
        `${job.title} ${job.area} ${job.description}`
          .toLowerCase()
          .includes(normalizedQuery);
      return (
        matchesQuery &&
        (area === "Todas as áreas" || job.area === area) &&
        (mode === "Todos os horários" || job.mode === mode)
      );
    });
  }, [area, mode, query]);

  const openJob = (job: Job) => {
    setSelectedJob(job);
    setShowApplication(false);
    setSubmitted(false);
  };

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const dados = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/ficha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dados, funcao: ENTRY_ROLE }),
    }).catch(() => null);
    if (response?.ok) setSubmitted(true);
    else
      toast.error(
        "Não consegui enviar. Tente de novo ou chame um líder no Discord.",
      );
  };

  return (
    <div className="recruitment-shell">
      <header className="recruitment-header">
        <a
          className="recruitment-brand"
          href="/recrutamento"
          aria-label="TDT Recrutamento"
        >
          <BrandMark />
          <span className="recruitment-brand-copy">
            <strong>TROPA DA TURQUIA</strong>
            <small>RECRUTAMENTO OFICIAL</small>
          </span>
        </a>
        <button
          className="recruitment-menu-button"
          onClick={() => setMobileMenu((open) => !open)}
          aria-label="Abrir menu"
        >
          <Menu size={20} />
        </button>
        <nav className={`recruitment-nav ${mobileMenu ? "is-open" : ""}`}>
          <a href="#funcoes" onClick={() => setMobileMenu(false)}>
            Funções <b>{jobs.length.toString().padStart(2, "0")}</b>
          </a>
          <a href="#processo" onClick={() => setMobileMenu(false)}>
            Processo
          </a>
          <a href="#sobre" onClick={() => setMobileMenu(false)}>
            A TDT
          </a>
          <a className="recruitment-nav-cta" href="/">
            Painel da tropa <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="recruitment-hero">
          <div className="hero-grid-lines" />
          <div className="recruitment-hero-copy">
            <div className="red-kicker">
              <span /> TDT / RECRUTAMENTO 001
            </div>
            <h1>
              Seu nome.
              <br />
              <em>Sua tropa.</em>
              <br />
              Seu próximo corre.
            </h1>
            <p>
              Não procuramos qualquer um. Procuramos quem tem postura, lealdade
              e vontade de construir junto.
            </p>
            <div className="hero-actions">
              <a className="red-button" href="#funcoes">
                Ver funções abertas <ChevronRight size={17} />
              </a>
              <span className="hero-status">
                <i /> Recrutamento aberto
              </span>
            </div>
          </div>
          <div className="hero-command-card">
            <div className="command-card-top">
              <span>OPERAÇÃO TDT</span>
              <Crosshair size={18} />
            </div>
            <div className="command-emblem">
              <img src="/tdt-logo.png" alt="Escudo da Tropa da Turquia" />
            </div>
            <div className="command-card-bottom">
              <strong>04</strong>
              <span>
                funções abertas
                <br />
                <b>na cidade</b>
              </span>
            </div>
            <div className="command-coordinates">
              23°32&apos;S&nbsp;&nbsp; 46°38&apos;W
            </div>
          </div>
        </section>

        <section className="recruitment-marquee">
          <span>
            <Shield size={16} /> LEALDADE
          </span>
          <i />{" "}
          <span>
            <Flag size={16} /> RESPEITO
          </span>
          <i />{" "}
          <span>
            <Users size={16} /> VISÃO DE EQUIPE
          </span>
          <i /> <span>UM POR TODOS. TODOS PELA TDT.</span>
        </section>

        <section className="recruitment-jobs" id="funcoes">
          <div className="section-topline">
            <span className="section-number">01</span>
            <span className="section-rule" />
            <span className="section-label">OPORTUNIDADES</span>
          </div>
          <div className="jobs-intro">
            <div>
              <h2>
                Escolha seu
                <br />
                <span>lugar na rua.</span>
              </h2>
            </div>
            <p>
              Quatro funções. Uma só regra: entrar para somar. Confira os
              detalhes e envie sua ficha para a liderança.
            </p>
          </div>
          <div className="jobs-toolbar">
            <label className="recruitment-search">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar função ou área"
                aria-label="Buscar função ou área"
              />
            </label>
            <label className="recruitment-select">
              <span>ÁREA</span>
              <select
                value={area}
                onChange={(event) => setArea(event.target.value)}
                aria-label="Filtrar por área"
              >
                {areas.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="recruitment-select">
              <span>HORÁRIO</span>
              <select
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                aria-label="Filtrar por horário"
              >
                {modes.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <strong className="jobs-count">
              {filteredJobs.length.toString().padStart(2, "0")}{" "}
              <small>encontradas</small>
            </strong>
          </div>
          <div className="recruitment-job-list">
            {filteredJobs.map((job, index) => (
              <button
                className="recruitment-job-card"
                key={job.id}
                onClick={() => openJob(job)}
              >
                <span className="job-card-number">0{index + 1}</span>
                <span className="job-card-content">
                  <span className="job-card-kicker">
                    {job.area} <i /> {job.type}
                  </span>
                  <strong>{job.title}</strong>
                  <span>{job.description}</span>
                  <small>
                    <MapPin size={13} /> {job.location} <i />{" "}
                    <Clock3 size={13} /> {job.mode}
                  </small>
                </span>
                <span className="job-card-action">
                  <ArrowUpRight size={22} />
                </span>
              </button>
            ))}
            {filteredJobs.length === 0 && (
              <div className="recruitment-empty">
                <Search size={22} />
                <strong>Nenhuma função encontrada</strong>
                <span>Tente outra busca ou limpe os filtros.</span>
                <button
                  onClick={() => {
                    setQuery("");
                    setArea("Todas as áreas");
                    setMode("Todos os horários");
                  }}
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="recruitment-process" id="processo">
          <div className="section-topline">
            <span className="section-number">02</span>
            <span className="section-rule" />
            <span className="section-label">A MISSÃO</span>
          </div>
          <div className="process-heading">
            <h2>
              Comece de baixo.
              <br />
              <em>Suba no mérito.</em>
            </h2>
            <p>
              Todo mundo começa como Aviãozinho. O tempo de casa, a postura e o
              destaque no corre abrem o caminho para a progressão.
            </p>
          </div>
          <div className="process-grid">
            <div>
              <span>01</span>
              <FileText size={21} />
              <strong>Entre como Aviãozinho</strong>
              <p>
                Envie seus dados e comece pela base, mostrando que você fecha
                com a tropa.
              </p>
            </div>
            <div>
              <span>02</span>
              <BadgeCheck size={21} />
              <strong>Ganhe confiança</strong>
              <p>
                Presença, respeito e compromisso contam em cada corre e em cada
                decisão.
              </p>
            </div>
            <div>
              <span>03</span>
              <Crosshair size={21} />
              <strong>Progrida no tempo</strong>
              <p>
                Quem se destaca e cumpre sua palavra recebe novas
                responsabilidades.
              </p>
            </div>
          </div>
        </section>

        <section className="recruitment-about" id="sobre">
          <div className="about-stamp">
            <img src="/tdt-mark.png" alt="" />
            <span>
              TDT
              <br />
              <small>DESDE 2020</small>
            </span>
          </div>
          <div>
            <div className="red-kicker">
              <span /> QUEM SOMOS
            </div>
            <h2>
              Não é só uma
              <br />
              <em>gangue.</em> É família.
            </h2>
          </div>
          <p>
            A Tropa da Turquia é uma gangue fictícia de GTA RP construída na
            parceria. Aqui, respeito se conquista, lealdade se prova e ninguém
            fica para trás.
          </p>
        </section>
      </main>

      <footer className="recruitment-footer">
        <a className="recruitment-brand" href="/recrutamento">
          <BrandMark compact />
          <span className="recruitment-brand-copy">
            <strong>TROPA DA TURQUIA</strong>
            <small>RECRUTAMENTO OFICIAL</small>
          </span>
        </a>
        <span>© 2026 TDT. Operação fictícia de GTA RP.</span>
        <a href="https://instagram.com" aria-label="Instagram da TDT">
          <Instagram size={17} />
        </a>
      </footer>

      {selectedJob && (
        <div
          className="recruitment-drawer-backdrop"
          onClick={() => setSelectedJob(null)}
        >
          <aside
            className="recruitment-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="recruitment-drawer-close"
              onClick={() => setSelectedJob(null)}
              aria-label="Fechar detalhes"
            >
              <X size={20} />
            </button>
            {!showApplication ? (
              <>
                <div className="drawer-serial">
                  FUNÇÃO 0{selectedJob.id} <span /> TDT / ABERTA
                </div>
                <div className="drawer-job-heading">
                  <span>{selectedJob.area}</span>
                  <h2>{selectedJob.title}</h2>
                  <p>
                    <MapPin size={15} /> {selectedJob.location} <i />{" "}
                    <Clock3 size={15} /> {selectedJob.mode}
                  </p>
                </div>
                <p className="drawer-lede">{selectedJob.description}</p>
                <div className="drawer-detail-grid">
                  <div>
                    <strong>SUA MISSÃO</strong>
                    {selectedJob.responsibilities.map((item) => (
                      <span key={item}>
                        <Check size={15} /> {item}
                      </span>
                    ))}
                  </div>
                  <div>
                    <strong>O QUE PRECISA</strong>
                    {selectedJob.requirements.map((item) => (
                      <span key={item}>
                        <Check size={15} /> {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="drawer-benefits">
                  <strong>NA TROPA</strong>
                  <div>
                    {selectedJob.benefits.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
                <button
                  className="drawer-red-button"
                  onClick={() => setShowApplication(true)}
                >
                  Preencher ficha <ArrowUpRight size={17} />
                </button>
              </>
            ) : submitted ? (
              <div className="application-success">
                <div className="success-mark">
                  <Check size={30} />
                </div>
                <div className="drawer-serial">
                  FICHA RECEBIDA <span /> TDT / OK
                </div>
                <h2>Ficha enviada.</h2>
                <p>
                  A liderança recebeu seus dados. Fique de olho no Discord para
                  o próximo contato.
                </p>
                <button
                  className="drawer-outline-button"
                  onClick={() => setSelectedJob(null)}
                >
                  Voltar para as funções
                </button>
              </div>
            ) : (
              <form
                className="application-form recruitment-form"
                onSubmit={handleApply}
              >
                <div className="drawer-serial">
                  NOVA FICHA <span /> CARGO INICIAL: {ENTRY_ROLE.toUpperCase()}
                </div>
                <h2>Entrar pra tropa.</h2>
                <p>
                  O cargo de entrada é Aviãozinho. A progressão acontece com o
                  tempo e com o destaque reconhecido pela liderança.
                </p>
                <div className="entry-role-card">
                  <span>CARGO DE ENTRADA</span>
                  <strong>{ENTRY_ROLE}</strong>
                  <small>
                    Mostre seu valor. A tropa acompanha sua evolução.
                  </small>
                </div>
                <label>
                  Nome
                  <input
                    name="nome"
                    required
                    placeholder="Nome do personagem"
                  />
                </label>
                <label>
                  RG (ID)
                  <input
                    name="rg"
                    required
                    inputMode="numeric"
                    placeholder="Ex: 1042"
                  />
                </label>
                <label>
                  Celular in game
                  <input
                    name="celular"
                    required
                    inputMode="tel"
                    pattern="[0-9]{3}-[0-9]{3}"
                    placeholder="012-345"
                  />
                </label>
                <button className="drawer-red-button" type="submit">
                  Enviar ficha <ArrowUpRight size={17} />
                </button>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
