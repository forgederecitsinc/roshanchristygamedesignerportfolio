import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Compass,
  Copy,
  Feather,
  Gamepad2,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  PlayCircle,
  Sparkles,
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
import { GameDevBackdrop } from './components/GameDevBackdrop';
import { CharacterModal } from './components/CharacterModal';
import { ProjectModal } from './components/ProjectModal';
import { Reveal } from './components/Reveal';
import { ScrollParallax, ScrollProgressBar, ScrollScrub3D } from './components/ScrollMotion';
import { DualSenseScrollPointer } from './components/DualSenseScrollPointer';
import { DualSensePlayground } from './components/DualSensePlayground';
import { HeroNavMeshCanvas } from './components/HeroNavMeshCanvas';
import { Resn3DShowcase } from './components/Resn3DShowcase';
import { Card3DTilt } from './components/Card3DTilt';
import { ProfessionalPage } from './pages/ProfessionalPage';
import { SchoolPage } from './pages/SchoolPage';
import { AudioAtmosphereDock } from './components/features/AudioAtmosphereDock';
import { DialoguePlayer } from './components/features/DialoguePlayer';
import { useGamepadNav } from './hooks/useGamepadNav';
import { useKonamiCode } from './hooks/useKonamiCode';
import { TOUR_STOPS, useRecruiterTour } from './hooks/useRecruiterTour';
import { useTheme } from './hooks/useTheme';

const TECH_TAGS = [
  'All Tech',
  'Unreal 5.8 / C++',
  'Unity 6 / C#',
  'AI / StateTree',
  'Networking',
  'Narrative / Yarn',
  'Puzzle Design',
] as const;
type TechTag = (typeof TECH_TAGS)[number];

const RECRUITER_FLAGSHIP_IDS = new Set(['live-wire', 'trap-rooms', 'grim-of-legacy']);

function projectMatchesTech(p: ProjectItem, tech: TechTag): boolean {
  if (tech === 'All Tech') return true;
  const hay = `${p.context} ${p.overview} ${p.contributions.join(' ')} ${p.roles.join(' ')}`.toLowerCase();
  if (tech === 'Unreal 5.8 / C++') return hay.includes('unreal') || hay.includes('c++');
  if (tech === 'Unity 6 / C#') return hay.includes('unity') || hay.includes('c#');
  if (tech === 'AI / StateTree') return hay.includes('statetree') || hay.includes('navmesh') || hay.includes('ai');
  if (tech === 'Networking') return hay.includes('multiplayer') || hay.includes('server') || hay.includes('tcp');
  if (tech === 'Narrative / Yarn') return hay.includes('narrative') || hay.includes('yarn') || hay.includes('story');
  if (tech === 'Puzzle Design') return hay.includes('puzzle') || hay.includes('escape');
  return true;
}

type PageRoute = 'home' | 'professional' | 'school';

