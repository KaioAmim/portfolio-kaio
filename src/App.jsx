import { lazy, Suspense, useEffect, useMemo, useCallback, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Github,
  Linkedin,
  Mail,
  Download,
  Menu,
  X,
  Pause,
  Play,
  MapPin,
  Languages,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  ExternalLink,
} from 'lucide-react';
import { profile, projects, timeline } from './content';
import Carousel from './components/Carousel';
import Contact from './components/Contact';
import Brand from './components/Brand';
const HeroScene = lazy(() => import('./components/HeroScene'));
import Process from './components/Process';
import TransitionPanel from './components/TransitionPanel';
import Skills from './components/Skills';
import TechIcon, { tagColors } from './components/TechIcon';
import { BootScreen, CursorGlow, ThemeToggle } from './components/Experience';
import CookieConsent from './components/CookieConsent';
import VLibras from './components/VLibras';
const nav = [
  ['inicio', 'Início'],
  ['projetos', 'Projetos'],
  ['processo', 'Metodologia'],
  ['contato', 'Contato'],
];
const external = { target: '_blank', rel: 'noopener noreferrer' };

function ProjectCard({ project, onDetails, onUnavailable, reduced }) {
  const ref = useRef(null);
  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty(
      '--rx',
      `${(-(e.clientY - r.top - r.height / 2) / r.height) * 5}deg`,
    );
    ref.current.style.setProperty(
      '--ry',
      `${((e.clientX - r.left - r.width / 2) / r.width) * 5}deg`,
    );
  };
  const reset = () => {
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
  };
  return (
    <article className={`project-card project-${project.id}`}>
      <button
        type="button"
        className="project-visual"
        ref={ref}
        onPointerMove={move}
        onPointerLeave={reset}
        onClick={() => onDetails(project)}
        aria-label={`Ver detalhes de ${project.title}`}
      >
        <img
          className="project-cover"
          src={project.cover}
          alt={`Capa ilustrada de ${project.title}`}
          loading="lazy"
          width="960"
          height="600"
        />
        <span className="visual-arrow">
          <ArrowUpRight size={21} />
        </span>
      </button>
      <div className="project-card-body">
        <div className="project-meta">
          <span>{project.category}</span>
          <div className="project-tags">
            {project.tags.map((tag) => (
              <span key={tag} className={`tech-tag tag-${tagColors[tag] || 'api'}`}>
                <TechIcon name={tag} size={12} />
                {tag}
              </span>
            ))}
          </div>
        </div>
        <h3>
          <button onClick={() => onDetails(project)}>{project.title}</button>
        </h3>
        <p>{project.subtitle}</p>
        <div className="project-links">
          {project.url && (
            <a className="project-link" href={project.url} {...external}>
              Ver site <ArrowUpRight size={16} />
            </a>
          )}
          {!project.url && (
            <button
              className="project-link"
              type="button"
              onClick={onUnavailable}
              aria-label="Ver site (link indisponível no momento)"
            >
              Ver site <ArrowUpRight size={16} />
            </button>
          )}
          <a className="code-link" href={project.github} {...external}>
            Código <Github size={15} />
          </a>
          {project.category === 'Em desenvolvimento' && (
            <span className="project-status">Em desenvolvimento</span>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectDialog({ project, onClose, onUnavailable }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!project) return;
    const dialog = ref.current;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, [project]);
  return (
    <dialog
      className="project-dialog"
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current.close();
      }}
      aria-labelledby="project-title"
    >
      {project && (
        <>
          <button
            className="dialog-close icon-button"
            aria-label="Fechar detalhes"
            onClick={() => ref.current.close()}
            autoFocus
          >
            <X size={22} />
          </button>
          <img className="dialog-img" src={project.image} alt={`Site ${project.title}`} />
          <div className="dialog-body">
            <span className="section-kicker">{project.category}</span>
            <h2 id="project-title">{project.title}</h2>
            <p>{project.description}</p>
            <ul>
              {project.details.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="dialog-actions">
              {project.url && (
                <a className="button button-primary" href={project.url} {...external}>
                  Ver site <ExternalLink size={17} />
                </a>
              )}
              {!project.url && (
                <button
                  className="button button-primary project-site-unavailable"
                  type="button"
                  onClick={onUnavailable}
                  aria-label="Ver site (link indisponível no momento)"
                >
                  Ver site <ExternalLink size={17} />
                </button>
              )}
              <a className="button button-outline" href={project.github} {...external}>
                Código <Github size={17} />
              </a>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

export default function App() {
  const shell = useRef(null);
  const bootStartedAt = useRef(performance.now());
  const [booting, setBooting] = useState(true);
  const [showHeroScene, setShowHeroScene] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const completed = useRef(new Set());
  const markLoaded = useCallback((key) => {
    completed.current.add(key);
    setLoadProgress(Math.min(100, Math.round((completed.current.size / 2) * 100)));
  }, []);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) markLoaded('fonts');
    });
    const timeout = setTimeout(() => {
      if (alive) ['fonts', 'scene'].forEach(markLoaded);
    }, 7000);
    return () => {
      alive = false;
      clearTimeout(timeout);
    };
  }, [markLoaded]);
  useEffect(() => {
    if (loadProgress < 100) return;
    const remaining = Math.max(0, 1200 - (performance.now() - bootStartedAt.current));
    const timeout = setTimeout(() => setBooting(false), remaining);
    return () => clearTimeout(timeout);
  }, [loadProgress]);
  useEffect(() => {
    let idleId;
    let timer;
    const start = () => setShowHeroScene(true);
    if ('requestIdleCallback' in window)
      idleId = window.requestIdleCallback(start, { timeout: 3500 });
    else timer = setTimeout(start, 1200);
    return () => {
      if (idleId) window.cancelIdleCallback(idleId);
      clearTimeout(timer);
    };
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [vlibrasActive, setVlibrasActive] = useState(false);
  const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
  const [active, setActive] = useState('inicio');
  const [projectFilter, setProjectFilter] = useState('Todos');
  const [filterTransitioning, setFilterTransitioning] = useState(false);
  const filterTimer = useRef(null);
  const [timelineFilter, setTimelineFilter] = useState('all');
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef(null);
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [motionEnabled, setMotionEnabled] = useState(null);
  const menuButton = useRef(null);
  const aboutMenuButton = useRef(null);
  const isPaused = motionEnabled === null ? reduced : !motionEnabled;
  const showUnavailableToast = useCallback(() => {
    setToastMessage('Link indisponível no momento');
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(''), 2800);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => () => clearTimeout(filterTimer.current), []);
  useEffect(() => {
    const markClosed = () => setVlibrasActive(false);
    window.addEventListener('portfolio:vlibras-closed', markClosed);
    return () => window.removeEventListener('portfolio:vlibras-closed', markClosed);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = isPaused ? 'reduced' : 'full';
  }, [isPaused]);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(query.matches);
    query.addEventListener('change', change);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-15% 0px -55% 0px' },
    );
    document
      .querySelectorAll('main > section[id], main #trajetoria')
      .forEach((section) => observer.observe(section));
    return () => {
      query.removeEventListener('change', change);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    const escape = (event) => {
      if (event.key === 'Escape' && (menuOpen || aboutMenuOpen)) {
        setMenuOpen(false);
        setAboutMenuOpen(false);
        (aboutMenuOpen && !menuOpen ? aboutMenuButton : menuButton).current?.focus();
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [menuOpen, aboutMenuOpen]);
  const visibleProjects = useMemo(
    () =>
      projects.filter((project) => projectFilter === 'Todos' || project.category === projectFilter),
    [projectFilter],
  );
  const changeProjectFilter = (filter) => {
    if (filter === projectFilter) {
      clearTimeout(filterTimer.current);
      setFilterTransitioning(false);
      return;
    }
    clearTimeout(filterTimer.current);
    if (isPaused) {
      setFilterTransitioning(false);
      setProjectFilter(filter);
      return;
    }
    setFilterTransitioning(true);
    filterTimer.current = setTimeout(() => {
      setProjectFilter(filter);
      requestAnimationFrame(() => setFilterTransitioning(false));
    }, 180);
  };
  const filteredTimeline = timeline.filter(
    (item) => timelineFilter === 'all' || item.type === timelineFilter,
  );
  const visibleTimeline = timelineExpanded ? filteredTimeline : filteredTimeline.slice(0, 4);

  return (
    <>
      {booting && <BootScreen progress={loadProgress} onEnter={() => setBooting(false)} />}
      <CursorGlow reduced={isPaused} />
      <div className="site-shell" ref={shell} inert={booting}>
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <header className="site-header">
          <div className="container header-inner">
            <Brand />
            <nav
              className={menuOpen ? 'main-nav open' : 'main-nav'}
              id="main-nav"
              aria-label="Menu principal"
            >
              {nav.slice(0, 2).map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  onClick={() => {
                    setMenuOpen(false);
                    setAboutMenuOpen(false);
                  }}
                >
                  {label}
                </a>
              ))}
              <div
                className={`nav-dropdown${aboutMenuOpen ? ' open' : ''}`}
                onMouseEnter={() => setAboutMenuOpen(true)}
                onMouseLeave={() => setAboutMenuOpen(false)}
                onFocus={(event) => {
                  if (event.target !== aboutMenuButton.current) setAboutMenuOpen(true);
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setAboutMenuOpen(false);
                }}
              >
                <button
                  className="nav-dropdown-toggle"
                  ref={aboutMenuButton}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={aboutMenuOpen}
                  aria-current={
                    ['sobre', 'trajetoria', 'stacks'].includes(active) ? 'location' : undefined
                  }
                  onClick={(event) => {
                    if (event.detail === 0) setAboutMenuOpen((value) => !value);
                    else if (!window.matchMedia('(hover: hover)').matches) setAboutMenuOpen(true);
                  }}
                >
                  Sobre mim <ChevronDown size={14} />
                </button>
                <div className="nav-dropdown-menu" aria-label="Seções sobre mim">
                  <a
                    href="#sobre"
                    aria-current={active === 'sobre' ? 'location' : undefined}
                    onClick={() => {
                      setMenuOpen(false);
                      setAboutMenuOpen(false);
                    }}
                  >
                    Apresentação
                  </a>
                  <a
                    href="#trajetoria"
                    aria-current={active === 'trajetoria' ? 'location' : undefined}
                    onClick={() => {
                      setMenuOpen(false);
                      setAboutMenuOpen(false);
                    }}
                  >
                    Trajetória
                  </a>
                  <a
                    href="#stacks"
                    aria-current={active === 'stacks' ? 'location' : undefined}
                    onClick={() => {
                      setMenuOpen(false);
                      setAboutMenuOpen(false);
                    }}
                  >
                    Stacks
                  </a>
                </div>
              </div>
              {nav.slice(2).map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  onClick={() => {
                    setMenuOpen(false);
                    setAboutMenuOpen(false);
                  }}
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="header-actions">
              <ThemeToggle reduced={isPaused} shell={shell} />
              <a className="header-contact" href="#contato">
                Contato <ArrowUpRight size={16} />
              </a>
              <button
                className={`vlibras-toggle${vlibrasActive ? ' is-active' : ''}`}
                type="button"
                aria-label={vlibrasActive ? 'Fechar VLibras' : 'Abrir VLibras'}
                aria-pressed={vlibrasActive}
                title={vlibrasActive ? 'Fechar VLibras' : 'Abrir VLibras'}
                onClick={() => {
                  const open = !vlibrasActive;
                  setVlibrasActive(open);
                  window.dispatchEvent(new CustomEvent('portfolio:toggle-vlibras', { detail: { open } }));
                }}
              >
                <Languages size={16} aria-hidden="true" />
                <span>VLibras</span>
              </button>
              <button
                className="menu-toggle icon-button"
                ref={menuButton}
                aria-expanded={menuOpen}
                aria-controls="main-nav"
                aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
                onClick={() => {
                  setMenuOpen((value) => !value);
                  setAboutMenuOpen(false);
                }}
              >
                {menuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
        <main id="conteudo">
          <section className="hero container" id="inicio" aria-labelledby="hero-title">
            <div className="code-background" aria-hidden="true">
              <pre>{`class NeuralWorkspace {
  async connect(input) {
    const context = await model.encode(input);
    return agent.run({ context, tools });
  }
}

const response = await api.get("/projects");`}</pre>
              <pre>{`import { Brain, Network } from "ai";

function learn(data) {
  return data.map(node => ({
    ...node, connected: true
  }));
}

// human ideas, connected systems
network.connect();`}</pre>
            </div>
            <div className="hero-copy">
              <div className="hero-intro">
                <span className="small-line" /> Olá, sou Kaio Amim
              </div>
              <h1
                id="hero-title"
                className={booting ? 'hero-title' : 'hero-title is-typing'}
                aria-label="Do front. Aos dados."
              >
                <span className="hero-type-line hero-type-line-one" aria-hidden="true">
                  Do front<span className="accent">.</span>
                </span>
                <br />
                <span className="hero-type-line hero-type-line-two" aria-hidden="true">
                  Aos dados<span className="accent">.</span>
                </span>
                <span className="hero-type-caret" aria-hidden="true" />
              </h1>
              <p className="hero-role">Desenvolvedor de software</p>
              <p className="hero-description">
                Desenvolvo aplicações web, integrando interfaces, APIs, autenticação e bancos de
                dados para transformar necessidades reais em soluções funcionais.
              </p>
              <div className="hero-actions">
                <a href="#projetos" className="button button-primary">
                  Conhecer projetos <ArrowUpRight size={18} />
                </a>
                <a href="#sobre" className="text-link">
                  Sobre mim <ArrowRight size={17} />
                </a>
              </div>
              <div className="hero-socials">
                <a href={profile.github} {...external} aria-label="GitHub de Kaio Amim">
                  <Github size={19} />
                </a>
                <a href={profile.linkedin} {...external} aria-label="LinkedIn de Kaio Amim">
                  <Linkedin size={19} />
                </a>
                <a href={`mailto:${profile.email}`} aria-label="Enviar e-mail a Kaio Amim">
                  <Mail size={19} />
                </a>
                <span className="social-divider" />
                <span>Aplicações completas, do fluxo aos dados</span>
              </div>
            </div>
            <div className="hero-art">
              {showHeroScene ? (
                <Suspense
                  fallback={
                    <div className="scene-skeleton" aria-label="Carregando ilustração 3D" />
                  }
                >
                  <HeroScene paused={isPaused} onReady={() => markLoaded('scene')} />
                </Suspense>
              ) : (
                <div className="scene-skeleton" aria-label="Preparando ilustração 3D" />
              )}
              <button
                className="motion-button icon-button"
                onClick={() => setMotionEnabled(isPaused)}
                aria-label={
                  isPaused ? 'Ativar animações automáticas' : 'Pausar animações automáticas'
                }
                aria-pressed={isPaused}
              >
                {isPaused ? <Play size={15} /> : <Pause size={15} />}
              </button>
            </div>
            <div className="hero-bottom">
              <span>
                <MapPin size={14} /> Barretos, São Paulo · Brasil
              </span>
              <a href="#projetos">
                Explorar projetos <ArrowDown size={15} />
              </a>
              <span className="hero-bottom-note">Desenvolvedor júnior</span>
            </div>
          </section>

          <section
            className="projects-section container section"
            id="projetos"
            aria-labelledby="projects-title"
          >
            <div className="section-heading">
              <div>
                <p className="section-kicker">
                  <span /> Projetos selecionados
                </p>
                <h2 id="projects-title">
                  Projetos publicados<span className="accent">.</span>
                </h2>
              </div>
              <div className="section-heading-aside">
                <p>
                  Aplicações de estoque, finanças, e-commerce e consumo de APIs. Abra cada projeto e
                  veja como foi construído.
                </p>
              </div>
            </div>
            <div className="filter-group" role="group" aria-label="Filtrar projetos">
              {['Todos', 'Full stack', 'Front-end'].map((filter) => (
                <button
                  key={filter}
                  aria-pressed={projectFilter === filter}
                  onClick={() => changeProjectFilter(filter)}
                >
                  {filter}
                  {filter === 'Todos' && <span>{String(projects.length).padStart(2, '0')}</span>}
                </button>
              ))}
            </div>
            <div
              className={`projects-carousel-transition${filterTransitioning ? ' is-changing' : ''}`}
              aria-busy={filterTransitioning}
            >
              <Carousel
                items={visibleProjects}
                reduced={isPaused}
                renderItem={(project) => (
                  <ProjectCard
                    project={project}
                    onDetails={setSelectedProject}
                    onUnavailable={showUnavailableToast}
                    reduced={isPaused}
                  />
                )}
              />
            </div>
          </section>
          <section className="about-section section" id="sobre" aria-labelledby="about-title">
            <div className="container about-grid">
              <div className="about-art portrait-art">
                <img
                  className="about-portrait"
                  src="/kaio-portrait.png"
                  alt="Kaio Amim, de camisa preta e braços cruzados"
                  width="1024"
                  height="1536"
                  loading="lazy"
                />
                <span className="monogram-caption">Barretos, São Paulo</span>
              </div>
              <div className="about-copy">
                <p className="section-kicker">
                  <span /> Sobre mim
                </p>
                <h2 id="about-title">
                  Prazer, sou o<br />
                  Kaio Amim.
                </h2>
                <p>
                  Tenho <strong>20 anos</strong> e sou estudante de{' '}
                  <strong>Sistemas de Informação</strong>, com foco em{' '}
                  <strong>desenvolvimento de software</strong>, especialmente no desenvolvimento
                  Full-Stack. Minha experiência com <strong>suporte e infraestrutura de TI</strong>{' '}
                  me ensinou a entender os problemas antes de buscar soluções, considerando tanto a
                  experiência de quem utiliza uma aplicação quanto seu funcionamento interno.
                </p>
                <p>
                  Atualmente, desenvolvo projetos que integram{' '}
                  <strong>interfaces, APIs, autenticação e bancos de dados</strong>. Trabalho com{' '}
                  <strong>PHP, JavaScript, Node.js, React e MySQL</strong>, buscando construir
                  aplicações funcionais, bem estruturadas e que resolvam problemas reais.
                </p>
                <p className="about-goal">
                  Procuro uma <strong>oportunidade júnior</strong> para contribuir com um time,
                  aprofundar meus conhecimentos e participar da construção de produtos reais.
                </p>
                <a
                  className="button button-outline cv-button"
                  href={profile.resumeUrl}
                  download="Curriculo-Kaio-Amim.pdf"
                >
                  Baixar currículo <Download size={17} />
                </a>
                <span className="cv-note">PDF · Formação, experiência e cursos</span>
              </div>
            </div>
            <div
              className="timeline-section container section"
              id="trajetoria"
              aria-labelledby="timeline-title"
            >
              <div className="section-heading">
                <div>
                  <p className="section-kicker">
                    <span /> Minha trajetória
                  </p>
                  <h2 id="timeline-title">
                    Formação & experiência<span className="accent">.</span>
                  </h2>
                </div>
                <p className="section-description">
                  Formação técnica, graduação em andamento e experiência prática. Desenvolvimento,
                  suporte a usuários e infraestrutura de TI.
                </p>
              </div>
              <div className="timeline-layout">
                <div className="timeline-sidebar">
                  <div className="timeline-filters" role="group" aria-label="Filtrar trajetória">
                    {[
                      ['all', 'Tudo', ArrowRight],
                      ['work', 'Experiência', BriefcaseBusiness],
                      ['education', 'Formação', GraduationCap],
                      ['extracurricular', 'Extracurriculares', Award],
                    ].map(([id, label, Icon]) => (
                      <button
                        key={id}
                        aria-pressed={timelineFilter === id}
                        onClick={() => {
                          setTimelineFilter(id);
                          setTimelineExpanded(false);
                        }}
                      >
                        <Icon size={17} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <TransitionPanel changeKey={`${timelineFilter}-${timelineExpanded}`}>
                  <div className="timeline-list" aria-live="polite">
                    {visibleTimeline.map((item, index) => {
                      const Icon = {
                        work: BriefcaseBusiness,
                        education: GraduationCap,
                        extracurricular: Award,
                      }[item.type];
                      return (
                        <article
                          key={item.title}
                          className="timeline-item"
                          style={{ '--item-delay': `${index * 65}ms` }}
                        >
                          <div className={`timeline-icon ${item.current ? 'current' : ''}`}>
                            <Icon size={17} />
                          </div>
                          <div className="timeline-date">
                            {item.period}
                            {item.current && (
                              <span>{item.type === 'work' ? 'Atualmente' : 'Em andamento'}</span>
                            )}
                          </div>
                          <h3>{item.title}</h3>
                          <span className="timeline-org">{item.organization}</span>
                          <p>{item.description}</p>
                        </article>
                      );
                    })}
                  </div>
                </TransitionPanel>
              </div>
              {filteredTimeline.length > 4 && (
                <button
                  className="timeline-more button button-outline"
                  onClick={() => setTimelineExpanded((value) => !value)}
                >
                  {timelineExpanded
                    ? 'Mostrar menos'
                    : `Mostrar mais (${filteredTimeline.length - 4})`}
                  <ArrowDown size={16} className={timelineExpanded ? 'is-open' : ''} />
                </button>
              )}
            </div>
          </section>
          <Skills reduced={isPaused} />
          <Process />
          <Contact />
        </main>
        <footer className="container site-footer">
          <Brand />
          <span className="footer-signature">
            © {new Date().getFullYear()} Kaio Amim <i>·</i> Desenvolvedor de software
          </span>
          <nav className="legal-links" aria-label="Políticas">
            <a href="/politica-de-privacidade.html">Política de Privacidade</a>
            <a href="/politica-de-cookies.html">Política de Cookies</a>
          </nav>
          <a href="#inicio" className="back-top">
            Voltar ao topo <ArrowUp size={16} />
          </a>
        </footer>
        <ProjectDialog
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onUnavailable={showUnavailableToast}
        />
      </div>
      <div className={`site-toast${toastMessage ? ' is-visible' : ''}`} role="status" aria-live="polite" aria-atomic="true">
        {toastMessage}
      </div>
      <CookieConsent />
      <VLibras />
    </>
  );
}
