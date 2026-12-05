import { FluidTiltCard } from './FluidTiltCard.jsx';

export function HeroTiltArtifact({ reducedMotion }) {
  return (
    <div className="w-full max-w-md mx-auto lg:ml-auto select-none relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -right-6 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl ambient-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-6 h-36 w-36 rounded-full bg-yellow-500/15 blur-3xl ambient-float"
      />

      <FluidTiltCard reducedMotion={reducedMotion} maxTilt={8}>
        <div className="bg-[#161008]/90 backdrop-blur-xl border border-amber-500/25 p-7 sm:p-8 shadow-[0_24px_60px_-20px_rgba(245,158,11,0.28)]">
          <div
            style={{ transform: 'translateZ(18px)' }}
            className="flex items-center justify-between border-b border-amber-900/40 pb-4"
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#D6C7B2]">
              Sample Match Analysis
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-rose-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 urgent-pulse" />
              Closes in 2d
            </span>
          </div>

          <div
            style={{ transform: 'translateZ(28px)' }}
            className="pt-5 pb-6 flex items-baseline justify-between gap-4 border-b border-amber-900/40"
          >
            <div>
              <p className="text-xs text-[#8C7A63] mb-1">Qualcomm University Lab</p>
              <h3 className="text-lg font-normal text-[#FFFBEB] leading-snug">
                Embedded Systems &amp; Edge AI Internship
              </h3>
            </div>
            <div className="text-right shrink-0">
              <span className="text-3xl font-light tracking-tight text-accent">92%</span>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8C7A63]">Match</p>
            </div>
          </div>

          <div style={{ transform: 'translateZ(22px)' }} className="pt-5 space-y-4">
            <p className="text-sm text-[#D6C7B2] leading-relaxed">
              “Your C++ firmware experience and quantized PyTorch coursework directly align
              with their low-power DSP requirements.”
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#D6C7B2]">
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63]">
                Matched:
              </span>
              <span className="text-amber-300">· C++</span>
              <span className="text-amber-300">· Python</span>
              <span className="text-amber-300">· PyTorch</span>
              <span className="text-amber-300">· Embedded Systems</span>
            </div>
          </div>

          <div
            style={{ transform: 'translateZ(38px)' }}
            className="mt-6 pt-4 border-t border-amber-900/40 flex items-center justify-between text-[11px] text-[#8C7A63]"
          >
            <span>Vector Similarity · 0.924</span>
            <span className="text-accent">7-day prep ready →</span>
          </div>
        </div>
      </FluidTiltCard>
    </div>
  );
}
