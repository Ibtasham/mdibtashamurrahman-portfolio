import { useEffect, useId, useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Printer,
  Trophy,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  RESEARCH_MANUSCRIPTS,
  SKILL_CATEGORIES,
} from '../../data/portfolio';
import { PORTFOLIO_CV_MODAL_EVENT } from '../../utils/cvDownload';
import { buildPlainTextCv } from '../../utils/cvTextFormatter';
import { AssetDownloadButton } from './CvDownloadActions';

export function CvPreviewModal() {
  const [open, setOpen] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const headingId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener(PORTFOLIO_CV_MODAL_EVENT, handleOpen);
    return () => {
      window.removeEventListener(PORTFOLIO_CV_MODAL_EVENT, handleOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.cvPrint = 'true';

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.cvPrint;
    };
  }, [open]);

  if (!open) return null;

  const executiveRoles = EXPERIENCES.filter((e) => e.category === 'executive').slice(0, 5);
  const ambassadorRoles = EXPERIENCES.filter((e) => e.category === 'ambassador').slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 dark:bg-black/80 p-2 sm:p-5 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClick={() => setOpen(false)}
    >
      <div
        className="cv-print-sheet relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[16px] border border-wood-default dark:border-[#242c3d] bg-wood-surface dark:bg-[#10141d] text-wood-ink dark:text-slate-100 shadow-2xl print:max-h-none print:rounded-none print:border-0 print:bg-white print:text-slate-900 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Sticky Action Toolbar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-wood-subtle dark:border-[#1e2533] bg-wood-inset dark:bg-[#0c0f16] px-4 py-3 sm:px-6 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <FileText
              className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id={headingId}
                className="font-display text-sm font-semibold text-wood-ink dark:text-slate-100 truncate"
              >
                Curriculum Vitae · {PROFILE.name}
              </h2>
              <p className="font-mono text-[10.5px] text-wood-muted dark:text-slate-400 truncate">
                Academic, Engineering &amp; Leadership Curriculum Vitae
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AssetDownloadButton
              assetPath={PROFILE.links.cvPdf}
              filename="MD_Ibtashamur_Rahman_CV.pdf"
              label="Download PDF"
              variant="primary"
              size="sm"
            />
            <AssetDownloadButton
              assetPath={PROFILE.links.cvDocx}
              filename="MD_Ibtashamur_Rahman_CV.docx"
              label="Word (.docx)"
              variant="secondary"
              size="sm"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(buildPlainTextCv());
                  setCopiedText(true);
                  window.setTimeout(() => setCopiedText(false), 2200);
                } catch {
                  // Ignore clipboard restrictions
                }
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-wood-default dark:border-[#252d3d] bg-wood-surface dark:bg-[#131823] px-3 py-1.5 text-xs font-medium text-wood-ink dark:text-slate-200 transition-colors hover:border-blue-600/60 hover:bg-wood-hover dark:hover:bg-[#19202e] cursor-pointer"
            >
              {copiedText ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              )}
              <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-wood-default dark:border-[#252d3d] bg-wood-surface dark:bg-[#131823] px-3 py-1.5 text-xs font-medium text-wood-ink dark:text-slate-200 transition-colors hover:border-blue-600/60 hover:bg-wood-hover dark:hover:bg-[#19202e] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close CV preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-wood-subtle dark:border-[#252d3d] bg-wood-surface dark:bg-[#131823] text-wood-muted dark:text-slate-300 transition-colors hover:border-blue-600/60 hover:text-wood-ink dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Clean Paper Sheet */}
        <div className="overflow-y-auto p-5 sm:p-8 print:overflow-visible print:p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Document Header */}
            <header className="border-b-2 border-wood-ink/80 dark:border-slate-600 pb-4 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-wood-ink dark:text-white sm:text-3xl print:text-slate-950">
                  {PROFILE.name}
                </h1>
                <span className="font-mono text-xs font-medium text-blue-700 dark:text-blue-400 print:text-slate-700">
                  {PROFILE.department}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-wood-walnut dark:text-slate-300 print:text-slate-700">
                {PROFILE.headline} · {PROFILE.university} ({PROFILE.academicStanding})
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-wood-muted dark:text-slate-400 print:text-slate-600">
                <span>{PROFILE.publicLocation}</span>
                <span>·</span>
                <a href={`mailto:${PROFILE.email}`} className="underline underline-offset-2">
                  {PROFILE.email}
                </a>
                <span>·</span>
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 underline underline-offset-2"
                >
                  github.com/Ibtasham
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
                <span>·</span>
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 underline underline-offset-2"
                >
                  LinkedIn
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            </header>

            {/* Profile Summary */}
            <section className="space-y-1.5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-700 dark:text-blue-400">
                Summary
              </h3>
              <p className="text-xs sm:text-[13px] leading-relaxed text-wood-walnut dark:text-slate-300">
                {PROFILE.summary} {PROFILE.extendedBio}
              </p>
            </section>

            {/* Education */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 border-b border-wood-subtle dark:border-[#212836] pb-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                  Education
                </h3>
              </div>
              <div className="space-y-3">
                {EDUCATION.map((edu) => (
                  <div key={edu.id} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-wood-ink dark:text-slate-100">
                        {edu.institution} — {edu.degree}
                      </p>
                      <span className="font-mono text-[11px] text-wood-muted dark:text-slate-400 tabular-nums">
                        {edu.period}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-blue-700 dark:text-blue-400">
                      {edu.field} · {edu.grade} · {edu.location}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Engineering Software & Systems */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 border-b border-wood-subtle dark:border-[#212836] pb-1.5">
                <Layers className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                  Engineering Software Systems
                </h3>
              </div>
              <div className="space-y-3">
                {PROJECTS.map((project) => (
                  <div key={project.id} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <Link
                        to={`/projects/${project.id}`}
                        onClick={() => setOpen(false)}
                        className="text-xs sm:text-sm font-semibold text-wood-ink dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400"
                      >
                        {project.title} — {project.tagline}
                      </Link>
                      <span className="font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
                        {project.developmentStage}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-wood-muted dark:text-slate-400">
                      {project.mainContribution}
                    </p>
                    <p className="font-mono text-[10.5px] text-wood-walnut dark:text-slate-300">
                      Stack: {project.stack.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Research Studies */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 border-b border-wood-subtle dark:border-[#212836] pb-1.5">
                <FileText className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                  Unpublished Research Manuscripts (Benchmarks &amp; Simulation)
                </h3>
              </div>
              <div className="space-y-2.5">
                {RESEARCH_MANUSCRIPTS.map((paper, idx) => (
                  <div key={paper.id} className="space-y-0.5">
                    <p className="text-xs sm:text-[13px] font-semibold text-wood-ink dark:text-slate-100">
                      0{idx + 1}. {paper.title}
                    </p>
                    <p className="font-mono text-[10.5px] text-blue-700 dark:text-blue-400">
                      {paper.domain} · {paper.datasetsOrBenchmarks}
                    </p>
                    <p className="text-xs leading-relaxed text-wood-muted dark:text-slate-400">
                      {paper.keyFocus}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Leadership & Organizational Experience */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-wood-subtle dark:border-[#212836] pb-1.5">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                    Executive Committee Governance &amp; Campus Ambassador Roles
                  </h3>
                </div>
                <Link
                  to="/experience"
                  onClick={() => setOpen(false)}
                  className="font-mono text-[10.5px] font-medium text-blue-700 dark:text-blue-400 hover:underline print:hidden"
                >
                  All Roles →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-wood-muted dark:text-slate-400">
                    Executive Committees
                  </p>
                  {executiveRoles.map((exp) => (
                    <div key={exp.id} className="space-y-0.5">
                      <p className="text-xs font-semibold text-wood-ink dark:text-slate-100">
                        {exp.role}
                      </p>
                      <p className="text-[11.5px] text-wood-walnut dark:text-slate-300">
                        {exp.organization}
                      </p>
                      <p className="font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
                        {exp.period}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-wood-muted dark:text-slate-400">
                    Campus Ambassador &amp; Lead Highlights
                  </p>
                  {ambassadorRoles.map((exp) => (
                    <div key={exp.id} className="space-y-0.5">
                      <p className="text-xs font-semibold text-wood-ink dark:text-slate-100">
                        {exp.role} — {exp.organization}
                      </p>
                      <p className="font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
                        {exp.period} · {exp.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Honors & Technical Skills */}
            <div className="grid gap-6 sm:grid-cols-2">
              <section className="space-y-2.5">
                <div className="flex items-center gap-2 border-b border-wood-subtle dark:border-[#212836] pb-1.5">
                  <Trophy className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                    Key Honors &amp; Competitions
                  </h3>
                </div>
                <ul className="space-y-1.5 text-xs text-wood-walnut dark:text-slate-300">
                  {ACHIEVEMENTS.slice(0, 7).map((ach) => (
                    <li key={ach.id}>
                      <span className="font-semibold text-wood-ink dark:text-slate-100">
                        {ach.placement}
                      </span>{' '}
                      — {ach.title} ({ach.year})
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-2.5">
                <h3 className="border-b border-wood-subtle dark:border-[#212836] pb-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-wood-ink dark:text-slate-200">
                  Core Technical Competencies
                </h3>
                <div className="space-y-2 text-xs">
                  {SKILL_CATEGORIES.slice(0, 4).map((group) => (
                    <div key={group.id}>
                      <p className="font-semibold text-wood-ink dark:text-slate-100">
                        {group.title}
                      </p>
                      <p className="text-[11.5px] text-wood-muted dark:text-slate-400">
                        {group.items.map((item) => item.name).join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
