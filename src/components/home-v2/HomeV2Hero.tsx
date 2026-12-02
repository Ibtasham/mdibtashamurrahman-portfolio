import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Code2,
  FlaskConical,
  Mail,
  MessageCircle,
  User,
} from 'lucide-react';
import {
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  RESEARCH_MANUSCRIPTS,
  VISUAL_ARCHIVE,
} from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { DESIGN_TOKENS } from '../../styles/designSystem';
import { countExperiencesByStatus } from '../../utils/portfolioFilters';
import {
  HOLOGRAM_PORTRAIT_ASSET,
  requestOpenVirtualGuide,
  resolvePublicAssetUrl,
} from '../../utils/virtualGuide';
import { CvActionBar } from '../ui/CvDownloadActions';
import { HeroPortrait25D } from './HeroPortrait25D';

const QUICK_JUMP_LINKS = [
  { label: '01 About', sectionId: 'about' },
  { label: '02 Projects', sectionId: 'projects' },
  { label: '03 Research', sectionId: 'research' },
  { label: '04 Innovation & 3D', sectionId: 'innovation' },
  { label: '05 Experience', sectionId: 'experience' },
  { label: '06 Awards & Archive', sectionId: 'awards' },
  { label: '07 Skills', sectionId: 'skills' },
] as const;

const SIDE_JOURNEY_RAIL = [
  {
    sectionId: 'about',
    title: 'About Me',
    subtitle: 'Know who I am',
    Icon: User,
  },
  {
    sectionId: 'projects',
    title: 'My Projects',
    subtitle: 'See what I build',
    Icon: Code2,
  },
  {
    sectionId: 'research',
    title: 'Research',
    subtitle: 'Explore my work',
    Icon: FlaskConical,
  },
  {
    sectionId: 'awards',
    title: 'Achievements',
    subtitle: 'My milestones',
    Icon: Award,
  },
  {
    sectionId: 'contact',
    title: "Let's Connect",
    subtitle: 'Start a conversation',
    Icon: Mail,
  },
] as const;

