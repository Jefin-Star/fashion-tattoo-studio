import { useRef, useState, MouseEvent } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { STUDIO_CONFIG } from '../config/studioConfig';

interface PiercingParallaxSectionProps {
  onBookPiercing: (specialist: string, ideaHint: string, placement: string) => void;
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

function GlossyTiltCard({ children, className = '', disabled = false }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 6,
      rotateY: x * 6,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: disabled
          ? undefined
          : `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`transform-gpu will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

export function PiercingParallaxSection({ onBookPiercing }: PiercingParallaxSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [selectedTierId, setSelectedTierId] = useState(
    STUDIO_CONFIG.piercingParallax.customPricingTiers[0].id
  );
  const [selectedFinishId, setSelectedFinishId] = useState(
    STUDIO_CONFIG.piercingParallax.jewelryFinishes[0].id
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  // Layered compositor-only parallax transforms (desktop & mobile tuned)
  const backdropY = useTransform(smoothProgress, [0, 1], shouldReduceMotion ? [0, 0] : [-36, 36]);
  const backdropScale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    shouldReduceMotion ? [1, 1, 1] : [0.97, 1.03, 0.99]
  );

  const earCardY = useTransform(smoothProgress, [0, 1], shouldReduceMotion ? [0, 0] : [32, -32]);
  const noseCardY = useTransform(smoothProgress, [0, 1], shouldReduceMotion ? [0, 0] : [-18, 22]);
  const navelCardY = useTransform(smoothProgress, [0, 1], shouldReduceMotion ? [0, 0] : [44, -40]);

  const cardTransforms = [earCardY, noseCardY, navelCardY];

  const activeTier =
    STUDIO_CONFIG.piercingParallax.customPricingTiers.find((t) => t.id === selectedTierId) ??
    STUDIO_CONFIG.piercingParallax.customPricingTiers[0];
  const activeFinish =
    STUDIO_CONFIG.piercingParallax.jewelryFinishes.find((f) => f.id === selectedFinishId) ??
    STUDIO_CONFIG.piercingParallax.jewelryFinishes[0];

  const computedPrice = activeTier.basePrice + activeFinish.addOn;

  return (
    <section
      ref={sectionRef}
      id="piercings"
      className="relative py-20 lg:py-32 bg-[#070709] border-t border-white/[0.06] overflow-x-clip"
    >
      {/* 3D Parallax Depth Backdrop Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={{ y: backdropY, scale: backdropScale }}
          className="absolute inset-0 flex items-center justify-center opacity-20 transform-gpu"
        >
          <img
            src={STUDIO_CONFIG.piercingParallax.depthBackdropImage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full max-w-5xl h-auto object-contain blur-[1px]"
          />
        </motion.div>
        {/* Specular Obsidian Depth Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#070709] via-[#070709]/65 to-[#070709]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06)_0%,transparent_55%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14 lg:mb-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E03E24] mb-3">
              {STUDIO_CONFIG.piercingParallax.kicker}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {STUDIO_CONFIG.piercingParallax.heading}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              {STUDIO_CONFIG.piercingParallax.description}
            </p>
          </div>
        </div>

        {/* 3D Parallax Photorealistic Model Trio */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start mb-16 lg:mb-24">
          {STUDIO_CONFIG.piercingParallax.models.map((model, idx) => {
            const yMotion = cardTransforms[idx] ?? earCardY;
            const staggerOffset =
              idx === 1 ? 'md:mt-10' : idx === 2 ? 'md:mt-4' : '';

            return (
              <motion.article
                key={model.id}
                style={{ y: yMotion }}
                className={`transform-gpu ${staggerOffset}`}
              >
                <GlossyTiltCard disabled={Boolean(shouldReduceMotion)}>
                  <div className="group relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#1A1A20] to-[#0E0E12] border border-white/[0.14] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                    {/* Top Glossy Specular Highlight Edge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent z-20"
                    />

                    {/* Model Portrait Frame */}
                    <div className="relative h-[360px] sm:h-[400px] overflow-hidden bg-[#0A0A0D]">
                      {!failedImages[model.id] ? (
                        <img
                          src={model.image}
                          alt={`${model.title} — ${model.category} with ${model.needleSpec}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [model.id]: true }))
                          }
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-950 flex flex-col items-center justify-center p-6 text-center">
                          <Sparkles className="w-7 h-7 text-zinc-500 mb-2" />
                          <span className="text-sm font-medium text-zinc-300">{model.title}</span>
                        </div>
                      )}

                      {/* Contrast Scrim */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0D0D11] via-[#0D0D11]/25 to-transparent"
                      />
                    </div>

                    {/* Glossy Editorial Details */}
                    <div className="relative p-6 space-y-3 bg-gradient-to-b from-[#141418]/90 to-[#0C0C0F]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#E03E24] font-semibold">{model.category}</span>
                        <span className="font-mono-tabular font-semibold text-white">
                          {model.startingPrice}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
                        {model.title}
                      </h3>

                      <p className="text-sm text-zinc-300 leading-relaxed pt-1">
                        {model.description}
                      </p>
                    </div>
                  </div>
                </GlossyTiltCard>
              </motion.article>
            );
          })}
        </div>

        {/* High-End Glossy Customized Pricing Console (Starting at ₹500) */}
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#19191F]/95 via-[#111115]/95 to-[#0B0B0E]/95 backdrop-blur-xl border border-white/[0.14] shadow-[0_32px_80px_rgba(0,0,0,0.75)]">
          {/* Specular Gloss Top Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-6 sm:p-10 items-center">
            {/* Left Customizer Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E03E24] mb-2">
                  Customized Piercing Studio Pricing
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  Precision Piercings Starting at{' '}
                  <span className="font-mono-tabular">
                    {STUDIO_CONFIG.piercingParallax.basePriceDisplay}
                  </span>
                </h3>
              </div>

              {/* Placement Selector */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-zinc-400">
                  1. Select Piercing Placement
                </p>
                <div className="flex flex-wrap gap-2">
                  {STUDIO_CONFIG.piercingParallax.customPricingTiers.map((tier) => {
                    const active = tier.id === activeTier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                          active
                            ? 'bg-[#E03E24] border-[#E03E24] text-white'
                            : 'bg-white/[0.04] border-white/[0.1] text-zinc-300 hover:text-white hover:border-white/25'
                        }`}
                      >
                        {tier.label} · Customized Price
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jewelry Finish Selector */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-zinc-400">
                  2. Select Implant-Grade Jewelry Finish
                </p>
                <div className="flex flex-wrap gap-2">
                  {STUDIO_CONFIG.piercingParallax.jewelryFinishes.map((finish) => {
                    const active = finish.id === activeFinish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => setSelectedFinishId(finish.id)}
                        className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-white/[0.04] border-white/[0.1] text-zinc-300 hover:text-white hover:border-white/25'
                        }`}
                      >
                        {finish.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Live Estimate & Booking CTA */}
            <div className="lg:col-span-5 p-6 sm:p-7 rounded-xl bg-[#0A0A0D]/90 border border-white/[0.1] space-y-5">
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-white/[0.08]">
                <div>
                  <p className="text-xs text-zinc-400">Estimated Piercing Rate</p>
                  <p className="text-sm font-medium text-zinc-200 mt-0.5">
                    {activeTier.label} · {activeFinish.label}
                  </p>
                </div>
                <p className="font-display text-xl sm:text-2xl font-semibold text-white">
                  Customized Price
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Procedure Tooling</span>
                <span className="font-mono-tabular text-zinc-200">
                  {activeTier.needleGauge} Needle
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onBookPiercing(
                    'Body Piercing Specialist',
                    `${activeTier.label} Piercing with ${activeFinish.label} (${activeTier.needleGauge}, est. ₹${computedPrice})`,
                    activeTier.placement
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#E03E24] hover:bg-[#C8321B] rounded-md transition-colors min-h-[46px]"
              >
                <span>Book {activeTier.label} Piercing</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
