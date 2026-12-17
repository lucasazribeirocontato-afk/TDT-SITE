import { toast } from "sonner";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  Clock3,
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
  "id": 1,
  "title": "Soldado",
  "area": "Linha de frente",
  "location": "Na quebrada",
  "mode": "Noite",
  "type": "Membro",
  "posted": "aberta",
  "description": "Protege o território e fecha com a tropa em toda ação.",
  "responsibilities": [
   "Defender a área",
   "Participar das ações marcadas",
   "Seguir a voz da liderança"
  ],
  "requirements": [
   "Respeitar as regras da cidade",
   "Ter microfone",
   "Não abandonar irmão"
  ],
  "benefits": [
   "Colete da tropa",
   "Apoio dos irmãos",
   "Parte no cofre"
  ]
 },
 {
  "id": 2,
  "title": "Piloto de fuga",
  "area": "Volante",
  "location": "Na quebrada",
  "mode": "Noite",
  "type": "Membro",
  "posted": "aberta",
  "description": "Tira a tropa do sufoco sem deixar ninguém pra trás.",
  "responsibilities": [
   "Conduzir nas ações",
   "Cuidar dos veículos",
   "Conhecer as rotas"
  ],
  "requirements": [
   "Mandar bem no volante",
   "Ter calma sob pressão",
   "Conhecer o mapa"
  ],
  "benefits": [
   "Colete da tropa",
   "Apoio dos irmãos",
   "Parte no cofre"
  ]
 },
 {
  "id": 3,
  "title": "Farmador",
  "area": "Corre",
  "location": "Na quebrada",
  "mode": "Qualquer horário",
  "type": "Membro",
  "posted": "aberta",
  "description": "Mantém o cofre cheio e a meta em dia.",
  "responsibilities": [
   "Bater a meta semanal",
   "Registrar entradas no Discord",
   "Abastecer o estoque"
  ],
  "requirements": [
   "Constância",
   "Organização",
   "Honestidade com o cofre"
  ],
  "benefits": [
   "Colete da tropa",
   "Apoio dos irmãos",
   "Parte no cofre"
  ]
 },
 {
  "id": 4,
  "title": "Recrutador",
  "area": "Recrutamento",
  "location": "Na quebrada",
  "mode": "Dia",
  "type": "Membro",
  "posted": "aberta",
  "description": "Traz gente firme e ensina as regras da casa.",
  "responsibilities": [
   "Entrevistar novatos",
   "Explicar as regras",
   "Acompanhar o período de teste"
  ],
  "requirements": [
   "Boa conversa",
   "Paciência",
   "Conhecer o RP"
  ],
  "benefits": [
   "Colete da tropa",
   "Apoio dos irmãos",
   "Parte no cofre"
  ]
 }
];

const areas = ["Todas as áreas", "Linha de frente", "Volante", "Corre", "Recrutamento"];
const modes = ["Todos os horários", "Dia", "Noite", "Qualquer horário"];

