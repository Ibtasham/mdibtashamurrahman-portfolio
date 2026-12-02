import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { DESIGN_TOKENS } from '../../styles/designSystem';
import { isGuideHomePath } from '../../utils/virtualGuide';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const [guideOpen, setGuideOpen] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.guideOpen === 'true',
  );
  const { pathname } = useLocation();
  const { prefersReducedMotion } = useMotionPreference();
  const isMainHome = isGuideHomePath(pathname);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };

    const onGuideState = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setGuideOpen(Boolean(detail?.open));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('portfolio-virtual-guide:state', onGuideState);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('portfolio-virtual-guide:state', onGuideState);
    };
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && !guideOpen && (
        <motion.button
          type="button"
          onClick={handleScrollTop}
          aria-label="Back to top"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{
            duration: DESIGN_TOKENS.motion.durationFast,
            ease: DESIGN_TOKENS.motion.ease,
          }}
          className={`fixed right-4 sm:right-6 ${
            isMainHome ? 'bottom-[4.75rem] sm:bottom-[5.25rem]' : 'bottom-5'
          } z-30 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-wood-default dark:border-[#242c3d] bg-wood-surface/95 dark:bg-[#11151f]/95 px-3.5 text-xs font-semibold text-wood-ink dark:text-slate-100 shadow-lg backdrop-blur-md transition-colors duration-150 hover:border-blue-600/70 hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 cursor-pointer`}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Top</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
