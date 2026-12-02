export const DESIGN_TOKENS = {
  colors: {
    canvas: '#090b10',
    canvasAlt: '#0d1018',
    surface1: '#11151f',
    surface2: '#171c29',
    surfaceInset: '#0c0f17',
    borderSubtle: 'rgba(148, 163, 184, 0.12)',
    borderAccent: 'rgba(59, 130, 246, 0.42)',
    electricBlue: '#1d4ed8',
    cyanHighlight: '#3b82f6',
  },
  typography: {
    heroDisplay:
      'font-display text-4xl font-bold tracking-[-0.03em] text-wood-ink dark:text-slate-50 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] text-balance',
    pageTitle:
      'font-display text-3xl font-bold tracking-[-0.025em] text-wood-ink dark:text-slate-50 sm:text-4xl text-balance',
    sectionTitle:
      'font-display text-2xl font-semibold tracking-[-0.02em] text-wood-ink dark:text-slate-50 sm:text-3xl text-balance',
    cardTitle:
      'font-display text-base font-semibold leading-snug text-wood-ink dark:text-slate-50',
    cardTitleLg:
      'font-display text-lg font-semibold leading-snug text-wood-ink dark:text-slate-50',
    editorialLead:
      'font-editorial text-lg leading-relaxed text-wood-walnut dark:text-slate-200 sm:text-xl',
    editorialAbstract:
      'font-editorial text-[15px] leading-[1.68] text-wood-walnut dark:text-slate-300',
    bodyLead: 'text-base leading-relaxed text-wood-walnut dark:text-slate-300 sm:text-lg',
    body: 'text-sm leading-relaxed text-wood-walnut dark:text-slate-300',
    bodyMuted: 'text-xs leading-relaxed text-wood-muted dark:text-slate-400 sm:text-[13px]',
    monoMeta: 'font-mono text-xs text-wood-muted dark:text-slate-400 tabular-nums',
    monoMicro: 'font-mono text-[11px] text-wood-muted dark:text-slate-400 tabular-nums',
  },
  spacing: {
    container: 'mx-auto max-w-6xl px-5 sm:px-6',
    sectionY: 'py-12 sm:py-16',
    sectionStack: 'space-y-8 sm:space-y-9',
    gridGap: 'gap-4 sm:gap-5',
  },
  radii: {
    sm: 'rounded-[6px]',
    md: 'rounded-[10px]',
    lg: 'rounded-[14px]',
    xl: 'rounded-[18px]',
  },
  motion: {
    ease: [0.16, 1, 0.3, 1] as const,
    durationFast: 0.16,
    durationBase: 0.28,
    durationReveal: 0.42,
    viewport: { once: true, amount: 'some' } as const,
  },
} as const;
