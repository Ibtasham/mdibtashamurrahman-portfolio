import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  ExternalLink,
  Layers,
  LayoutGrid,
  Search,
  Table2,
} from 'lucide-react';
import { PROJECTS } from '../../data/portfolio';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { DESIGN_TOKENS } from '../../styles/designSystem';
import type { ProjectEntry } from '../../types/portfolio';
import {
  PROJECT_CATEGORIES,
  countProjectsByCategory,
  filterProjects,
  type ProjectCategoryFilter,
} from '../../utils/portfolioFilters';
import { EngineeringMiniLab } from '../projects/EngineeringMiniLab';
import { FeaturedProjectVisual } from '../projects/FeaturedProjectVisual';
import { ExternalLinkButton, LinkButton } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { ScrollRevealItem } from '../ui/ScrollRevealItem';
import { SectionHeading } from '../ui/SectionHeading';
import { SurfaceCard } from '../ui/SurfaceCard';

interface ProjectsSectionProps {
  expanded?: boolean;
}

const FILTER_OPTIONS: ProjectCategoryFilter[] = ['All', ...PROJECT_CATEGORIES];

function getStageStatusMeta(stage: ProjectEntry['developmentStage']) {
  switch (stage) {
    case 'Active Prototype':
      return {
        glyph: '●',
        className: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Research Prototype':
      return {
        glyph: '◐',
        className: 'text-cyan-700 dark:text-cyan-300',
      };
    default:
      return {
        glyph: '◌',
        className: 'text-wood-muted dark:text-slate-400',
      };
  }
}

export function ProjectsSection({ expanded = false }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const { shouldReduceMotion } = useMotionPreference();

  const categoryCounts = useMemo(() => countProjectsByCategory(PROJECTS), []);
  const visibleProjects = useMemo(
    () => filterProjects(PROJECTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  const workbenchProjects = useMemo(
    () => PROJECTS.filter((p) => p.modules.length > 0),
    [],
  );
  const [workbenchProjectId, setWorkbenchProjectId] = useState(
    workbenchProjects[0]?.id ?? 'factorymind',
  );
  const activeWorkbenchProject =
    workbenchProjects.find((p) => p.id === workbenchProjectId) ??
    workbenchProjects[0];

  const [activeModuleId, setActiveModuleId] = useState(
    activeWorkbenchProject?.modules[0]?.id ?? 'inventory-eoq',
  );
  const activeModule =
    activeWorkbenchProject?.modules.find((m) => m.id === activeModuleId) ??
    activeWorkbenchProject?.modules[0];

  const handleSelectWorkbenchProject = (projectId: string) => {
    setWorkbenchProjectId(projectId);
    const target = workbenchProjects.find((p) => p.id === projectId);
    if (target?.modules[0]) {
      setActiveModuleId(target.modules[0].id);
    }
  };

  return (
    <section
      id="projects"
      className={`border-b border-wood-subtle dark:border-slate-800/80 bg-wood-canvas dark:bg-[#090b10] ${
        expanded ? 'py-10 sm:py-12' : DESIGN_TOKENS.spacing.sectionY
      }`}
    >
      <div className={`${DESIGN_TOKENS.spacing.container} space-y-8`}>
        {!expanded && (
          <SectionHeading
            index="02"
            eyebrow="Featured Projects"
            title="Engineering, Research & Software Showcase"
            description="Production engineering builds and prognostics research—featuring the FactoryMind industrial engineering workbench, the TikaTrack bilingual immunization PWA, and ForgeMind AI reliability studies."
            actionLabel="Open Full Laboratory"
            actionTo="/projects"
          />
        )}

        {/* Category Filter Controls + Search + View Switcher */}
        <div className="space-y-3 border-b border-wood-subtle dark:border-slate-800/80 pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {FILTER_OPTIONS.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[38px] rounded-[9px] border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-blue-600/80 dark:border-blue-500/80 bg-blue-50 dark:bg-blue-600/20 text-blue-900 dark:text-cyan-200'
                        : 'border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] text-wood-muted dark:text-slate-400 hover:border-wood-default dark:hover:border-slate-700 hover:text-wood-ink dark:hover:text-slate-200'
                    }`}
                  >
                    {category} ({categoryCounts[category]})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-wood-muted dark:text-slate-500"
                  aria-hidden="true"
                />
                <label htmlFor="projects-search" className="sr-only">
                  Search projects by name, domain, or stack
                </label>
                <input
                  id="projects-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects or stack..."
                  className="h-[38px] w-full rounded-[9px] border border-wood-default dark:border-slate-800 bg-wood-input dark:bg-[#11151f] pr-3 pl-9 text-xs text-wood-ink dark:text-slate-100 placeholder:text-wood-muted/70 dark:placeholder:text-slate-500 transition-colors duration-150 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-cyan-400"
                />
              </div>

              <div
                role="group"
                aria-label="Project presentation format"
                className="inline-flex items-center rounded-[9px] border border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#11151f] p-0.5 shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'cards'}
                  onClick={() => setViewMode('cards')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'cards'
                      ? 'bg-[#1d4ed8] dark:bg-[#2563eb] text-white'
                      : 'text-wood-muted hover:text-wood-ink dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Showcase</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-[#1d4ed8] dark:bg-[#2563eb] text-white'
                      : 'text-wood-muted hover:text-wood-ink dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Spec Table</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Showcase Project Cards or Structured Specification Matrix */}
        {visibleProjects.length === 0 ? (
          <EmptyState
            title="No Matching Projects"
            message="No projects match the active category and search filter."
            actionLabel="Reset Project Filters"
            onAction={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
          />
        ) : viewMode === 'table' ? (
          <SurfaceCard className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-wood-subtle dark:border-slate-800/80 bg-wood-inset/60 dark:bg-[#151a24] px-5 py-3">
              <span className="font-mono text-xs font-semibold text-wood-ink dark:text-slate-100">
                Systems Architecture &amp; Deployment Ledger ({visibleProjects.length})
              </span>
              <span className="font-mono text-[11px] text-wood-muted dark:text-slate-400 tabular-nums">
                Showing {visibleProjects.length} of {PROJECTS.length} builds
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-wood-subtle dark:border-slate-800/80 font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
                    <th className="py-3 pl-5 pr-3 font-medium">System</th>
                    <th className="py-3 px-3 font-medium">Domain &amp; Scope</th>
                    <th className="py-3 px-3 font-medium">Modules</th>
                    <th className="py-3 px-3 font-medium">Core Stack</th>
                    <th className="py-3 px-3 font-medium">Stage</th>
                    <th className="py-3 pl-3 pr-5 text-right font-medium">Links</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wood-subtle dark:divide-slate-800/70">
                  {visibleProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="align-top transition-colors hover:bg-wood-hover/55 dark:hover:bg-[#151a24]/60"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <Link
                          to={`/projects/${project.id}`}
                          className="font-display text-sm font-semibold text-wood-ink dark:text-slate-100 hover:text-blue-700 dark:hover:text-cyan-300"
                        >
                          {project.title}
                        </Link>
                        <p className="mt-0.5 text-[11.5px] text-wood-muted dark:text-slate-400 max-w-xs">
                          {project.tagline}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-wood-walnut dark:text-slate-300">
                        <p className="font-mono text-[11px] font-medium text-blue-700 dark:text-cyan-300">
                          {project.categoryLabel}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-wood-muted dark:text-slate-400 max-w-xs">
                          {project.oneSentenceProblem}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs font-semibold text-wood-ink dark:text-slate-200 tabular-nums whitespace-nowrap">
                        {project.modules.length} core
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] text-wood-muted dark:text-slate-300 max-w-[220px]">
                        {project.stack.slice(0, 5).join(' · ')}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[11px] whitespace-nowrap">
                        <span className={getStageStatusMeta(project.developmentStage).className}>
                          {getStageStatusMeta(project.developmentStage).glyph} {project.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3 font-mono text-[11px]">
                          {project.liveDemoUrl && (
                            <a
                              href={project.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-700 dark:text-cyan-300 hover:underline"
                            >
                              Demo ↗
                            </a>
                          )}
                          <Link
                            to={`/projects/${project.id}`}
                            className="font-semibold text-wood-ink dark:text-slate-100 hover:text-blue-700 dark:hover:text-cyan-300"
                          >
                            Dossier →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfaceCard>
        ) : (
          <div className="space-y-6">
            {visibleProjects.map((project, idx) => {
              const stageMeta = getStageStatusMeta(project.developmentStage);

              if (
                project.id === 'factorymind' ||
                project.id === 'forgemind-ai' ||
                project.id === 'tikatrack'
              ) {
                const isFactoryMind = project.id === 'factorymind';
                const isForgeMind = project.id === 'forgemind-ai';
                const visualOnLeft = !isForgeMind;

                const cardFrameClasses = isFactoryMind
                  ? 'border border-wood-default dark:border-slate-800 border-t-2 border-t-emerald-600 dark:border-t-emerald-400 bg-wood-surface dark:bg-[#11151f] shadow-sm hover:border-emerald-700/45 dark:hover:border-emerald-400/45'
                  : isForgeMind
                    ? 'border border-wood-default dark:border-slate-800 border-t-2 border-t-blue-700 dark:border-t-cyan-400 bg-wood-surface dark:bg-[#11151f] shadow-sm hover:border-blue-700/45 dark:hover:border-cyan-400/50'
                    : 'border border-wood-default dark:border-slate-800 border-t-2 border-t-teal-700 dark:border-t-emerald-400 bg-wood-surface dark:bg-[#11151f] shadow-sm hover:border-teal-700/45 dark:hover:border-emerald-400/45';

                const taglineColor = isFactoryMind
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : isForgeMind
                    ? 'text-blue-700 dark:text-cyan-300'
                    : 'text-teal-700 dark:text-emerald-300';

                const liveDemoBtnClass = isFactoryMind
                  ? '!bg-emerald-700 !border-emerald-700 hover:!bg-emerald-800 !text-white dark:!bg-emerald-500 dark:!border-emerald-500 dark:hover:!bg-emerald-400 dark:!text-slate-950'
                  : isForgeMind
                    ? '!bg-[#1d4ed8] !border-[#1d4ed8] hover:!bg-[#1e40af] !text-white dark:!bg-cyan-400 dark:!border-cyan-400 dark:hover:!bg-cyan-300 dark:!text-slate-950'
                    : '!bg-teal-700 !border-teal-700 hover:!bg-teal-800 !text-white dark:!bg-emerald-400 dark:!border-emerald-400 dark:hover:!bg-emerald-300 dark:!text-slate-950';

                const bulletIconColor = isFactoryMind
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : isForgeMind
                    ? 'text-blue-700 dark:text-cyan-400'
                    : 'text-teal-700 dark:text-emerald-400';

                const scopeBannerLabel = isForgeMind
                  ? 'Simulation Scope & Integrity:'
                  : 'Demo vs. Optional Backend:';

                return (
                  <ScrollRevealItem
                    key={project.id}
                    index={idx}
                    className="min-w-0"
                  >
                    <article
                      className={`group rounded-[14px] p-5 sm:p-6 transition-colors duration-200 ${cardFrameClasses}`}
                    >
                      <div className="grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
                        {/* Interactive Project-Themed Visual */}
                        <div
                          className={`min-w-0 lg:col-span-6 ${
                            visualOnLeft ? 'lg:order-1' : 'lg:order-2'
                          }`}
                        >
                          <FeaturedProjectVisual
                            projectId={project.id}
                            title={project.title}
                            previewAlt={project.previewAlt}
                          />
                        </div>

                        {/* Project Dossier & Verifiable Technical Copy */}
                        <div
                          className={`min-w-0 flex flex-col justify-between space-y-3.5 lg:col-span-6 ${
                            visualOnLeft ? 'lg:order-2' : 'lg:order-1'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="space-y-1 border-b border-wood-subtle dark:border-slate-800/80 pb-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px]">
                                <span className="text-wood-muted dark:text-slate-400">
                                  {project.categoryLabel}
                                </span>
                                <span className={`font-medium ${stageMeta.className}`}>
                                  {stageMeta.glyph} {project.status}
                                </span>
                              </div>

                              <h3 className="font-display text-2xl font-bold tracking-tight text-wood-ink dark:text-slate-50">
                                {project.title}
                              </h3>
                              <p className={`text-xs sm:text-sm font-medium ${taglineColor}`}>
                                {project.tagline}
                              </p>
                            </div>

                            <p className="text-xs sm:text-[13px] leading-relaxed text-wood-walnut dark:text-slate-300">
                              {project.summary}
                            </p>

                            <div className="space-y-0.5">
                              <p className="font-mono text-[10.5px] text-wood-muted">
                                Problem Addressed
                              </p>
                              <p className="text-xs leading-relaxed text-wood-walnut dark:text-slate-300">
                                {project.oneSentenceProblem}
                              </p>
                            </div>

                            {project.implementedHighlights &&
                              project.implementedHighlights.length > 0 && (
                                <div className="space-y-1.5">
                                  <p className="font-mono text-[10.5px] text-wood-muted">
                                    Key Implemented Features
                                  </p>
                                  <ul className="space-y-1 text-xs leading-relaxed text-wood-walnut dark:text-slate-300">
                                    {project.implementedHighlights.map((highlight) => (
                                      <li key={highlight} className="flex items-start gap-2">
                                        <Check
                                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${bulletIconColor}`}
                                          aria-hidden="true"
                                        />
                                        <span>{highlight}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                            {project.roleAndContribution && (
                              <div className="space-y-0.5">
                                <p className="font-mono text-[10.5px] text-wood-muted">
                                  Role &amp; Contribution
                                </p>
                                <p className="text-xs leading-relaxed text-wood-walnut dark:text-slate-300">
                                  {project.roleAndContribution}
                                </p>
                              </div>
                            )}

                            {project.scopeDistinctionNote && (
                              <p className="rounded-[10px] border border-wood-subtle dark:border-slate-800/80 bg-wood-inset/80 dark:bg-[#050b13]/80 px-3 py-2 text-[11px] leading-relaxed text-wood-muted dark:text-slate-400">
                                <span className="font-mono font-semibold text-wood-walnut dark:text-slate-300">
                                  {scopeBannerLabel}{' '}
                                </span>
                                {project.scopeDistinctionNote}
                              </p>
                            )}
                          </div>

                          <div className="space-y-3 border-t border-wood-subtle dark:border-slate-800/80 pt-3">
                            <div>
                              <p className="font-mono text-[10.5px] text-wood-muted mb-1">
                                Technologies &amp; Architecture
                              </p>
                              <p className="font-mono text-[11px] leading-relaxed text-wood-walnut dark:text-slate-300">
                                {project.stack.join(' · ')}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              {project.liveDemoUrl && (
                                <ExternalLinkButton
                                  href={project.liveDemoUrl}
                                  variant="primary"
                                  size="sm"
                                  className={liveDemoBtnClass}
                                >
                                  <span>Live Demo</span>
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </ExternalLinkButton>
                              )}

                              {project.githubUrl && (
                                <ExternalLinkButton
                                  href={project.githubUrl}
                                  variant="secondary"
                                  size="sm"
                                >
                                  <span>GitHub Source</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </ExternalLinkButton>
                              )}

                              <LinkButton
                                to={`/projects/${project.id}`}
                                variant="secondary"
                                size="sm"
                              >
                                <span>Case Study</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </LinkButton>

                              {(isFactoryMind || isForgeMind) && (
                                <LinkButton
                                  to={`/studio?model=${
                                    isFactoryMind ? 'factorymind-cell' : 'forgemind-turbofan'
                                  }`}
                                  variant="secondary"
                                  size="sm"
                                >
                                  <span>3D Rig</span>
                                </LinkButton>
                              )}

                              {isForgeMind && (
                                <LinkButton
                                  to="/research/decision-aware-prognostics"
                                  variant="secondary"
                                  size="sm"
                                >
                                  <span>Linked Study</span>
                                </LinkButton>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  </ScrollRevealItem>
                );
              }

              return null;
            })}
          </div>
        )}

        {/* Interactive Multi-Project Module Workbench (Expanded Laboratory View) */}
        {expanded && activeWorkbenchProject && activeModule && (
          <SurfaceCard className="p-6 sm:p-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-wood-subtle dark:border-slate-800/80 pb-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-wood-ink dark:text-slate-200">
                  <Layers className="h-4 w-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                  <span>
                    Interactive Module Workbench · {activeWorkbenchProject.title} (
                    {activeWorkbenchProject.modules.length} Core Modules)
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Switch active workbench project"
                  className="inline-flex rounded-[8px] border border-wood-subtle dark:border-slate-800 bg-wood-inset dark:bg-[#151a24] p-0.5"
                >
                  {workbenchProjects.map((wp) => {
                    const isCurrent = wp.id === activeWorkbenchProject.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        aria-pressed={isCurrent}
                        onClick={() => handleSelectWorkbenchProject(wp.id)}
                        className={`rounded-[6px] px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'bg-blue-600 text-white font-semibold'
                            : 'text-wood-muted dark:text-slate-400 hover:text-wood-ink dark:hover:text-slate-200'
                        }`}
                      >
                        {wp.title} ({wp.modules.length})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-wood-muted dark:text-slate-400">
                <span>
                  ●{' '}
                  {activeWorkbenchProject.id === 'factorymind'
                    ? 'Pure TypeScript & React 19 Workbench · 12 Test Suites'
                    : activeWorkbenchProject.id === 'forgemind-ai'
                      ? 'Conformal Prognostics & D3 3D Workbench · 32 Engine Tests'
                      : 'Offline Bilingual Clinical PWA v12.0.0 · 46 Vitest Suites'}
                </span>
                {activeWorkbenchProject.liveDemoUrl && (
                  <a
                    href={activeWorkbenchProject.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 dark:text-cyan-300 hover:underline"
                  >
                    <span>Open {activeWorkbenchProject.title} Live Demo</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div
                role="tablist"
                aria-label={`${activeWorkbenchProject.title} modules`}
                className="flex flex-wrap gap-2"
              >
                {activeWorkbenchProject.modules.map((mod, idx) => {
                  const active = mod.id === activeModule.id;
                  return (
                    <button
                      key={mod.id}
                      id={`wb-tab-${mod.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="project-workbench-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => setActiveModuleId(mod.id)}
                      onKeyDown={(e) => {
                        let nextIdx: number | null = null;
                        if (e.key === 'ArrowRight') {
                          nextIdx = (idx + 1) % activeWorkbenchProject.modules.length;
                        } else if (e.key === 'ArrowLeft') {
                          nextIdx =
                            (idx - 1 + activeWorkbenchProject.modules.length) %
                            activeWorkbenchProject.modules.length;
                        } else if (e.key === 'Home') {
                          nextIdx = 0;
                        } else if (e.key === 'End') {
                          nextIdx = activeWorkbenchProject.modules.length - 1;
                        }
                        if (nextIdx !== null) {
                          e.preventDefault();
                          const target = activeWorkbenchProject.modules[nextIdx];
                          if (target) {
                            setActiveModuleId(target.id);
                            document.getElementById(`wb-tab-${target.id}`)?.focus();
                          }
                        }
                      }}
                      className={`min-h-[38px] rounded-[10px] border px-3 py-2 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-blue-600/80 dark:border-blue-500/80 bg-blue-50 dark:bg-blue-600/20 text-blue-900 dark:text-cyan-200'
                          : 'border-wood-subtle dark:border-slate-800 bg-wood-surface dark:bg-[#151a24] text-wood-muted dark:text-slate-400 hover:border-wood-default dark:hover:border-slate-700 hover:text-wood-ink dark:hover:text-slate-200'
                      }`}
                    >
                      {mod.name}
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={activeModule.id}
                id="project-workbench-panel"
                role="tabpanel"
                aria-labelledby={`wb-tab-${activeModule.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : DESIGN_TOKENS.motion.durationFast,
                  ease: DESIGN_TOKENS.motion.ease,
                }}
                className="space-y-4 pt-1"
              >
                <div className="flex items-start gap-3">
                  <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <h4 className={DESIGN_TOKENS.typography.cardTitleLg}>
                      {activeModule.name}
                    </h4>
                    <p className={DESIGN_TOKENS.typography.body}>
                      {activeModule.description}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 border-t border-wood-subtle dark:border-slate-800/80 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[11px] text-wood-muted mb-1">
                      Techniques Implemented
                    </p>
                    <ul className="space-y-1 text-xs text-wood-walnut dark:text-slate-300">
                      {activeModule.methods.map((method) => (
                        <li key={method}>• {method}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-wood-muted mb-1">
                      Applied Domain Scope
                    </p>
                    <p className="text-xs leading-relaxed text-wood-walnut dark:text-slate-300">
                      {activeModule.domainContext}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </SurfaceCard>
        )}

        {/* Interactive IPE Quantitative Equation Playground (Expanded Laboratory View) */}
        {expanded && <EngineeringMiniLab />}
      </div>
    </section>
  );
}