export function HomeV2Hero() {
  const { prefersReducedMotion, shouldReduceMotion } = useMotionPreference();
  const [guideOpen, setGuideOpen] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.guideOpen === 'true',
  );
  const portraitUrl = resolvePublicAssetUrl(HOLOGRAM_PORTRAIT_ASSET);
  const statusCounts = countExperiencesByStatus(EXPERIENCES);

  useEffect(() => {
    const onGuideState = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setGuideOpen(Boolean(detail?.open));
    };
    window.addEventListener('portfolio-virtual-guide:state', onGuideState);
    return () => window.removeEventListener('portfolio-virtual-guide:state', onGuideState);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleOpenGuide = () => {
    requestOpenVirtualGuide();
  };

  const handleStartTourFromHero = () => {
    requestOpenVirtualGuide({ mode: 'tour' });
  };

  const dossierMetrics = [
    {
      label: 'Engineering Systems',
      value: `${PROJECTS.length}`,
      detail: '3 Live Systems',
      sectionId: 'projects',
    },
    {
      label: 'Research Cohort',
      value: `${RESEARCH_MANUSCRIPTS.length}`,
      detail: '3 Draft Studies',
      sectionId: 'research',
    },
    {
      label: 'Documented Roles',
      value: `${EXPERIENCES.length}`,
      detail: `${statusCounts.current} Active · ${statusCounts.former} Former`,
      sectionId: 'experience',
    },
    {
      label: 'Evidence Archive',
      value: `${VISUAL_ARCHIVE.length}`,
      detail: '53 Proof Items',
      sectionId: 'archive',
    },
  ];

  return (
    <section
      id="hero-v2"
      aria-label="Portfolio introduction and key engineering summary"
      className="relative overflow-hidden border-b border-wood-subtle bg-wood-canvas dark:border-[#1e2533] dark:bg-[#090b10]"
    >
      {/* Subtle architectural drafting grid + IPE CAD machinery blueprint layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-55 dark:opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-ipe-machinery opacity-95 dark:opacity-90"
      />

      <div className="relative mx-auto max-w-[1260px] px-5 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-9 lg:pt-9 lg:pb-10">
        {/* Main Editorial Split (6/6): Balanced height pairing Dossier + Interactive 2.5D Holo & Side Rail */}
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Editorial Introduction, Focus, Actions & Grounded Data Strip */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : DESIGN_TOKENS.motion.durationReveal,
              ease: DESIGN_TOKENS.motion.ease,
            }}
            className="min-w-0 space-y-5 lg:col-span-6"
          >
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium tracking-[0.03em] text-blue-700 dark:text-blue-400">
                {PROFILE.academicBase} · Session {PROFILE.session}
              </p>

              <h1 className="font-display text-[2rem] min-[390px]:text-[2.25rem] font-bold leading-[1.06] tracking-[-0.03em] text-wood-ink dark:text-white sm:text-[2.85rem] lg:text-[2.95rem] xl:text-[3.2rem]">
                <span className="block">{PROFILE.shortName}</span>
                <span className="mt-1.5 block text-[1.1rem] sm:text-[1.32rem] font-semibold tracking-[-0.015em] text-blue-700 dark:text-blue-400">
                  Operations Research, Smart Production &amp; Applied ML
                </span>
              </h1>

              <p className="max-w-xl text-sm leading-[1.66] text-wood-walnut dark:text-slate-300 sm:text-[15px]">
                Undergraduate in Industrial &amp; Production Engineering at SUST building
                quantitative manufacturing tools, conformal predictive maintenance studies,
                and offline-ready operational software—backed by structured student governance.
              </p>
            </div>

            {/* Primary & Secondary CTAs + CV Actions */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#1d4ed8] dark:bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#1e40af] dark:hover:bg-[#3b82f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                >
                  <span>Explore Engineering Work</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-wood-default dark:border-[#242c3d] bg-wood-surface/95 dark:bg-[#11151f]/95 px-5 py-2.5 text-sm font-semibold text-wood-ink dark:text-slate-100 transition-colors duration-150 hover:border-blue-600/60 hover:bg-wood-hover dark:hover:border-blue-500/60 dark:hover:bg-[#171c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 cursor-pointer"
                >
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Academic Profile</span>
                </button>
              </div>

              <CvActionBar showPreview layout="row" />
            </div>

            {/* Structured Hairline-Ruled Key Figures Strip */}
            <div
              aria-label="Key portfolio metrics"
              className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-wood-subtle dark:border-[#1e2533] bg-wood-subtle dark:bg-[#1e2533] sm:grid-cols-4"
            >
              {dossierMetrics.map((metric) => (
                <button
                  key={metric.label}
                  type="button"
                  onClick={() => scrollToSection(metric.sectionId)}
                  className="group bg-wood-surface/95 dark:bg-[#11151f]/95 px-3 py-3 text-left transition-colors hover:bg-wood-hover dark:hover:bg-[#171c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 cursor-pointer"
                >
                  <p className="font-mono text-[9.5px] leading-tight text-wood-muted dark:text-slate-400">
                    {metric.label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-tight text-wood-ink dark:text-white tabular-nums group-hover:text-blue-700 dark:group-hover:text-blue-400">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 font-mono text-[9.5px] leading-tight text-wood-muted dark:text-slate-400 whitespace-nowrap">
                    {metric.detail}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Borderless Movable 2.5D Holo Portrait + Side Journey Navigation Rail */}
          <div className="flex min-w-0 flex-col items-center lg:col-span-6">
            <div className="flex w-full flex-col items-center justify-center gap-6 sm:flex-row sm:items-center sm:gap-5 xl:gap-7">
              <HeroPortrait25D
                portraitUrl={portraitUrl}
                ownerName={PROFILE.name}
                onStartTour={handleStartTourFromHero}
              />

              {/* Connected Vertical Section Rail matching architectural hologram aesthetic */}
              <nav
                aria-label="Interactive hero portfolio highlights"
                className="relative flex w-full max-w-[240px] shrink-0 flex-col gap-3.5 sm:w-[186px] sm:pt-10"
              >
                {/* Continuous thin cyan connector stem */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-5 bottom-5 left-[19px] w-[1.5px] bg-gradient-to-b from-sky-400/75 via-blue-500/65 to-sky-400/75 dark:from-cyan-400/70 dark:via-blue-400/60 dark:to-cyan-400/70 sm:top-14"
                />

                {SIDE_JOURNEY_RAIL.map(({ sectionId, title, subtitle, Icon }) => (
                  <button
                    key={sectionId}
                    type="button"
                    onClick={() => scrollToSection(sectionId)}
                    className="group relative flex items-center gap-3 rounded-[10px] pr-2 text-left transition-transform duration-150 hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-cyan-400 cursor-pointer"
                  >
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky-400/55 dark:border-cyan-400/50 bg-wood-surface/95 dark:bg-[#0f172a]/95 text-blue-700 dark:text-cyan-300 shadow-sm transition-colors group-hover:border-blue-600 dark:group-hover:border-cyan-300 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/80">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[13px] font-semibold leading-tight text-wood-ink dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-cyan-300">
                        {title}
                      </span>
                      <span className="mt-0.5 block font-sans text-[11.5px] leading-tight text-wood-muted dark:text-slate-400">
                        {subtitle}
                      </span>
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            {!guideOpen && (
              <button
                type="button"
                data-hero-talk-btn="true"
                onClick={handleOpenGuide}
                aria-label="Talk to Me — open interactive portfolio virtual guide"
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-[10px] border border-wood-default dark:border-[#253047] bg-wood-surface/96 dark:bg-[#11151f]/96 px-4 py-2 text-[12.5px] font-semibold text-wood-ink dark:text-white shadow-sm lg:shadow-lg backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-600 dark:hover:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 lg:fixed lg:right-6 lg:bottom-5 lg:z-30 lg:mt-0 lg:text-[13px] cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>Talk to Me</span>
              </button>
            )}
          </div>
        </div>

        {/* FULL-WIDTH INDEX BAR: Grounded anchor bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-wood-subtle dark:border-[#1e2533] pt-3.5">
          <nav
            aria-label="Quick section jump index"
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            {QUICK_JUMP_LINKS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => scrollToSection(item.sectionId)}
                className="min-h-[36px] sm:min-h-0 py-1 font-mono text-[11px] font-medium text-wood-muted dark:text-slate-400 transition-colors hover:text-blue-700 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-[4px] whitespace-nowrap cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="group inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 py-1 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400 transition-colors hover:text-blue-800 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-[4px] whitespace-nowrap cursor-pointer"
          >
            <span>Scroll to dossier</span>
            <ArrowDown
              className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
