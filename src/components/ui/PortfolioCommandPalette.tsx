import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Compass,
  FileCheck2,
  FileText,
  FolderKanban,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PROFILE } from '../../data/portfolio';
import { useTheme } from '../../context/ThemeContext';
import {
  buildCommandIndex,
  filterCommandItems,
  type CommandItemKind,
  type CommandSearchItem,
} from '../../utils/commandSearch';
import { requestOpenCvModal, triggerAssetDownload } from '../../utils/cvDownload';
import { buildPlainTextCv } from '../../utils/cvTextFormatter';
import { requestOpenVirtualGuide } from '../../utils/virtualGuide';

export const PORTFOLIO_COMMAND_PALETTE_OPEN_EVENT = 'portfolio-command-palette:open';

export function requestOpenCommandPalette(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PORTFOLIO_COMMAND_PALETTE_OPEN_EVENT));
}

function renderKindIcon(kind: CommandItemKind) {
  switch (kind) {
    case 'Action':
      return <Terminal className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    case 'Project':
      return <FolderKanban className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    case 'Research':
      return <FileText className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />;
    case 'Experience':
      return <Briefcase className="h-3.5 w-3.5 text-wood-muted dark:text-slate-400" aria-hidden="true" />;
    case 'Award':
      return <Award className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />;
    case 'Certificate':
      return <FileCheck2 className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />;
    default:
      return <Compass className="h-3.5 w-3.5 text-wood-muted dark:text-slate-400" aria-hidden="true" />;
  }
}

export function PortfolioCommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();

  const allItems = useMemo(() => buildCommandIndex(), []);
  const results = useMemo(
    () => filterCommandItems(allItems, query, 14),
    [allItems, query],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const handleOpenEvent = () => {
      setQuery('');
      setOpen(true);
    };

    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuery('');
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener(PORTFOLIO_COMMAND_PALETTE_OPEN_EVENT, handleOpenEvent);
    window.addEventListener('keydown', handleGlobalKey);
    return () => {
      window.removeEventListener(PORTFOLIO_COMMAND_PALETTE_OPEN_EVENT, handleOpenEvent);
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const copyTextQuietly = async (value: string, label: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setFeedbackNotice(label);
      window.setTimeout(() => {
        setFeedbackNotice(null);
      }, 2200);
    } catch {
      setFeedbackNotice('Clipboard unavailable in this context');
      window.setTimeout(() => setFeedbackNotice(null), 2200);
    }
  };

  const executeItem = (item: CommandSearchItem) => {
    if (item.actionId === 'copy-cv') {
      void copyTextQuietly(buildPlainTextCv(), 'Plain-text CV copied to clipboard');
      return;
    }
    if (item.actionId === 'copy-email') {
      void copyTextQuietly(PROFILE.email, `Copied ${PROFILE.email}`);
      return;
    }

    setOpen(false);
    if (item.route) {
      navigate(item.route);
      return;
    }

    switch (item.actionId) {
      case 'cv-preview':
        requestOpenCvModal();
        break;
      case 'cv-pdf':
        void triggerAssetDownload(PROFILE.links.cvPdf, 'MD_Ibtashamur_Rahman_CV.pdf');
        break;
      case 'cv-docx':
        void triggerAssetDownload(PROFILE.links.cvDocx, 'MD_Ibtashamur_Rahman_CV.docx');
        break;
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'start-tour':
        requestOpenVirtualGuide({ mode: 'tour' });
        break;
      default:
        break;
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
      );
      return;
    }
    if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      executeItem(results[activeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center bg-slate-950/70 dark:bg-black/80 px-3 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Quick Search and Actions"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[16px] border border-wood-default dark:border-[#252e3f] bg-wood-surface dark:bg-[#11151e] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-wood-subtle dark:border-[#212836] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
          <label htmlFor="command-palette-input" className="sr-only">
            Search pages, projects, research, experience, certificates, or actions
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search projects, research, CV download, archive, awards..."
            className="w-full bg-transparent text-sm text-wood-ink dark:text-slate-100 placeholder:text-wood-muted dark:placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close quick search"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-wood-subtle dark:border-[#252e3f] text-wood-muted dark:text-slate-400 hover:text-wood-ink dark:hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-wood-muted dark:text-slate-400">
              No matching portfolio records found for “{query}”.
            </p>
          ) : (
            results.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50/90 dark:bg-blue-500/15 text-wood-ink dark:text-white'
                      : 'text-wood-walnut dark:text-slate-300 hover:bg-wood-hover dark:hover:bg-[#161c28]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-wood-subtle dark:border-[#242c3d] bg-wood-inset dark:bg-[#0b0e15]">
                      {renderKindIcon(item.kind)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs sm:text-[13px] font-semibold text-wood-ink dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-wood-muted dark:text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-wood-muted dark:text-slate-400">
                      {item.kind}
                    </span>
                    <ArrowRight
                      className={`h-3.5 w-3.5 transition-opacity ${
                        selected ? 'opacity-100 text-blue-700 dark:text-blue-400' : 'opacity-30'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-wood-subtle dark:border-[#212836] bg-wood-inset dark:bg-[#0c0f16] px-4 py-2 font-mono text-[10.5px] text-wood-muted dark:text-slate-500">
          {feedbackNotice ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-300">
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>{feedbackNotice}</span>
            </span>
          ) : (
            <span>↑↓ Navigate · Enter Open</span>
          )}
          <span>Esc Close · ⌘K Toggle</span>
        </div>
      </div>
    </div>
  );
}
