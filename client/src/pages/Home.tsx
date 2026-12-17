import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  HeartHandshake,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

const jobs = [
  {
    id: 1,
    title: "Pessoa Analista de Dados Pleno",
    area: "Tecnologia",
    location: "São Paulo, SP",
    mode: "Híbrido",
    type: "CLT",
    posted: "há 2 dias",
    description:
      "Transforme dados em decisões melhores para os times que estão construindo o futuro da TDT.",
    responsibilities: [
      "Construir análises e dashboards que orientem decisões de negócio.",
      "Trabalhar em parceria com produto, operações e liderança.",
      "Criar rotinas de qualidade e documentação de dados.",
    ],
    requirements: [
      "Experiência com SQL e ferramentas de visualização.",
      "Boa comunicação para traduzir problemas complexos.",
      "Curiosidade e autonomia para investigar cenários.",
    ],
    benefits: ["Plano de saúde", "Vale-refeição", "Horário flexível"],
  },
  {
    id: 2,
    title: "Pessoa Coordenadora de Operações",
    area: "Operações",
    location: "Rio de Janeiro, RJ",
    mode: "Presencial",
    type: "CLT",
    posted: "há 4 dias",
    description:
      "Lidere uma operação que combina excelência, ritmo e cuidado com as pessoas.",
    responsibilities: [
      "Acompanhar indicadores e planos de melhoria da operação.",
      "Desenvolver o time e criar rituais de acompanhamento.",
      "Garantir uma experiência consistente para clientes e parceiros.",
    ],
    requirements: [
      "Experiência em gestão de pessoas e rotina operacional.",
      "Perfil organizado, próximo e orientado a solução.",
      "Disponibilidade para atuação presencial no Rio.",
    ],
    benefits: ["Plano odontológico", "Gympass", "Bônus anual"],
  },
  {
    id: 3,
    title: "Pessoa Especialista de Pessoas",
    area: "Pessoas",
    location: "Brasil",
    mode: "Remoto",
    type: "PJ",
    posted: "há 1 semana",
    description:
      "Ajude a criar uma cultura em que boas conversas viram times mais fortes.",
    responsibilities: [
      "Apoiar líderes em ciclos de desenvolvimento e feedback.",
      "Desenhar experiências de integração e aprendizagem.",
      "Acompanhar a saúde da cultura com escuta ativa.",
    ],
    requirements: [
      "Experiência generalista em People ou Desenvolvimento Humano.",
      "Escuta, escrita e facilitação como pontos fortes.",
      "Vivência em ambientes de crescimento acelerado.",
    ],
    benefits: ["Trabalho remoto", "Auxílio home office", "4 dias de descanso"],
  },
  {
    id: 4,
    title: "Pessoa Designer de Produto Sênior",
    area: "Produto",
    location: "São Paulo, SP",
    mode: "Híbrido",
    type: "CLT",
    posted: "há 1 semana",
    description:
      "Dê forma a produtos que tornam decisões complexas mais simples para todos.",
    responsibilities: [
      "Conduzir problemas de ponta a ponta com produto e tecnologia.",
      "Criar fluxos, protótipos e sistemas consistentes.",
      "Facilitar decisões com pesquisa e visão de experiência.",
    ],
    requirements: [
      "Portfólio com produtos digitais complexos.",
      "Experiência em discovery e colaboração multidisciplinar.",
      "Capacidade de defender decisões com clareza.",
    ],
    benefits: ["Plano de saúde", "Auxílio educação", "Horário flexível"],
  },
];

const areas = ["Todas as áreas", "Tecnologia", "Operações", "Pessoas", "Produto"];
const modes = ["Todas as modalidades", "Híbrido", "Presencial", "Remoto"];