function BrandMark() {
  return (
    <span className="brand-mark" aria-label="TDT">
      <img src="/tdt-logo.png" alt="" />TDT
    </span>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("Todas as áreas");
  const [mode, setMode] = useState("Todos os horários");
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
      const matchesMode = mode === "Todos os horários" || job.mode === mode;
      return matchesQuery && matchesArea && matchesMode;
    });
  }, [area, mode, query]);

  const openJob = (job: (typeof jobs)[number]) => {
    setSelectedJob(job);
    setShowApplication(false);
    setSubmitted(false);
  };

  const handleApply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const dados = Object.fromEntries(new FormData(event.currentTarget));
    const r = await fetch("/api/ficha", { method: "POST", body: JSON.stringify({ ...dados, funcao: selectedJob?.title }) }).catch(() => null);
    if (r?.ok) setSubmitted(true);
    else toast.error("Não consegui enviar. Tente de novo ou chame um líder no Discord.");
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand-lockup" href="/" aria-label="TDT Recrutamento — início">
          <BrandMark />
          <span className="brand-divider" />
          <span className="brand-label">TROPA DA TURQUIA</span>
        </a>
        <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">
          <Menu size={20} />
        </button>
        <nav className={`main-nav ${mobileMenu ? "is-open" : ""}`}>
          <a href="#vagas" onClick={() => setMobileMenu(false)}>Funções <span className="nav-count">{jobs.length}</span></a>
          <a href="#sobre" onClick={() => setMobileMenu(false)}>A TDT</a>
          <a href="#processo" onClick={() => setMobileMenu(false)}>Como funciona</a>
          <a className="nav-admin" href="/" onClick={() => setMobileMenu(false)}>Acessar painel <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> TDT · GTA RP</div>
            <h1>Tropa da Turquia</h1>
            <p className="hero-lede">Vermelho no peito, lealdade na rua. Escolha sua função e cole com a gente.</p>
            <div className="hero-meta">
              <span><span className="meta-number">04</span> funções abertas</span>
              <span className="meta-rule" />
              <span>Só na cidade</span>
            </div>
          </div>
          <div className="hero-logo"><img src="/tdt-logo.png" alt="Escudo da Tropa da Turquia" /></div>
        </section>

        <section className="ticker" aria-label="Destaques da TDT">
          <div><HeartHandshake size={18} /> Lealdade acima de tudo</div>
          <div><BriefcaseBusiness size={18} /> Respeito na rua</div>
          <div><Sparkles size={18} /> Um por todos</div>
        </section>

        <section className="jobs-section" id="vagas">
          <div className="section-heading">
            <div>
              <div className="eyebrow">FUNÇÕES NA TROPA</div>
              <h2>Escolha seu corre</h2>
            </div>
            <p className="section-intro">Veja o que cada um faz e mande sua ficha.</p>
          </div>

          <div className="job-filters">
            <label className="search-field">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por função" aria-label="Buscar vagas" />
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
            <div className="result-count"><span>{filteredJobs.length.toString().padStart(2, "0")}</span> funções</div>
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
              <div className="empty-state"><Search size={24} /><h3>Nenhuma função encontrada</h3><p>Tente buscar por outro termo ou limpe os filtros.</p><button onClick={() => { setQuery(""); setArea("Todas as áreas"); setMode("Todos os horários"); }}>Limpar filtros</button></div>
            )}
          </div>
        </section>

        <section className="process-section" id="processo">
          <div className="process-label"><span className="eyebrow">COMO FUNCIONA</span><span className="process-line" /></div>
          <div className="process-content"><h2>Como entrar</h2><p>Três passos até vestir o colete.</p></div>
          <div className="process-steps"><div><span>01</span><strong>Ficha</strong><p>Escolha a função e preencha.</p></div><div><span>02</span><strong>Entrevista</strong><p>Papo com a liderança.</p></div><div><span>03</span><strong>Teste</strong><p>Mostre na rua que fecha com a tropa.</p></div></div>
        </section>

        <section className="about-strip" id="sobre">
          <div className="about-mark">TDT<span>+</span></div>
          <div><div className="eyebrow">SOBRE A TDT</div><h2>Sangue vermelho,<br />lua e estrela.</h2></div>
          <p>A Tropa da Turquia é uma gang de GTA RP. Aqui ninguém anda sozinho.</p>
        </section>
      </main>

      <footer className="site-footer"><div className="brand-lockup"><BrandMark /><span className="brand-divider" /><span className="brand-label">TROPA DA TURQUIA</span></div><span>© 2026 TDT. Gang fictícia de GTA RP.</span></footer>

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
                <div className="drawer-block"><span className="drawer-label">SUA MISSÃO</span>{selectedJob.responsibilities.map((item) => <div className="drawer-bullet" key={item}><CheckCircle2 size={16} /> {item}</div>)}</div>
                <div className="drawer-block"><span className="drawer-label">O QUE PRECISA</span>{selectedJob.requirements.map((item) => <div className="drawer-bullet" key={item}><CheckCircle2 size={16} /> {item}</div>)}</div>
                <div className="drawer-block"><span className="drawer-label">NA TROPA</span><div className="benefit-list">{selectedJob.benefits.map((item) => <span key={item}>{item}</span>)}</div></div>
                <button className="primary-button drawer-cta" onClick={() => setShowApplication(true)}>Quero essa função <ArrowUpRight size={17} /></button>
              </>
            ) : submitted ? (
              <div className="application-success"><div className="success-icon"><CheckCircle2 size={28} /></div><h2>Ficha enviada.</h2><p>A liderança vai analisar e te chamar no Discord.</p><button className="secondary-button" onClick={() => setSelectedJob(null)}>Voltar</button></div>
            ) : (
              <form className="application-form" onSubmit={handleApply}><h2>Entrar pra tropa</h2><p>Vaga: {selectedJob.title}</p><label>Nome do personagem<input name="nome" required /></label><label>ID na cidade<input name="id" required inputMode="numeric" /></label><label>Seu Discord<input name="discord" required /></label><label>Por que quer colar com a TDT?<textarea name="motivo" required rows={4} /></label><button className="primary-button" type="submit">Enviar ficha</button></form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
