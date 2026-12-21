import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Check,
  Compass,
  Copy,
  Feather,
  Gamepad2,
  GraduationCap,
  Layers,
  Mail,
  Menu,
  Moon,
  Phone,
  PlayCircle,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  CHARACTERS,
  EDUCATION,
  EXPERIENCE,
  GBC_ADDITIONAL_WORKS,
  LANGUAGES,
  PROFILE,
  PROJECTS,
  SKILLS,
  STUDIO,
  WRITINGS,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_VIDEOS,
  type CharacterProfile,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolio';
import { PASTEL_THEME } from './utils/theme';
import { CharacterModal } from './components/CharacterModal';
import { ProjectModal } from './components/ProjectModal';
import { Reveal } from './components/Reveal';
import { ScrollProgressBar } from './components/ScrollMotion';
import { Resn3DShowcase } from './components/Resn3DShowcase';
import { AudioAtmosphereDock } from './components/features/AudioAtmosphereDock';
import { DialoguePlayer } from './components/features/DialoguePlayer';
import { useGamepadNav } from './hooks/useGamepadNav';
import { useKonamiCode } from './hooks/useKonamiCode';
import { useTheme } from './hooks/useTheme';

const PROJECT_FILTERS: Array<'All' | ProjectCategory> = [
  'All',
  'Professional',
  'GBC School',
  'Game Design',
  'Narrative & Worldbuilding',
];

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Videos', href: '#videos' },
  { label: 'Writing', href: '#writing' },
  { label: 'Resume', href: '#resume' },
  { label: 'Contact', href: '#contact' },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [dialogueSampleId, setDialogueSampleId] = useState<'carpe-dino' | 'red-tide'>('carpe-dino');
  const [activeCharId, setActiveCharId] = useState<string>(CHARACTERS[0]?.id ?? '');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const copyEmail = (address: string) => {
    navigator.clipboard?.writeText(address);
    setCopiedEmail(address);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const visibleProjects = useMemo(() => {
    if (activeFilter !== 'All' || showAllProjects) {
      return filteredProjects;
    }
    return filteredProjects.slice(0, 6);
  }, [activeFilter, showAllProjects, filteredProjects]);

  // FLIP (First-Last-Invert-Play) layout transitions for project filtering
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());

  const captureCardPositions = () => {
    const rects = new Map<string, DOMRect>();
    cardRefs.current.forEach((el, id) => {
      rects.set(id, el.getBoundingClientRect());
    });
    prevRectsRef.current = rects;
  };

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || prevRectsRef.current.size === 0) {
      prevRectsRef.current.clear();
      return;
    }

    const prevRects = prevRectsRef.current;
    prevRectsRef.current = new Map();

    cardRefs.current.forEach((el, id) => {
      const first = prevRects.get(id);
      const last = el.getBoundingClientRect();
      el.style.transition = 'none';
      if (first) {
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        }
      } else {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 12px, 0) scale(0.97)';
      }
    });

    requestAnimationFrame(() => {
      cardRefs.current.forEach((el) => {
        el.style.transition =
          'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease-out';
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
        el.style.opacity = '1';
      });
    });
  }, [visibleProjects]);

  const selectedIndex = selectedProject
    ? filteredProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const { isDark, toggleTheme } = useTheme();
  const { crtMode, setCrtMode } = useKonamiCode();

  // Dynamic SEO document title for opened project modals
  useEffect(() => {
    if (selectedProject) {
      document.title = `${selectedProject.title} — Roshan Christy | Game Programmer & Designer Toronto`;
    } else {
      document.title =
        'Roshan Christy — Game Programmer & Game Designer in Toronto | UE5 C++ & Unity';
    }
  }, [selectedProject]);
  const { connectedName, focusedIndex } = useGamepadNav({
    itemCount: visibleProjects.length,
    isModalOpen: Boolean(selectedProject),
    onOpenIndex: (idx) => {
      const target = visibleProjects[idx];
      if (target) setSelectedProject(target);
    },
    onCloseModal: () => setSelectedProject(null),
    onPrevModal: () => {
      if (selectedIndex > 0) setSelectedProject(filteredProjects[selectedIndex - 1]);
    },
    onNextModal: () => {
      if (selectedIndex >= 0 && selectedIndex < filteredProjects.length - 1) {
        setSelectedProject(filteredProjects[selectedIndex + 1]);
      }
    },
  });

  useEffect(() => {
    if (focusedIndex === null) return;
    const p = visibleProjects[focusedIndex];
    if (!p) return;
    const el = cardRefs.current.get(p.id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [focusedIndex, visibleProjects]);

  return (
    <div className={`relative min-h-screen overflow-x-clip text-zinc-950 dark:text-zinc-50 ${crtMode ? 'brightness-95 contrast-110 saturate-125' : ''}`}>
      {crtMode && <div className="crt-scanlines pointer-events-none fixed inset-0 z-50" aria-hidden="true" />}
      <ScrollProgressBar />

      {/* Floating Pill Navigation */}
      <header className="sticky top-3 z-40 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between rounded-full border border-zinc-200/80 bg-[#FAFAFA]/80 px-4 py-2.5 shadow-xs backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#111114]/80">
          <a
            href="#top"
            className="group flex items-center gap-2.5 pl-1"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform duration-300 group-hover:scale-105 dark:bg-white dark:text-zinc-950">
              <Gamepad2 className="h-3.5 w-3.5" />
            </div>
            <span className="font-display text-sm font-semibold tracking-tight text-zinc-950 dark:text-white">
              {PROFILE.name}
            </span>
          </a>

          <nav className="hidden items-center gap-1 md:flex">
            <div className="flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mx-1.5 h-3.5 w-px bg-zinc-200 dark:bg-white/10" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <a
              href={`mailto:${PROFILE.emails[0].address}`}
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white transition duration-200 hover:bg-zinc-800 active:scale-[0.97] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Email Me
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </nav>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-full p-1.5 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="rounded-full p-1.5 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mt-2 rounded-2xl border border-zinc-200/80 bg-[#FAFAFA]/95 p-4 shadow-lg backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#111114]/95 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
                <a
                  href={`mailto:${PROFILE.emails[0].address}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-medium text-white dark:bg-white dark:text-zinc-950"
                >
                  Email Me
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      <main
        id="top"
        className="mx-auto max-w-6xl px-4 sm:px-6"
      >
        {/* Clean Editorial Hero */}
        <section className="relative overflow-hidden pt-16 pb-12 sm:pt-24 sm:pb-16">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="animate-fade-up lg:col-span-7">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600 dark:bg-blue-400" />
                <span>Founder of Ludonode Studios · {PROFILE.location}</span>
              </div>

              <h1 className="mt-5 font-display text-5xl leading-[0.94] font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-7xl lg:text-[5.25rem]">
                {PROFILE.name}
              </h1>
              <p className="mt-4 text-base font-medium text-zinc-700 dark:text-zinc-300 sm:text-xl">
                {PROFILE.title}
              </p>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                {PROFILE.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.97] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Explore Selected Works
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-6 py-3 text-sm font-medium text-zinc-900 backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-zinc-400 active:scale-[0.97] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30"
                >
                  Get in Touch
                </a>
              </div>
            </div>

            <div className="animate-fade-up relative lg:col-span-5" style={{ animationDelay: '120ms' }}>
              <div className="relative flex min-h-[320px] items-center justify-center sm:min-h-[400px]">
                <div className="relative z-10 w-full pointer-events-none">
                  <Resn3DShowcase />
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Typographic Discipline Strip */}
          <div className="mt-14 grid gap-6 border-t border-zinc-200/80 pt-7 dark:border-white/[0.08] sm:grid-cols-3">
            <div>
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
                01 / Discipline
              </span>
              <p className="mt-1 font-display text-base font-semibold text-zinc-950 dark:text-white">
                Writer &amp; Narrative Designer
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                Worldbuilding · Dialogues · Yarn Spinner
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
                02 / Discipline
              </span>
              <p className="mt-1 font-display text-base font-semibold text-zinc-950 dark:text-white">
                Game Designer &amp; Programmer
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                UE 5.8 C++ · Unity 6 C# · Systems
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
                03 / Discipline
              </span>
              <p className="mt-1 font-display text-base font-semibold text-zinc-950 dark:text-white">
                Puzzle Designer
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                Board Puzzles · Rube Goldberg · 170K+ Downloads
              </p>
            </div>
          </div>

          {/* Socials & Quote Row */}
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-zinc-200/80 pt-6 dark:border-white/[0.08] md:flex-row md:items-center">
            <p className="max-w-lg text-xs italic text-zinc-500 dark:text-zinc-400">
              “{PROFILE.tagline}”
            </p>
            <div className="flex flex-wrap gap-3">
              {PROFILE.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  {social.name}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Projects Section: Clean Filterable Grid + Index List */}
        <section id="projects" className="scroll-mt-24 border-t border-zinc-200/80 py-20 sm:py-24 dark:border-white/[0.08]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                01 // Selected Works
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
                Games, Levels &amp; Worlds
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                Commercial mobile escape rooms, George Brown College game jams and capstones,
                original puzzle prototypes, and lore bibles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PROJECT_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                const count =
                  filter === 'All'
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.category === filter).length;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      captureCardPositions();
                      setActiveFilter(filter);
                    }}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition duration-200 active:scale-[0.97] ${
                      isActive
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
                    }`}
                  >
                    {filter} <span className="ml-0.5 opacity-50">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flagship Editorial Showcase (First 2 Projects) */}
          {visibleProjects.length > 0 && (
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {visibleProjects.slice(0, 2).map((project, idx) => {
                const theme = PASTEL_THEME[project.theme];
                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(project.id, el);
                      else cardRefs.current.delete(project.id);
                    }}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border ${theme.border} ${theme.surface} p-7 sm:p-9 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                      focusedIndex === idx ? 'ring-2 ring-blue-600 shadow-lg' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                          {String(idx + 1).padStart(2, '0')} / FEATURED
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {project.category}
                        </span>
                      </div>

                      <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400 sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {project.context}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                        {project.overview}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-5 dark:border-white/[0.06]">
                      <div className="flex flex-wrap gap-1.5">
                        {project.roles.map((role) => (
                          <span
                            key={role}
                            className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                          >
                            {role}
                            <span className="ml-1.5 text-zinc-300 dark:text-zinc-700 last:hidden">·</span>
                          </span>
                        ))}
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}>
                        Explore case
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Interactive Typographic Index List (Remaining Projects) */}
          {visibleProjects.length > 2 && (
            <div className="mt-10 divide-y divide-zinc-200/80 border-y border-zinc-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
              {visibleProjects.slice(2).map((project, sliceIdx) => {
                const idx = sliceIdx + 2;
                const theme = PASTEL_THEME[project.theme];
                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(project.id, el);
                      else cardRefs.current.delete(project.id);
                    }}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className={`group grid cursor-pointer items-center gap-4 py-5 transition-all duration-300 hover:bg-zinc-100/60 focus:outline-none focus:ring-2 focus:ring-blue-600 md:grid-cols-12 md:px-3 dark:hover:bg-white/[0.02] ${
                      focusedIndex === idx ? 'bg-blue-500/5 ring-2 ring-blue-600' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 md:col-span-5">
                      <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="transition-transform duration-300 group-hover:translate-x-1.5">
                        <h3 className="font-display text-lg font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                          {project.title}
                        </h3>
                        <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {project.context}
                        </p>
                      </div>
                    </div>

                    <p className="line-clamp-2 text-sm text-zinc-600 md:col-span-4 dark:text-zinc-400">
                      {project.overview}
                    </p>

                    <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                        {project.category}
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950 dark:group-hover:text-white" />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {activeFilter === 'All' && filteredProjects.length > 6 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllProjects((prev) => !prev)}
                className="rounded-full border border-zinc-200 bg-white px-6 py-2.5 font-mono text-xs font-medium text-zinc-800 transition hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/25"
              >
                {showAllProjects
                  ? 'Show featured (6)'
                  : `Show all ${filteredProjects.length} projects`}
              </button>
            </div>
          )}

          {/* Additional GBC Works Strip */}
          <Reveal className="mt-14">
            <div className="border-t border-zinc-200/80 pt-8 dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-zinc-500" />
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-300">
                    Additional George Brown College Projects
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  Screenwriting, Cartography &amp; Programming
                </span>
              </div>
              <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
                {GBC_ADDITIONAL_WORKS.map((item) => (
                  <div
                    key={item.title}
                    className="border-t border-zinc-200/70 pt-3 dark:border-white/[0.06]"
                  >
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* YouTube Devlogs & Gameplay Videos Section */}
        <section id="videos" className="scroll-mt-24 border-t border-zinc-200/80 py-20 dark:border-white/[0.08]">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <PlayCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  02 // Ludonode Studios · YouTube
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Devlogs &amp; Gameplay
                </h2>
              </div>
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                Visit YouTube Channel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {YOUTUBE_VIDEOS.map((video) => (
              <article key={video.id} className="group">
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-950 transition-transform duration-300 group-hover:-translate-y-1 dark:border-white/[0.08]">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <div className="mt-3.5 flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                      {video.tag}
                    </span>
                    <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold leading-snug text-zinc-950 dark:text-zinc-100">
                      {video.title}
                    </h3>
                  </div>
                  <a
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Watch ${video.title} on YouTube`}
                    className="mt-1 shrink-0 rounded-full border border-zinc-200 p-1.5 text-zinc-500 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/30 dark:hover:text-white"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Character Design Section — Interactive Split Dossier */}
        <section id="characters" className="scroll-mt-24 border-t border-zinc-200/80 py-20 dark:border-white/[0.08]">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <Users className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  04 // Character Design
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Original Character Dossier
                </h2>
              </div>
              <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Select a character to inspect their archetype and dramatic motivation, or open the full profile.
              </p>
            </div>
          </Reveal>

          {(() => {
            const activeChar =
              CHARACTERS.find((c) => c.id === activeCharId) ?? CHARACTERS[0];
            const theme = PASTEL_THEME[activeChar.theme];
            return (
              <div className="mt-10 grid gap-8 lg:grid-cols-12">
                <div className="divide-y divide-zinc-200/80 border-y border-zinc-200/80 lg:col-span-5 dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {CHARACTERS.map((char, idx) => {
                    const isSelected = char.id === activeChar.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        onMouseEnter={() => setActiveCharId(char.id)}
                        onClick={() => setSelectedCharacter(char)}
                        className={`group flex w-full items-center justify-between py-4 text-left transition-all duration-200 ${
                          isSelected ? 'pl-3' : 'hover:pl-2 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <p className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                              {char.name}
                            </p>
                            <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              {char.archetype}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950 dark:group-hover:text-white" />
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white/80 p-8 dark:border-white/[0.08] dark:bg-[#111114]/80">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium ${theme.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                        {activeChar.archetype}
                      </span>
                      <h3 className="mt-5 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        {activeChar.name}
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {activeChar.summary}
                      </p>
                    </div>
                    <div className="mt-8 border-t border-zinc-200/70 pt-5 dark:border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => setSelectedCharacter(activeChar)}
                        className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        Open Full Character Profile
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* Writing & Blog Section — Sticky Left + Interactive Dialogue & Fiction List Right */}
        <section id="writing" className="scroll-mt-24 border-t border-zinc-200/80 py-20 dark:border-white/[0.08]">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <Reveal>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <Feather className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  04 // Writing &amp; Articles
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Articles, Fiction &amp; Dialogue
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Technical game dev essays, short stories, worldbuilding lore, and interactive Yarn Spinner dialogue trees.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a
                    href="https://medium.com/@ludonodestudios"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 font-mono text-xs font-medium text-zinc-800 transition hover:border-zinc-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200"
                  >
                    Medium
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="https://www.wattpad.com/user/ludonodestudios"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 font-mono text-xs font-medium text-zinc-800 transition hover:border-zinc-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200"
                  >
                    Wattpad
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </Reveal>
            </div>

            <div className="space-y-10 lg:col-span-8">
              {/* Interactive Yarn Spinner Dialogue Showcase */}
              <div className="rounded-2xl border border-zinc-200/90 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-[#111114]/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Interactive Branching Dialogue
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDialogueSampleId('carpe-dino')}
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                        dialogueSampleId === 'carpe-dino'
                          ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      Carpe Dino
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialogueSampleId('red-tide')}
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                        dialogueSampleId === 'red-tide'
                          ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                          : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      Red Tide
                    </button>
                  </div>
                </div>
                <DialoguePlayer key={`inline-${dialogueSampleId}`} projectId={dialogueSampleId} />
              </div>

              <div className="divide-y divide-zinc-200/80 border-t border-zinc-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
                {WRITINGS.map((item, idx) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col justify-between gap-4 py-6 transition-all duration-300 hover:pl-2 sm:flex-row sm:items-start"
                  >
                    <div className="max-w-xl">
                      <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                        <span>·</span>
                        <span className="uppercase">{item.kind}</span>
                        <span>·</span>
                        <span>{item.platform}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.summary}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950 dark:group-hover:text-white" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Studio, Education & Career Section — Swiss-Grid Architectural Layout */}
        <section id="resume" className="scroll-mt-24 border-t border-zinc-200/80 py-20 dark:border-white/[0.08]">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Column: Studio + Education + Languages/Certs */}
            <div className="space-y-10 lg:col-span-5">
              <div>
                <span className="font-mono text-[11px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  {STUDIO.brand} · {STUDIO.established}
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {STUDIO.name}
                </h2>
                <p className="mt-3 border-l-2 border-zinc-300 pl-3.5 text-sm italic text-zinc-600 dark:border-white/20 dark:text-zinc-300">
                  “{STUDIO.motto}”
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {STUDIO.mission}
                </p>

                <div className="mt-6 divide-y divide-zinc-200/80 border-y border-zinc-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {STUDIO.services.map((service) => (
                    <div
                      key={service}
                      className="flex items-center gap-2.5 py-2.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      <Compass className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      {service}
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div>
                <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Education
                </h3>
                <div className="mt-4 space-y-4">
                  {EDUCATION.map((edu) => (
                    <div
                      key={`${edu.school}-${edu.degree}`}
                      className="border-l-2 border-zinc-200 pl-4 dark:border-white/10"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {edu.degree}
                        </p>
                        <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                        {edu.school}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {edu.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Languages & Certifications */}
              <div className="space-y-6 border-t border-zinc-200/80 pt-6 dark:border-white/[0.08]">
                <div>
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Languages
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {LANGUAGES.map((lang) => (
                      <span key={lang.name}>
                        <strong className="font-medium text-zinc-950 dark:text-white">{lang.name}</strong> · {lang.proficiency}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Certifications
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {CERTIFICATIONS.map((cert) => (
                      <li
                        key={cert.title}
                        className="flex items-baseline justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400"
                      >
                        <span className="font-medium text-zinc-950 dark:text-zinc-200">
                          {cert.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                          {cert.issuer}
                          {cert.date ? ` · ${cert.date}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Column: Career Timeline + Typographic Skills */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Briefcase className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                06 // Experience &amp; Skills
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Career Timeline
              </h2>

              <div className="mt-8 space-y-6 border-l border-zinc-200/90 pl-6 dark:border-white/10">
                {EXPERIENCE.map((exp) => (
                  <div key={`${exp.organization}-${exp.period}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#FAFAFA] bg-zinc-950 dark:border-[#09090B] dark:bg-white"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                        {exp.role}
                      </h3>
                      <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {exp.organization} · {exp.location}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {exp.highlights}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clean Typographic Skills Matrix */}
              <div className="mt-12 grid gap-8 border-t border-zinc-200/80 pt-8 sm:grid-cols-3 dark:border-white/[0.08]">
                {SKILLS.map((group) => (
                  <div key={group.group}>
                    <h3 className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                      {group.group}
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {group.items.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Oversized Editorial Contact Section */}
        <section id="contact" className="scroll-mt-24 border-t border-zinc-200/80 py-20 sm:py-24 dark:border-white/[0.08]">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <span className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                07 // Contact
              </span>
              <h2 className="mt-3 font-display text-4xl leading-[1.02] font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
                Let&apos;s build a world together.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                Available for Narrative Design, Game &amp; Puzzle Design, Screenwriting, and
                French/English Localization collaborations.
              </p>
            </div>

            <div className="divide-y divide-zinc-200/80 border-y border-zinc-200/80 md:col-span-6 dark:divide-white/[0.08] dark:border-white/[0.08]">
              {PROFILE.emails.map((email) => (
                <div
                  key={email.address}
                  className="flex items-center justify-between gap-2 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100"
                >
                  <a
                    href={`mailto:${email.address}`}
                    className="flex min-w-0 items-center gap-3 truncate transition hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-zinc-400" />
                    <span className="truncate">
                      <span className="mr-2.5 font-mono text-[10px] font-semibold text-zinc-400 uppercase dark:text-zinc-500">
                        {email.label}
                      </span>
                      {email.address}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyEmail(email.address)}
                    aria-label={`Copy ${email.address}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white"
                  >
                    {copiedEmail === email.address ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              ))}

              <a
                href={`tel:${PROFILE.phone.replace(/[^0-9+]/g, '')}`}
                className="flex items-center justify-between py-4 text-sm font-medium text-zinc-900 transition hover:text-blue-600 dark:text-zinc-200 dark:hover:text-blue-400"
              >
                <span className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  {PROFILE.phone}
                </span>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">Toronto, ON</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-zinc-200/80 py-8 dark:border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 font-mono text-[11px] text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} · {STUDIO.name}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {PROFILE.socials.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-zinc-950 dark:hover:text-white"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed right-5 bottom-5 z-30 rounded-full border border-zinc-200 bg-white/90 p-3 text-zinc-700 shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-zinc-950 hover:text-white dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:bg-white dark:hover:text-zinc-950"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <AudioAtmosphereDock />

      {connectedName && (
        <div className="fixed right-5 bottom-18 z-40 rounded-full border border-sky-400/50 bg-slate-900/95 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-sky-300 shadow-lg">
          🎮 {connectedName} · D-Pad / ✕ Open / ○ Close
        </div>
      )}

      {crtMode && (
        <button
          type="button"
          onClick={() => setCrtMode(false)}
          className="fixed top-20 right-4 z-50 rounded-full border border-emerald-400 bg-slate-950 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300 shadow-lg"
        >
          CRT 8-BIT MODE ON · Click to Exit
        </button>
      )}

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPrev={
          selectedIndex > 0
            ? () => setSelectedProject(filteredProjects[selectedIndex - 1])
            : undefined
        }
        onNext={
          selectedIndex >= 0 && selectedIndex < filteredProjects.length - 1
            ? () => setSelectedProject(filteredProjects[selectedIndex + 1])
            : undefined
        }
      />

      <CharacterModal
        character={selectedCharacter}
        onClose={() => setSelectedCharacter(null)}
        onPrev={
          selectedCharacter && CHARACTERS.findIndex((c) => c.id === selectedCharacter.id) > 0
            ? () =>
                setSelectedCharacter(
                  CHARACTERS[CHARACTERS.findIndex((c) => c.id === selectedCharacter.id) - 1]
                )
            : undefined
        }
        onNext={
          selectedCharacter &&
          CHARACTERS.findIndex((c) => c.id === selectedCharacter.id) < CHARACTERS.length - 1
            ? () =>
                setSelectedCharacter(
                  CHARACTERS[CHARACTERS.findIndex((c) => c.id === selectedCharacter.id) + 1]
                )
            : undefined
        }
      />
    </div>
  );
}
