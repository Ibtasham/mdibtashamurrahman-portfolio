import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Download, Eye, FileText, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';
import { useTheme } from '../../context/ThemeContext';
import { mapSectionIdToNavRoute, useActiveSection } from '../../hooks/useActiveSection';
import { requestOpenCvModal, triggerAssetDownload } from '../../utils/cvDownload';
import { CvActionBar } from '../ui/CvDownloadActions';
import { requestOpenCommandPalette } from '../ui/PortfolioCommandPalette';

const PRIMARY_NAV_ITEMS = [
  { label: 'Home', to: '/', matchSectionRoute: null },
  { label: 'Projects', to: '/projects', matchSectionRoute: '/projects' },
  { label: 'Research', to: '/research', matchSectionRoute: '/research' },
  { label: 'Experience', to: '/experience', matchSectionRoute: '/experience' },
  { label: 'Archive', to: '/archive', matchSectionRoute: '/archive' },
  { label: 'Contact', to: '/contact', matchSectionRoute: '/contact' },
] as const;

const MORE_NAV_ITEMS = [
  { label: 'About & Academics', to: '/about', matchSectionRoute: '/about' },
  { label: 'Innovation', to: '/innovation', matchSectionRoute: '/innovation' },
  { label: 'Awards & Honors', to: '/awards', matchSectionRoute: '/awards' },
  { label: 'Skills & Certificates', to: '/skills', matchSectionRoute: '/skills' },
  { label: '3D Engineering Lab', to: '/studio', matchSectionRoute: null },
] as const;

const ALL_MOBILE_NAV_ITEMS = [
  { label: 'Home', to: '/', matchSectionRoute: null },
  { label: 'About', to: '/about', matchSectionRoute: '/about' },
  { label: 'Projects', to: '/projects', matchSectionRoute: '/projects' },
  { label: 'Research', to: '/research', matchSectionRoute: '/research' },
  { label: 'Innovation', to: '/innovation', matchSectionRoute: '/innovation' },
  { label: 'Experience', to: '/experience', matchSectionRoute: '/experience' },
  { label: 'Achievements', to: '/awards', matchSectionRoute: '/awards' },
  { label: 'Archive', to: '/archive', matchSectionRoute: '/archive' },
  { label: 'Skills', to: '/skills', matchSectionRoute: '/skills' },
  { label: '3D Lab', to: '/studio', matchSectionRoute: null },
  { label: 'Contact', to: '/contact', matchSectionRoute: '/contact' },
] as const;

