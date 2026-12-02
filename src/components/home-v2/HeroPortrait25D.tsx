import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, AudioLines, MapPin, Settings } from 'lucide-react';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { DESIGN_TOKENS } from '../../styles/designSystem';
import {
  computeAmbientHero25DWave,
  computeHeroPortrait25DParallax,
  preloadPortraitAsset,
} from '../../utils/virtualGuide';

interface HeroPortrait25DProps {
  portraitUrl: string;
  ownerName: string;
  onStartTour?: () => void;
}

const MAX_DRAG_OFFSET_PX = 36;

export function HeroPortrait25D({
  portraitUrl,
  ownerName,
  onStartTour,
}: HeroPortrait25DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerActiveRef = useRef(false);
  const draggingRef = useRef(false);
  const dragOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetDragRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentDragRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetNormRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentNormRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { prefersReducedMotion, shouldReduceMotion } = useMotionPreference();

  useEffect(() => {
    void preloadPortraitAsset(portraitUrl);
  }, [portraitUrl]);

  const applyParallax = useCallback(
    (normX: number, normY: number, dragX = 0, dragY = 0) => {
      const el = stageRef.current;
      if (!el) return;
      const t = computeHeroPortrait25DParallax(normX, normY, prefersReducedMotion);
      el.style.setProperty('--hero-rx', `${t.rotateX}deg`);
      el.style.setProperty('--hero-ry', `${t.rotateY}deg`);
      el.style.setProperty('--hero-px', `${t.parallaxX}`);
      el.style.setProperty('--hero-py', `${t.parallaxY}`);
      el.style.setProperty('--hero-lx', `${t.lightXPercent}%`);
      el.style.setProperty('--hero-ly', `${t.lightYPercent}%`);
      el.style.setProperty('--hero-dx', `${prefersReducedMotion ? 0 : dragX.toFixed(2)}px`);
      el.style.setProperty('--hero-dy', `${prefersReducedMotion ? 0 : dragY.toFixed(2)}px`);
    },
    [prefersReducedMotion],
  );

  // Continuous 60fps 2.5D parallax spring, grab-move offset, & ambient hover float
  useEffect(() => {
    if (prefersReducedMotion) {
      pointerActiveRef.current = false;
      draggingRef.current = false;
      setIsHovered(false);
      setIsDragging(false);
      applyParallax(0, 0, 0, 0);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();

    const tick = (nowMs: number) => {
      const elapsedSec = (nowMs - startMs) / 1000;
      const desired = pointerActiveRef.current
        ? targetNormRef.current
        : (() => {
            const wave = computeAmbientHero25DWave(elapsedSec, false);
            return { x: wave.normX, y: wave.normY };
          })();

      const cur = currentNormRef.current;
      const tiltLerp = draggingRef.current ? 0.2 : 0.12;
      cur.x += (desired.x - cur.x) * tiltLerp;
      cur.y += (desired.y - cur.y) * tiltLerp;

      const desiredDrag = draggingRef.current ? targetDragRef.current : { x: 0, y: 0 };
      const curDrag = currentDragRef.current;
      const dragLerp = draggingRef.current ? 0.24 : 0.11;
      curDrag.x += (desiredDrag.x - curDrag.x) * dragLerp;
      curDrag.y += (desiredDrag.y - curDrag.y) * dragLerp;

      applyParallax(cur.x, cur.y, curDrag.x, curDrag.y);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const heroSection = stageRef.current?.closest('#hero-v2') ?? null;

    const handleHeroPointerMove = (e: Event) => {
      if (draggingRef.current) return;
      const pe = e as PointerEvent;
      if (pe.pointerType === 'touch') return;
      const stageEl = stageRef.current;
      if (!stageEl) return;
      const refEl = heroSection ?? stageEl;
      const rect = refEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const stageRect = stageEl.getBoundingClientRect();
      const stageCenterX = stageRect.left + stageRect.width / 2;
      const stageCenterY = stageRect.top + stageRect.height / 2;
      const normX = Math.max(-1, Math.min(1, (pe.clientX - stageCenterX) / (rect.width * 0.42)));
      const normY = Math.max(-1, Math.min(1, (pe.clientY - stageCenterY) / (rect.height * 0.42)));

      pointerActiveRef.current = true;
      targetNormRef.current = { x: normX, y: normY };
    };

    const handleHeroPointerLeave = () => {
      if (draggingRef.current) return;
      pointerActiveRef.current = false;
      setIsHovered(false);
    };

    const handleWindowPointerMove = (pe: PointerEvent) => {
      if (!draggingRef.current) return;
      const stageEl = stageRef.current;
      if (!stageEl) return;

      const dxRaw = pe.clientX - dragOriginRef.current.x;
      const dyRaw = pe.clientY - dragOriginRef.current.y;
      const clampedDx = Math.max(-MAX_DRAG_OFFSET_PX, Math.min(MAX_DRAG_OFFSET_PX, dxRaw * 0.45));
      const clampedDy = Math.max(-MAX_DRAG_OFFSET_PX, Math.min(MAX_DRAG_OFFSET_PX, dyRaw * 0.45));
      targetDragRef.current = { x: clampedDx, y: clampedDy };

      const rect = stageEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const normX = Math.max(-1, Math.min(1, ((pe.clientX - rect.left) / rect.width) * 2 - 1));
        const normY = Math.max(-1, Math.min(1, ((pe.clientY - rect.top) / rect.height) * 2 - 1));
        pointerActiveRef.current = true;
        targetNormRef.current = { x: normX, y: normY };
      }
    };

    const stopDragging = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      targetDragRef.current = { x: 0, y: 0 };
      setIsDragging(false);
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (pointerActiveRef.current || draggingRef.current) return;
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        const normX = Math.max(-1, Math.min(1, e.gamma / 28));
        const normY = Math.max(-1, Math.min(1, (e.beta - 35) / 28));
        if (Math.abs(normX) > 0.04 || Math.abs(normY) > 0.04) {
          targetNormRef.current = { x: normX, y: normY };
          pointerActiveRef.current = true;
          window.setTimeout(() => {
            if (!draggingRef.current) {
              pointerActiveRef.current = false;
            }
          }, 900);
        }
      }
    };

    heroSection?.addEventListener('pointermove', handleHeroPointerMove);
    heroSection?.addEventListener('pointerleave', handleHeroPointerLeave);
    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.cancelAnimationFrame(rafId);
      heroSection?.removeEventListener('pointermove', handleHeroPointerMove);
      heroSection?.removeEventListener('pointerleave', handleHeroPointerLeave);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [applyParallax, prefersReducedMotion]);

  const updateNormFromStage = (clientX: number, clientY: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const normY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
    pointerActiveRef.current = true;
    targetNormRef.current = { x: normX, y: normY };
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    setIsHovered(true);
    updateNormFromStage(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    draggingRef.current = true;
    dragOriginRef.current = { x: e.clientX, y: e.clientY };
    setIsHovered(true);
    setIsDragging(true);
    updateNormFromStage(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || draggingRef.current) return;
    if (e.pointerType !== 'touch') {
      setIsHovered(true);
    }
    updateNormFromStage(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerLeave = () => {
    if (draggingRef.current) return;
    pointerActiveRef.current = false;
    setIsHovered(false);
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.5,
        delay: shouldReduceMotion ? 0 : 0.06,
        ease: DESIGN_TOKENS.motion.ease,
      }}
      className="relative flex w-full max-w-[320px] flex-col items-center sm:max-w-[336px]"
    >
      {/* Floating Greeting & Virtual Tour Speech Bubble */}
      {onStartTour && (
        <div className="animate-guide-bubble-float relative z-20 mb-2.5 w-full max-w-[295px] rounded-[13px] border border-blue-500/25 dark:border-cyan-400/25 bg-wood-surface/95 dark:bg-[#101726]/95 px-3.5 py-2.5 shadow-md backdrop-blur-md">
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-cyan-300"
            >
              <AudioLines className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] leading-[1.48] text-wood-walnut dark:text-slate-300">
                <strong className="font-semibold text-wood-ink dark:text-white">Hey there!</strong>{' '}
                I&apos;m Ibtashamur Rahman. Welcome to my portfolio! Let me guide you through my journey...
              </p>
              <button
                type="button"
                onClick={onStartTour}
                aria-label="Start interactive portfolio virtual tour with voice guide"
                className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-blue-700 dark:text-cyan-300 transition-colors hover:text-blue-800 dark:hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-[4px] cursor-pointer"
              >
                <span>Start Virtual Tour</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Speech bubble downward pointer */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 left-11 h-3 w-3 rotate-45 border-r border-b border-blue-500/25 dark:border-cyan-400/25 bg-wood-surface dark:bg-[#101726]"
          />
        </div>
      )}

      {/* Borderless Interactive Movable 2.5D Hologram Stage */}
      <div
        ref={stageRef}
        data-hero-portrait-25d="true"
        data-hovered={isHovered && !prefersReducedMotion ? 'true' : 'false'}
        data-dragging={isDragging ? 'true' : 'false'}
        onPointerEnter={handlePointerEnter}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={`Interactive borderless 2.5D holographic portrait of ${ownerName} — move cursor or drag to tilt`}
        className={`hero-25d-stage touch-pan-y relative flex w-full flex-col items-center pb-5 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Depth Layer 1 (-56px Z): Volumetric cobalt optical aura */}
        <div
          aria-hidden="true"
          className="hero-25d-aura pointer-events-none absolute inset-4 rounded-full opacity-50 dark:opacity-80 blur-2xl"
          style={{
            background:
              'radial-gradient(58% 58% at 50% 45%, rgba(37, 99, 235, 0.36) 0%, rgba(14, 165, 233, 0.16) 54%, transparent 100%)',
          }}
        />

        {/* Depth Layer 2 (-34px Z): Concentric orbital HUD rings + cyan registration corners */}
        <div
          aria-hidden="true"
          className="hero-25d-rings pointer-events-none absolute inset-x-0 top-0 bottom-5 flex items-center justify-center"
        >
          {/* 4 floating cyan L-corner brackets (zero card border) */}
          <span className="hero-25d-bracket hero-25d-bracket-tl absolute top-2 left-4 h-3.5 w-3.5 border-t-2 border-l-2 border-sky-400/65 dark:border-cyan-400/65" />
          <span className="hero-25d-bracket hero-25d-bracket-tr absolute top-2 right-4 h-3.5 w-3.5 border-t-2 border-r-2 border-sky-400/65 dark:border-cyan-400/65" />
          <span className="hero-25d-bracket hero-25d-bracket-bl absolute bottom-10 left-4 h-3.5 w-3.5 border-b-2 border-l-2 border-sky-400/65 dark:border-cyan-400/65" />
          <span className="hero-25d-bracket hero-25d-bracket-br absolute bottom-10 right-4 h-3.5 w-3.5 border-b-2 border-r-2 border-sky-400/65 dark:border-cyan-400/65" />

          <svg
            viewBox="0 0 420 420"
            className="h-full w-full text-sky-500/50 dark:text-cyan-400/45"
            fill="none"
          >
            {/* Cardinal alignment ticks & outer cyan orbital ring */}
            <g className="animate-hud-orbit-slow" style={{ transformOrigin: '210px 210px' }}>
              <circle
                cx="210"
                cy="210"
                r="186"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeDasharray="10 10 2 10"
              />
              <path
                d="M 210 14 A 196 196 0 0 1 325 50"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeOpacity="0.8"
              />
              <path
                d="M 95 370 A 196 196 0 0 1 210 406"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeOpacity="0.8"
              />
              <circle cx="34" cy="245" r="4" fill="currentColor" fillOpacity="0.85" />
            </g>
            <g className="animate-hud-orbit-reverse" style={{ transformOrigin: '210px 210px' }}>
              <circle
                cx="210"
                cy="210"
                r="168"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeOpacity="0.65"
                strokeDasharray="24 14 6 14"
              />
              <line x1="210" y1="22" x2="210" y2="38" stroke="currentColor" strokeWidth="1.4" />
              <line x1="18" y1="210" x2="34" y2="210" stroke="currentColor" strokeWidth="1.4" />
              <line x1="386" y1="210" x2="402" y2="210" stroke="currentColor" strokeWidth="1.4" />
            </g>
          </svg>
        </div>

        {/* Depth Layer 3 (-8px Z): Double glowing 3D holographic pedestal & ground shadow */}
        <div
          aria-hidden="true"
          className="hero-25d-cast-shadow animate-hero-shadow-pulse pointer-events-none absolute -bottom-1 left-1/2 h-11 w-[82%] -translate-x-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.28) 0%, rgba(37, 99, 235, 0.14) 50%, transparent 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-holo-pedestal-plane animate-hero-pedestal-pulse pointer-events-none absolute bottom-0 left-1/2 h-16 w-[88%] -translate-x-1/2 rounded-full border-2 border-sky-400/55 dark:border-cyan-400/65 shadow-[0_0_24px_rgba(56,189,248,0.4)]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.2) 0%, rgba(37, 99, 235, 0.05) 64%, transparent 80%)',
          }}
        >
          <div className="absolute inset-2 rounded-full border border-sky-400/45 dark:border-cyan-300/50" />
        </div>

        {/* Depth Layer 4 (+34px..+50px Z): Borderless feathered 2.5D portrait hologram */}
        <div className="hero-25d-card animate-hero-portrait-float relative w-full px-3">
          <div className="hero-holo-mask-radial relative aspect-square w-full overflow-hidden">
            <img
              src={portraitUrl}
              alt={`2.5D holographic portrait of ${ownerName}`}
              width={1672}
              height={941}
              draggable={false}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="pointer-events-none h-full w-full object-cover object-center select-none"
            />

            {/* Masked vertical hologram scan sweep */}
            <div
              aria-hidden="true"
              className="animate-hero-holo-scan pointer-events-none absolute inset-x-0 top-0 h-16"
              style={{
                background:
                  'linear-gradient(to bottom, transparent 0%, rgba(96, 165, 250, 0.18) 50%, transparent 100%)',
              }}
            />

            {/* Masked cursor specular rim reflection */}
            <div
              aria-hidden="true"
              className="hero-25d-cursor-light pointer-events-none absolute inset-0 mix-blend-screen"
            />
          </div>
        </div>

        {/* Depth Layer 5 (+60px..+74px Z): Crisp Chamfered IPE · SUST | Bangladesh Plaque */}
        <div className="hero-25d-foreground relative z-10 -mt-12 flex items-center justify-center">
          <div className="hero-holo-plaque inline-flex items-center gap-2.5 bg-[#071329]/95 px-5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.04em] text-white shadow-[0_8px_24px_rgba(14,165,233,0.34)] ring-1 ring-cyan-400/60 backdrop-blur-md">
            <Settings className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
            <span className="h-3.5 w-px bg-cyan-400/35" aria-hidden="true" />
            <span className="whitespace-nowrap">IPE · SUST</span>
            <span className="h-3.5 w-px bg-cyan-400/35" aria-hidden="true" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-slate-200">
              <MapPin className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />
              <span>Bangladesh</span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
