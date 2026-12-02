import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'blue' | 'cyan';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'text-wood-walnut dark:text-slate-300',
  blue: 'text-blue-700 dark:text-blue-300',
  cyan: 'text-cyan-800 dark:text-cyan-300',
};

interface BadgeProps {
  tone?: BadgeTone;
  wrap?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge({
  tone = 'neutral',
  wrap = false,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.02em] ${
        wrap ? 'whitespace-normal leading-snug' : 'whitespace-nowrap'
      } ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