function BrandMark() {
  return (
    <span className="brand-mark" aria-label="TDT">
      TDT<span />
    </span>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("Todas as áreas");
  const [mode, setMode] = useState("Todas as modalidades");
  const [selectedJob, setSelectedJob] = useState<(typeof jobs)[number] | null>(null);
  const [showApplication, setShowApplication] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();
    return jobs.filter((job) => {
      const matchesQuery =
        !normalizedQuery ||
        `${job.title} ${job.area} ${job.location}`.toLowerCase().includes(normalizedQuery);
      const matchesArea = area === "Todas as áreas" || job.area === area;
      const matchesMode = mode === "Todas as modalidades" || job.mode === mode;
      return matchesQuery && matchesArea && matchesMode;
    });
  }, [area, mode, query]);

  const openJob = (job: (typeof jobs)[number]) => {
    setSelectedJob(job);
    setShowApplication(false);
    setSubmitted(false);
  };

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand-lockup" href="/" aria-label="TDT Recrutamento — início">
          <BrandMark />
          <span className="brand-divider" />
          <span className="brand-label">RECRUTAMENTO</span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">
          <Menu size={20} />
        </button>
        <nav className={`main-nav ${mobileMenu ? "is-open" : ""}`}>
          <a href="#vagas" onClick={() => setMobileMenu(false)}>Vagas abertas <span className="nav-count">{jobs.length}</span></a>
          <a href="#sobre" onClick={() => setMobileMenu(false)}>A TDT</a>
          <a href="#processo" onClick={() => setMobileMenu(false)}>Como funciona</a>
          <a className="nav-admin" href="/" onClick={() => setMobileMenu(false)}>Acessar painel <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> CARREIRAS TDT</div>
            <h1>Encontre um lugar para <em>fazer acontecer.</em></h1>
            <p className="hero-lede">A gente acredita em pessoas inquietas, generosas e prontas para construir o próximo capítulo junto.</p>
            <div className="hero-meta">
              <span><span className="meta-number">04</span> oportunidades agora</span>
              <span className="meta-rule" />
              <span>Brasil</span>
            </div>
          </div>
          <div className="hero-aside">
            <div className="hero-aside-top">
              <span className="aside-kicker">SEU PRÓXIMO PASSO</span>
              <Sparkles size={18} />
            </div>
            <p>Não encontrou a vaga certa ainda?</p>
            <span className="aside-note">Cadastre seu perfil e deixe a gente te encontrar.</span>
            <button className="outline-light-button" onClick={() => document.getElementById("vagas")?.scrollIntoView({ behavior: "smooth" })}>Explorar oportunidades <ChevronRight size={16} /></button>
            <div className="hero-aside-grid" aria-hidden="true"><span /><span /><span /><span /><span /><span /></div>
          </div>
        </section>

        <section className="ticker" aria-label="Destaques da TDT">
          <div><HeartHandshake size={18} /> Pessoas no centro das decisões</div>
          <div><BriefcaseBusiness size={18} /> Trabalho com significado</div>
          <div><Sparkles size={18} /> Crescimento que acontece junto</div>
        </section>

        <section className="jobs-section" id="vagas">
          <div className="section-heading">
            <div>
              <div className="eyebrow">OPORTUNIDADES ABERTAS</div>
              <h2>Seu próximo capítulo<br /><span>pode começar aqui.</span></h2>
            </div>
            <p className="section-intro">Busque uma oportunidade que tenha a ver com você. Se fizer sentido, queremos te conhecer.</p>
          </div>

          <div className="job-filters">
            <label className="search-field">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por cargo ou palavra-chave" aria-label="Buscar vagas" />
            </label>
            <label className="select-field">
              <SlidersHorizontal size={16} />
              <select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Filtrar por área">
                {areas.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="select-field">
              <MapPin size={16} />
              <select value={mode} onChange={(event) => setMode(event.target.value)} aria-label="Filtrar por modalidade">
                {modes.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <div className="result-count"><span>{filteredJobs.length.toString().padStart(2, "0")}</span> vagas encontradas</div>
          </div>

          <div className="job-list">
            {filteredJobs.map((job, index) => (
              <button className="job-card" key={job.id} onClick={() => openJob(job)}>
                <div className="job-index">0{index + 1}</div>
                <div className="job-main">
                  <div className="job-tags"><span>{job.area}</span><span>{job.type}</span></div>
                  <h3>{job.title}</h3>
                  <p>{job.description}</p>
                  <div className="job-details"><span><MapPin size={14} /> {job.location}</span><span><BriefcaseBusiness size={14} /> {job.mode}</span><span><Clock3 size={14} /> {job.posted}</span></div>
                </div>
                <span className="job-arrow"><ArrowUpRight size={21} /></span>
              </button>
            ))}
            {filteredJobs.length === 0 && (
              <div className="empty-state"><Search size={24} /><h3>Nenhuma oportunidade encontrada</h3><p>Tente buscar por outro termo ou limpe os filtros.</p><button onClick={() => { setQuery(""); setArea("Todas as áreas"); setMode("Todas as modalidades"); }}>Limpar filtros</button></div>
            )}
          </div>
        </section>

        <section className="process-section" id="processo">
          <div className="process-label"><span className="eyebrow">COMO FUNCIONA</span><span className="process-line" /></div>
          <div className="process-content"><h2>Sem jogo.<br /><em>Sem fórmula pronta.</em></h2><p>Nosso processo é uma conversa em etapas, para que você também possa escolher a TDT com calma e transparência.</p></div>
          <div className="process-steps"><div><span>01</span><strong>Conhecer</strong><p>Um primeiro papo para entender histórias e expectativas.</p></div><div><span>02</span><strong>Aprofundar</strong><p>Conversas com as pessoas que vivem o desafio da vaga.</p></div><div><span>03</span><strong>Construir</strong><p>Se fizer sentido para os dois lados, começa a jornada.</p></div></div>
        </section>

        <section className="about-strip" id="sobre">
          <div className="about-mark">TDT<span>+</span></div>
          <div><div className="eyebrow">SOBRE A TDT</div><h2>Gente boa faz<br /><em>coisa grande.</em></h2></div>
          <p>A TDT existe para simplificar o complexo e abrir espaço para o que realmente importa. Aqui, boas perguntas são tão importantes quanto boas respostas.</p>
        </section>
      </main>

      <footer className="site-footer"><div className="brand-lockup"><BrandMark /><span className="brand-divider" /><span className="brand-label">RECRUTAMENTO</span></div><span>© 2026 TDT. Feito para quem quer fazer.</span><a href="mailto:pessoas@tdt.com.br">pessoas@tdt.com.br <ArrowUpRight size={14} /></a></footer>

      {selectedJob && (
        <div className="drawer-backdrop" onClick={() => setSelectedJob(null)}>
          <aside className="job-drawer" onClick={(event) => event.stopPropagation()}>
            <button className="drawer-close" onClick={() => setSelectedJob(null)} aria-label="Fechar detalhes"><X size={20} /></button>
            {!showApplication ? (
              <>
                <div className="drawer-top"><span className="job-tag-highlight">{selectedJob.area}</span><span>{selectedJob.type}</span></div>
                <h2>{selectedJob.title}</h2>
                <div className="drawer-location"><MapPin size={16} /> {selectedJob.location} <span /> <BriefcaseBusiness size={16} /> {selectedJob.mode}</div>
                <p className="drawer-description">{selectedJob.description}</p>
                <div className="drawer-block"><span className="drawer-label">O QUE VOCÊ VAI FAZER</span>{selectedJob.responsibilities.map((item) => <div className="drawer-bullet" key={item}><CheckCircle2 size={16} /> {item}</div>)}</div>
                <div className="drawer-block"><span className="drawer-label">O QUE A GENTE PROCURA</span>{selectedJob.requirements.map((item) => <div className="drawer-bullet" key={item}><CheckCircle2 size={16} /> {item}</div>)}</div>
                <div className="drawer-block"><span className="drawer-label">BENEFÍCIOS</span><div className="benefit-list">{selectedJob.benefits.map((item) => <span key={item}>{item}</span>)}</div></div>
                <button className="primary-button drawer-cta" onClick={() => setShowApplication(true)}>Quero me candidatar <ArrowUpRight size={17} /></button>
              </>
            ) : submitted ? (
              <div className="application-success"><div className="success-icon"><CheckCircle2 size={28} /></div><span className="eyebrow">CANDIDATURA ENVIADA</span><h2>Recebemos seu perfil.</h2><p>Obrigado por se apresentar para a TDT. Se houver conexão com esta oportunidade, nosso time entra em contato.</p><button className="secondary-button" onClick={() => setSelectedJob(null)}>Voltar para vagas</button></div>
            ) : (
              <form className="application-form" onSubmit={handleApply}><div className="eyebrow">CANDIDATURA · {selectedJob.title}</div><h2>Vamos nos conhecer?</h2><p>Leva menos de 3 minutos. Comece contando o essencial.</p><label>Nome completo<input required placeholder="Como você se chama?" /></label><label>E-mail<input required type="email" placeholder="voce@email.com" /></label><label>LinkedIn ou portfólio<input placeholder="https://" /></label><label>Conte um pouco sobre você<textarea required rows={4} placeholder="O que te trouxe até aqui?" /></label><label className="file-upload"><FileText size={18} /><span><strong>Anexe seu currículo</strong><small>PDF ou DOCX · até 10 MB</small></span><input type="file" accept=".pdf,.doc,.docx" /></label><button className="primary-button" type="submit">Enviar candidatura <ArrowUpRight size={17} /></button></form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