function getRouteFromHash(): PageRoute {
  const hash = window.location.hash;
  if (hash === '#/professional') return 'professional';
  if (hash === '#/school') return 'school';
  return 'home';
}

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
  { label: 'Articles', href: '#articles' },
  { label: 'Characters', href: '#characters' },
  { label: 'Writing', href: '#writing' },
  { label: 'Studio & Resume', href: '#resume' },
  { label: 'Contact', href: '#contact' },
];

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => getRouteFromHash());
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');
  const [activeTech, setActiveTech] = useState<TechTag>('All Tech');
  const [recruiterTour, setRecruiterTour] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [dialogueSampleId, setDialogueSampleId] = useState<'carpe-dino' | 'red-tide'>('carpe-dino');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Roshan Christy — Game Designer, Game Writer & Puzzle Designer | Ludonode Studios',
      professional: 'Professional Work — Roshan Christy | Ludonode Studios',
      school: 'School & Game Jam Projects — Roshan Christy | George Brown Polytechnic',
    };
    document.title = titles[route];
  }, [route]);

  useEffect(() => {
    const handleHashChange = () => setRoute(getRouteFromHash());
    const handleScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const copyEmail = (address: string) => {
    navigator.clipboard?.writeText(address);
    setCopiedEmail(address);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const navigateTo = (nextRoute: PageRoute) => {
    const hashMap: Record<PageRoute, string> = {
      home: '#/',
      professional: '#/professional',
      school: '#/school',
    };
    window.location.hash = hashMap[nextRoute];
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProjects = useMemo(() => {
    let list = PROJECTS;
    if (recruiterTour) {
      return list.filter((p) => RECRUITER_FLAGSHIP_IDS.has(p.id));
    }
    if (activeFilter !== 'All') {
      list = list.filter((p) => p.category === activeFilter);
    }
    if (activeTech !== 'All Tech') {
      list = list.filter((p) => projectMatchesTech(p, activeTech));
    }
    return list;
  }, [activeFilter, activeTech, recruiterTour]);

  const visibleProjects = useMemo(() => {
    if (recruiterTour || activeFilter !== 'All' || activeTech !== 'All Tech' || showAllProjects) {
      return filteredProjects;
    }
    return filteredProjects.slice(0, 6);
  }, [recruiterTour, activeFilter, activeTech, showAllProjects, filteredProjects]);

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

  // Dynamic SEO document title for routes and opened project modals
  useEffect(() => {
    if (selectedProject) {
      document.title = `${selectedProject.title} — Roshan Christy | Game Programmer & Designer Toronto`;
    } else if (route === 'professional') {
      document.title = 'Professional Work — Roshan Christy | Game Programmer & Designer Toronto';
    } else if (route === 'school') {
      document.title = 'GBC Game Programming & Design Projects — Roshan Christy | Toronto';
    } else {
      document.title =
        'Roshan Christy — Game Programmer & Game Designer in Toronto | UE5 C++ & Unity';
    }
  }, [selectedProject, route]);
  const stopTour = useCallback(() => setRecruiterTour(false), []);
  const { secondsLeft, stopIndex, currentStop, progressPct } = useRecruiterTour(
    recruiterTour,
    stopTour
  );

  const toggleTour = () => {
    if (!recruiterTour) {
      if (route !== 'home') navigateTo('home');
      setSelectedProject(null);
      setMobileMenuOpen(false);
    }
    captureCardPositions();
    setRecruiterTour((prev) => !prev);
  };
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
      <div className="film-grain pointer-events-none fixed inset-0 z-50 opacity-[0.018]" aria-hidden="true" />
      {crtMode && <div className="crt-scanlines pointer-events-none fixed inset-0 z-50" aria-hidden="true" />}
      <ScrollProgressBar />
      <DualSenseScrollPointer />
      <GameDevBackdrop />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#09090B]/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="group flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900 transition group-hover:border-zinc-400 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100 dark:group-hover:border-white/25">
              <Gamepad2 className="h-4 w-4" />
            </div>
            <div>
              <span className="block font-display text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                {PROFILE.name}
              </span>
              <span className="block font-mono text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                Ludonode Studios · Toronto
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-5 md:flex">
            <div className={`flex items-center gap-5 ${recruiterTour ? 'pointer-events-none opacity-45' : ''}`}>
              <button
                type="button"
                onClick={() => navigateTo('professional')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  route === 'professional'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                Professional
              </button>
              <button
                type="button"
                onClick={() => navigateTo('school')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  route === 'school'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                School
              </button>
              {route === 'home' ? (
                NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-xs font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  >
                    {item.label}
                  </a>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="text-xs font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Overview
                </button>
              )}
            </div>
            <div className="h-4 w-px bg-zinc-200 dark:bg-white/10" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleTour}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition ${
                recruiterTour
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:text-white'
              }`}
            >
              {recruiterTour ? `Stop (${secondsLeft}s)` : '30s Tour'}
            </button>
            <a
              href={`mailto:${PROFILE.emails[0].address}`}
              className={`inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white transition duration-200 hover:bg-zinc-800 active:scale-[0.97] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 ${
                recruiterTour ? 'pointer-events-none opacity-45' : ''
              }`}
            >
              Get in Touch
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-zinc-200/80 bg-[#FAFAFA] px-4 py-4 dark:border-white/[0.08] dark:bg-[#09090B] md:hidden">
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/5"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => navigateTo('professional')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/5"
              >
                Professional
              </button>
              <button
                type="button"
                onClick={() => navigateTo('school')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/5"
              >
                School Projects
              </button>
              {route === 'home' &&
                NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5"
                  >
                    {item.label}
                  </a>
                ))}
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-3 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={toggleTour}
                  className={`flex-1 rounded-full px-3.5 py-2 font-mono text-xs font-medium transition ${
                    recruiterTour
                      ? 'bg-blue-600 text-white'
                      : 'border border-zinc-200 bg-white text-zinc-800 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200'
                  }`}
                >
                  {recruiterTour ? `Stop (${secondsLeft}s)` : '30s Tour'}
                </button>
                <a
                  href={`mailto:${PROFILE.emails[0].address}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-xs font-medium text-white dark:bg-white dark:text-zinc-950"
                >
                  Get in Touch
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {route === 'professional' ? (
        <ProfessionalPage onNavigate={navigateTo} onSelectProject={setSelectedProject} />
      ) : route === 'school' ? (
        <SchoolPage onNavigate={navigateTo} onSelectProject={setSelectedProject} />
      ) : (
        <main
          id="top"
          className={`mx-auto max-w-6xl px-4 sm:px-6 ${recruiterTour ? 'pointer-events-none select-none' : ''}`}
        >
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 sm:py-24">
          <HeroNavMeshCanvas />
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="animate-fade-up lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1 font-mono text-[11px] font-medium tracking-wide text-zinc-600 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600 dark:bg-blue-400" />
                <MapPin className="h-3 w-3 text-zinc-400" />
                <span>Founder of Ludonode Studios · {PROFILE.location}</span>
              </div>

              <h1 className="mt-6 font-display text-5xl leading-[0.98] font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-6xl lg:text-[4.5rem]">
                {PROFILE.name}
              </h1>
              <p className="mt-3 text-base font-medium text-zinc-600 dark:text-zinc-300 sm:text-lg">
                {PROFILE.title}
              </p>

              {/* Minimal Architectural Discipline Index */}
              <div className="mt-7 divide-y divide-zinc-200/80 border-y border-zinc-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                  <span className="font-mono text-xs font-semibold tracking-widest text-zinc-950 uppercase dark:text-white">
                    <span className="mr-2.5 text-zinc-400 dark:text-zinc-500">01</span>
                    Writer
                  </span>
                  <span className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Narrative Designer · Worldbuilding · Dialogues
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                  <span className="font-mono text-xs font-semibold tracking-widest text-zinc-950 uppercase dark:text-white">
                    <span className="mr-2.5 text-zinc-400 dark:text-zinc-500">02</span>
                    Game Designer
                  </span>
                  <span className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Mechanics · Economy · Systems Design
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                  <span className="font-mono text-xs font-semibold tracking-widest text-zinc-950 uppercase dark:text-white">
                    <span className="mr-2.5 text-zinc-400 dark:text-zinc-500">03</span>
                    Puzzle Designer
                  </span>
                  <span className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Board Puzzles · Rube Goldberg · Structural
                  </span>
                </div>
              </div>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {PROFILE.subheadline}
              </p>

              <blockquote className="mt-6 border-l-2 border-zinc-300 pl-4 text-sm leading-relaxed italic text-zinc-700 dark:border-white/20 dark:text-zinc-300 sm:text-base">
                “{PROFILE.tagline}”
              </blockquote>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.97] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Explore Projects
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-6 py-3 text-sm font-medium text-zinc-900 transition duration-200 hover:-translate-y-0.5 hover:border-zinc-400 active:scale-[0.97] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/30 dark:hover:bg-white/[0.08]"
                >
                  Contact &amp; Socials
                </a>
              </div>

              <div className="mt-7 flex flex-wrap gap-2">
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-200/90 bg-white/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 transition hover:-translate-y-0.5 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white"
                  >
                    {social.name}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>

            <div className="animate-fade-up lg:col-span-5" style={{ animationDelay: '120ms' }}>
              <ScrollParallax offsetY={-20} scaleFrom={0.98} tiltDeg={2.5}>
                <div className="space-y-3 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/90 p-3.5 shadow-sm backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#111114]/90 dark:shadow-none">
                  <Resn3DShowcase />
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex min-h-[72px] flex-col items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 text-center transition hover:border-zinc-300 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15">
                      <Gamepad2 className="mx-auto h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                      <p className="mt-1.5 font-mono text-[10px] font-medium tracking-tight text-zinc-600 dark:text-zinc-400">
                        Shipped Mobile
                      </p>
                    </div>
                    <div className="flex min-h-[72px] flex-col items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 text-center transition hover:border-zinc-300 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15">
                      <GraduationCap className="mx-auto h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                      <p className="mt-1.5 font-mono text-[10px] font-medium tracking-tight text-zinc-600 dark:text-zinc-400">
                        GBC Game Design
                      </p>
                    </div>
                    <div className="flex min-h-[72px] flex-col items-center justify-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 text-center transition hover:border-zinc-300 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15">
                      <Sparkles className="mx-auto h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                      <p className="mt-1.5 font-mono text-[10px] font-medium tracking-tight text-zinc-600 dark:text-zinc-400">
                        Ludonode Studios
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollParallax>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                01 // Selected Works
              </span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Games, Levels &amp; Narrative Worlds
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                Commercial mobile escape rooms, George Brown College game jams and capstones,
                original puzzle prototypes, and lore bibles. Click any card for full details.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTour}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition ${
                  recruiterTour
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/25'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {recruiterTour ? `Stop (${secondsLeft}s)` : '30s Tour'}
              </button>
              {PROJECT_FILTERS.map((filter) => {
                const isActive = !recruiterTour && activeFilter === filter;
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
                      setRecruiterTour(false);
                      setActiveFilter(filter);
                    }}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition duration-200 active:scale-[0.97] ${
                      isActive
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-white'
                    }`}
                  >
                    {filter} <span className="ml-0.5 opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tech Stack & System Dependency Matrix */}
          {!recruiterTour && (
            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 font-mono text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                Stack:
              </span>
              {TECH_TAGS.map((tag) => {
                const active = activeTech === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      captureCardPositions();
                      setActiveTech(tag);
                    }}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium transition ${
                      active
                        ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-white'
                        : 'border border-zinc-200/80 bg-white/70 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          )}

          {recruiterTour && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-zinc-800 dark:border-blue-500/30 dark:bg-blue-950/20 dark:text-zinc-200">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                  30-Second Recruiter Highlights · Flagship 3
                </p>
                <p className="mt-1 text-zinc-600 dark:text-zinc-300">
                  Core Stack: <strong>UE 5.8 (C++ / StateTree)</strong> · <strong>Unity 6 (C# / URP / Netcode)</strong> · <strong>170K+ Shipped Mobile Downloads</strong>.
                </p>
              </div>
              <a
                href="#resume"
                className="rounded-full bg-zinc-950 px-4 py-1.5 font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Jump to Experience &amp; Resume
              </a>
            </div>
          )}

          <ScrollParallax offsetY={24} scaleFrom={0.96} tiltDeg={3}>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project, idx) => {
                const theme = PASTEL_THEME[project.theme];
                const origin = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'center';
                return (
                  <ScrollScrub3D key={project.id} origin={origin} className="h-full">
                    <Card3DTilt className="h-full">
                      <article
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
                        className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border ${theme.border} ${theme.surface} p-6 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                          focusedIndex === idx ? 'ring-2 ring-blue-600 shadow-lg' : ''
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                              {project.category}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>

                          <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                            {project.title}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                            {project.context}
                          </p>
                          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {project.overview}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-white/[0.06]">
                          <div className="flex flex-wrap gap-1.5">
                            {project.roles.map((role) => (
                              <span
                                key={role}
                                className="rounded-md border border-zinc-200/70 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-zinc-300"
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                          <span
                            className={`mt-3.5 inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}
                          >
                            View case details
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </article>
                    </Card3DTilt>
                  </ScrollScrub3D>
                );
              })}
            </div>
          </ScrollParallax>

          {activeFilter === 'All' && filteredProjects.length > 6 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllProjects((prev) => !prev)}
                className="rounded-full border border-zinc-200 bg-white px-6 py-2.5 font-mono text-xs font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/25 dark:hover:bg-white/[0.08]"
              >
                {showAllProjects
                  ? 'Show featured (6)'
                  : `Show all ${filteredProjects.length} projects`}
              </button>
            </div>
          )}

          {/* Additional GBC Works Strip */}
          <Reveal className="mt-10">
            <div className="rounded-2xl border border-zinc-200/90 bg-white/80 p-6 dark:border-white/[0.08] dark:bg-[#111114]/80">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                    Additional George Brown College Projects
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  Screenwriting, Cartography &amp; Programming
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {GBC_ADDITIONAL_WORKS.map((item) => (
                  <div
                    key={item.title}
                    className="flex h-full flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15"
                  >
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* Interactive DualSense Haptics & Audio Lab */}
        <div id="dualsense" className="scroll-mt-20">
          <ScrollScrub3D portalWipe>
            <DualSensePlayground />
          </ScrollScrub3D>
        </div>

        {/* YouTube Devlogs & Gameplay Videos Section */}
        <section id="videos" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <PlayCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  02 // Ludonode Studios · YouTube
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Devlogs &amp; Gameplay Videos
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                  Unreal Engine 5.8 C++ gameplay demos, AI StateTree &amp; pathfinding breakdowns,
                  and Unity 2D/6 devlogs from my YouTube channel.
                </p>
              </div>
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                Visit YouTube Channel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {YOUTUBE_VIDEOS.map((video) => {
              const theme = PASTEL_THEME[video.theme];
              return (
                <article
                  key={video.id}
                  className={`group flex flex-col justify-between overflow-hidden rounded-2xl border ${theme.border} ${theme.surface} transition duration-300 hover:-translate-y-1`}
                >
                  <div className="aspect-video w-full bg-zinc-950">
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
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                        {video.tag}
                      </span>
                      <h3 className="mt-3 line-clamp-2 font-display text-base font-semibold leading-snug text-zinc-950 dark:text-zinc-100">
                        {video.title}
                      </h3>
                    </div>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-3.5 inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}
                    >
                      Watch on YouTube
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Game Dev Medium Articles Section */}
        <section id="articles" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  03 // Ludonode Studios · Medium
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Game Dev Articles &amp; Technical Breakdowns
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                  Deep-dive essays on DirectX 12 scene architecture, emergent gameplay systems,
                  physics-driven character weight, and level design published on Medium.
                </p>
              </div>
              <a
                href="https://medium.com/@ludonodestudios"
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-xs font-medium text-zinc-900 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:border-white/30"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Follow on Medium
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WRITINGS.filter((w) => w.platform === 'Medium').map((article, idx) => {
              const theme = PASTEL_THEME[article.theme];
              const origin = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'center';
              return (
                <ScrollScrub3D key={article.id} origin={origin} className="h-full">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`group flex h-full flex-col justify-between rounded-2xl border ${theme.border} ${theme.surface} p-6 transition duration-300 hover:-translate-y-1`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {article.kind}
                        </span>
                        <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase dark:text-zinc-500">
                          Medium
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                        {article.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {article.summary}
                      </p>
                    </div>
                    <span
                      className={`mt-5 inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}
                    >
                      Read Full Article
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </ScrollScrub3D>
              );
            })}
          </div>
        </section>

        {/* Character Design Section */}
        <section id="characters" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <Reveal>
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                <Users className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                04 // Character Design
              </span>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                Original Character Profiles
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                Five complete character concepts built with personality profiles, narrative
                archetypes, and dramatic motivations.
              </p>
            </div>
          </Reveal>

          <ScrollParallax offsetY={24} scaleFrom={0.96} tiltDeg={3}>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CHARACTERS.map((char, idx) => {
                const theme = PASTEL_THEME[char.theme];
                const origin = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'center';
                return (
                  <ScrollScrub3D key={char.id} origin={origin} className="h-full">
                    <article
                      onClick={() => setSelectedCharacter(char)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedCharacter(char);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border ${theme.border} ${theme.surface} p-6 transition duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600`}
                    >
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {char.archetype}
                        </span>
                        <h3 className="mt-4 font-display text-xl font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                          {char.name}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {char.summary}
                        </p>
                      </div>
                      <span
                        className={`mt-5 inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}
                      >
                        View character profile
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </article>
                  </ScrollScrub3D>
                );
              })}
            </div>
          </ScrollParallax>
        </section>

        {/* Writing & Blog Section */}
        <section id="writing" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  <Feather className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  05 // Short Stories &amp; Essays
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                  Fiction &amp; Game Design Writing
                </h2>
              </div>
              <div className="flex gap-2">
                <a
                  href="https://medium.com/@ludonodestudios"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition hover:border-zinc-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/30"
                >
                  Medium
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://www.wattpad.com/user/ludonodestudios"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition hover:border-zinc-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/30"
                >
                  Wattpad
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* On-Page Interactive Yarn Spinner Dialogue Showcase */}
          <div className="mt-8 rounded-2xl border border-zinc-200/90 bg-white/90 p-5 dark:border-white/[0.08] dark:bg-[#111114]/90">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
                Interactive Branching Dialogue Showcase
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setDialogueSampleId('carpe-dino')}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
                    dialogueSampleId === 'carpe-dino'
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08]'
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
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  Red Tide
                </button>
              </div>
            </div>
            <DialoguePlayer key={`inline-${dialogueSampleId}`} projectId={dialogueSampleId} />
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WRITINGS.filter((item) => item.platform !== 'Medium').map((item, idx) => {
              const theme = PASTEL_THEME[item.theme];
              const origin = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'center';
              return (
                <ScrollScrub3D key={item.id} origin={origin} className="h-full">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`group flex h-full flex-col justify-between rounded-2xl border ${theme.border} ${theme.surface} p-6 transition duration-300 hover:-translate-y-1`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} />
                          {item.kind}
                        </span>
                        <span className="font-mono text-[10px] font-medium text-zinc-400 uppercase dark:text-zinc-500">
                          {item.platform}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.summary}
                      </p>
                    </div>
                    <span
                      className={`mt-5 inline-flex items-center gap-1 text-xs font-medium ${theme.accentText}`}
                    >
                      Read on {item.platform}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </ScrollScrub3D>
              );
            })}
          </div>
        </section>

        {/* Business & Resume Section */}
        <section id="resume" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Studio Card */}
            <div className="lg:col-span-5">
              <ScrollParallax offsetY={20} offsetX={-8} scaleFrom={0.96} tiltDeg={2.5} yawDeg={-2}>
                <div className="rounded-2xl border border-zinc-200/90 bg-white/90 p-7 dark:border-white/[0.08] dark:bg-[#111114]/90">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-white">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                        {STUDIO.brand}
                      </span>
                      <h2 className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
                        {STUDIO.name}
                      </h2>
                    </div>
                  </div>

                  <p className="mt-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {STUDIO.established}
                  </p>
                  <p className="mt-3 border-l-2 border-zinc-300 pl-3 text-sm italic text-zinc-700 dark:border-white/20 dark:text-zinc-300">
                    “{STUDIO.motto}”
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {STUDIO.mission}
                  </p>

                  <div className="mt-6 space-y-2">
                    <h3 className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                      Studio Services
                    </h3>
                    {STUDIO.services.map((service) => (
                      <div
                        key={service}
                        className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 text-xs font-medium text-zinc-800 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-zinc-200"
                      >
                        <Compass className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                        {service}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education */}
                <div className="mt-6 rounded-2xl border border-zinc-200/90 bg-white/90 p-6 dark:border-white/[0.08] dark:bg-[#111114]/90">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                        Education
                      </h3>
                      <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        Academic Credentials &amp; Training
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {EDUCATION.map((edu) => (
                      <div
                        key={`${edu.school}-${edu.degree}`}
                        className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-1">
                          <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                            {edu.degree}
                          </p>
                          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                            {edu.period}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          {edu.school}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {edu.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollParallax>

              {/* Languages & Certifications */}
              <div className="mt-6 rounded-2xl border border-zinc-200/90 bg-white/90 p-6 dark:border-white/[0.08] dark:bg-[#111114]/90">
                <h3 className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Languages
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {LANGUAGES.map((lang) => (
                    <span
                      key={lang.name}
                      className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300"
                    >
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {lang.name}
                      </span>{' '}
                      · {lang.proficiency}
                    </span>
                  ))}
                </div>

                <h3 className="mt-6 font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  Licenses &amp; Certifications
                </h3>
                <ul className="mt-3 space-y-2">
                  {CERTIFICATIONS.map((cert) => (
                    <li
                      key={cert.title}
                      className="flex items-baseline justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400"
                    >
                      <span className="font-medium text-zinc-950 dark:text-zinc-200">
                        {cert.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-500 dark:text-zinc-500">
                        {cert.issuer}
                        {cert.date ? ` · ${cert.date}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Experience & Skills */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2">
                <Briefcase className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  06 // Experience &amp; Skills
                </span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Career Timeline
              </h2>

              <div className="mt-6 space-y-3.5">
                {EXPERIENCE.map((exp) => {
                  const theme = PASTEL_THEME[exp.theme];
                  return (
                    <div
                      key={`${exp.organization}-${exp.period}`}
                      className={`rounded-2xl border ${theme.border} ${theme.surface} p-5 transition`}
                    >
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
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {exp.highlights}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Skills */}
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {SKILLS.map((group) => {
                  const theme = PASTEL_THEME[group.theme];
                  return (
                    <div
                      key={group.group}
                      className={`rounded-2xl border ${theme.border} ${theme.surface} p-4`}
                    >
                      <h3 className="font-mono text-[10px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                        {group.group}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {group.items.map((skill) => (
                          <span
                            key={skill}
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${theme.badge}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="scroll-mt-20 border-t border-zinc-200/80 py-16 dark:border-white/[0.08] sm:py-20">
          <div className="rounded-2xl border border-zinc-200/90 bg-white/90 p-8 dark:border-white/[0.08] dark:bg-[#111114]/90 sm:p-12">
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <div>
                <span className="font-mono text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                  07 // Contact
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                  Let&apos;s build a world together
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                  Available for Narrative Design, Game &amp; Puzzle Design, Screenwriting, and
                  French/English Localization collaborations.
                </p>
              </div>

              <div className="space-y-3">
                {PROFILE.emails.map((email) => (
                  <div
                    key={email.address}
                    className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-100"
                  >
                    <a
                      href={`mailto:${email.address}`}
                      className="flex min-w-0 items-center gap-2.5 truncate transition hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
                      <span className="truncate">
                        <span className="mr-2 font-mono text-[10px] font-semibold text-zinc-500 uppercase dark:text-zinc-400">
                          {email.label}
                        </span>
                        {email.address}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => copyEmail(email.address)}
                      aria-label={`Copy ${email.address}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      {copiedEmail === email.address ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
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
                  className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 text-sm font-medium text-zinc-900 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-200 dark:hover:border-white/20"
                >
                  <span className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    {PROFILE.phone}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">Toronto, ON</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-[#FAFAFA] py-8 dark:border-white/[0.08] dark:bg-[#09090B]">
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

      {recruiterTour && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-[#0070D1]/50 bg-slate-950/95 p-3.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
                Guided Tour · Stop {stopIndex + 1}/{TOUR_STOPS.length}
              </p>
              <p className="text-xs font-semibold text-white">{currentStop.label}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-sky-300">
                {secondsLeft}s
              </span>
              <button
                type="button"
                onClick={toggleTour}
                className="rounded-full bg-[#0070D1] px-3 py-1 text-xs font-semibold text-white hover:bg-[#005BB5]"
              >
                Stop Tour
              </button>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-sky-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-slate-400">
            Navigation locked during tour · Stops automatically at 0s or click Stop Tour
          </p>
        </div>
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