export function HomeV2Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cvMenuOpen, setCvMenuOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const cvMenuRef = useRef<HTMLDivElement>(null);

  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isMainHome = pathname === '/' || pathname === '/home-v2';
  const activeSectionId = useActiveSection(isMainHome);
  const activeSectionRoute = mapSectionIdToNavRoute(activeSectionId);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
    setCvMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (moreRef.current && !moreRef.current.contains(target)) {
        setMoreOpen(false);
      }
      if (cvMenuRef.current && !cvMenuRef.current.contains(target)) {
        setCvMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setCvMenuOpen(false);
        if (mobileOpen) {
          setMobileOpen(false);
          window.requestAnimationFrame(() => {
            mobileToggleRef.current?.focus();
          });
        }
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleHomeClick = () => {
    setMobileOpen(false);
    if (isMainHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isMoreActive = MORE_NAV_ITEMS.some(
    (item) => pathname === item.to || (isMainHome && activeSectionRoute === item.matchSectionRoute),
  );

  return (
    <header className="sticky top-0 z-40 border-b border-wood-subtle dark:border-[#1e2533] bg-wood-surface/94 dark:bg-[#090b10]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Clean Single-Line Wordmark */}
        <Link
          to="/"
          onClick={handleHomeClick}
          className="font-display text-[15px] sm:text-base font-semibold tracking-tight text-wood-ink dark:text-slate-50 transition-colors hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 rounded-[6px] whitespace-nowrap shrink-0"
        >
          {PROFILE.name}
        </Link>

        {/* Zone 2: Concise Single-Line Primary Nav Links + Clean More Menu */}
        <nav aria-label="Primary homepage navigation" className="hidden lg:flex items-center gap-6">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActiveItem =
              item.to === '/'
                ? isMainHome && activeSectionRoute === null
                : pathname === item.to || (isMainHome && activeSectionRoute === item.matchSectionRoute);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={item.to === '/' ? handleHomeClick : undefined}
                className={`relative py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 rounded-[4px] ${
                  isActiveItem
                    ? 'text-blue-700 dark:text-blue-400 after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[2px] after:bg-blue-700 dark:after:bg-blue-400'
                    : 'text-wood-muted hover:text-wood-ink dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
              </NavLink>
            );
          })}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 rounded-[4px] cursor-pointer ${
                isMoreActive || moreOpen
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-wood-muted hover:text-wood-ink dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>More</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {moreOpen && (
              <div
                role="menu"
                aria-label="Additional portfolio sections"
                className="absolute left-0 top-full mt-2 w-56 rounded-[12px] border border-wood-default dark:border-[#242c3d] bg-wood-surface dark:bg-[#11151f] p-1.5 shadow-xl"
              >
                {MORE_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center rounded-[8px] px-3 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                          : 'text-wood-walnut hover:bg-wood-hover hover:text-wood-ink dark:text-slate-300 dark:hover:bg-[#171c29] dark:hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Search + CV Menu + Theme + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={requestOpenCommandPalette}
            aria-label="Quick search portfolio (Command+K)"
            title="Quick search (⌘K)"
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-wood-default dark:border-[#242c3d] bg-wood-inset/65 dark:bg-[#11151f] px-2.5 text-xs font-medium text-wood-walnut dark:text-slate-300 transition-colors hover:border-blue-600/60 hover:text-wood-ink dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline font-mono text-[10.5px] text-wood-muted dark:text-slate-400">
              ⌘K
            </span>
          </button>

          <div ref={cvMenuRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setCvMenuOpen((prev) => !prev)}
              aria-expanded={cvMenuOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-blue-700/35 dark:border-blue-500/45 bg-blue-50/75 dark:bg-blue-500/10 px-3 text-xs font-semibold text-blue-800 dark:text-blue-200 transition-colors hover:border-blue-700/65 hover:bg-blue-100/80 dark:hover:border-blue-400 dark:hover:bg-blue-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>CV</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${cvMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {cvMenuOpen && (
              <div
                role="menu"
                aria-label="Curriculum Vitae actions"
                className="absolute right-0 top-full mt-2 w-60 rounded-[12px] border border-wood-default dark:border-[#242c3d] bg-wood-surface dark:bg-[#11151f] p-1.5 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCvMenuOpen(false);
                    requestOpenCvModal();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-xs font-medium text-wood-ink dark:text-slate-100 transition-colors hover:bg-wood-hover dark:hover:bg-[#171c29] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Preview &amp; Print CV</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCvMenuOpen(false);
                    void triggerAssetDownload(PROFILE.links.cvPdf, 'MD_Ibtashamur_Rahman_CV.pdf');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-xs font-medium text-wood-ink dark:text-slate-100 transition-colors hover:bg-wood-hover dark:hover:bg-[#171c29] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Download CV (PDF)</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCvMenuOpen(false);
                    void triggerAssetDownload(PROFILE.links.cvDocx, 'MD_Ibtashamur_Rahman_CV.docx');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-xs font-medium text-wood-ink dark:text-slate-100 transition-colors hover:bg-wood-hover dark:hover:bg-[#171c29] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                  <span>Download CV (Word .docx)</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-wood-default dark:border-[#242c3d] bg-wood-inset/65 dark:bg-[#11151f] text-wood-walnut dark:text-slate-200 transition-colors hover:border-blue-600/60 hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="home-v2-mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-wood-default dark:border-[#242c3d] bg-wood-inset/65 dark:bg-[#11151f] text-wood-walnut dark:text-slate-200 transition-colors hover:border-blue-600/60 hover:text-wood-ink dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="home-v2-mobile-navigation"
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain border-t border-wood-subtle dark:border-[#1e2533] bg-wood-surface/98 dark:bg-[#090b10]/98 px-4 py-4 shadow-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {ALL_MOBILE_NAV_ITEMS.map((item) => {
              const isActiveItem =
                item.to === '/'
                  ? isMainHome && activeSectionRoute === null
                  : pathname === item.to || (isMainHome && activeSectionRoute === item.matchSectionRoute);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (item.to === '/') handleHomeClick();
                    else setMobileOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center rounded-[10px] px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 ${
                    isActiveItem
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                      : 'text-wood-walnut hover:bg-wood-hover hover:text-wood-ink dark:text-slate-300 dark:hover:bg-[#141925] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}

            <div className="mt-3 border-t border-wood-subtle pt-3 dark:border-[#1e2533]">
              <CvActionBar layout="grid" />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
