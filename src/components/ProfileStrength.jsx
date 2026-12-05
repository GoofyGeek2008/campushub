import { getProfileStrength } from '../lib/utils.js';

export function ProfileStrength({ profile, resumeText }) {
  const { score, next } = getProfileStrength(profile, resumeText);
  return (
    <div className="mb-8 p-4 border border-amber-900/40 bg-[#161008]/85 backdrop-blur-md space-y-2.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] uppercase tracking-[0.12em] text-[#8C7A63]">Profile strength</span>
        <span className="text-sm text-accent font-medium tabular-nums">{score}%</span>
      </div>
      <div className="h-1.5 bg-amber-950/60 overflow-hidden" role="progressbar" aria-label="Profile strength" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-accent transition-all duration-500" style={{ width: `${score}%` }} />
      </div>
      <p className="text-xs text-[#D6C7B2]">
        {next.length ? `Next: ${next.slice(0, 2).join(' · ')}` : 'Your profile is complete.'}
      </p>
    </div>
  );
}
