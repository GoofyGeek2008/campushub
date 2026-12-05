import { CONSTANTS } from '../lib/constants.js';
import { formatDate } from '../lib/utils.js';

export function OpportunityPostArtwork({ opportunity }) {
  const type = opportunity.type;
  const niche = opportunity.niche?.[0] || 'technical';

  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#140D05] border-y border-amber-500/20 select-none">
      <div
        className="absolute inset-0"
        style={{
          background:
            type === 'internship'
              ? 'radial-gradient(circle at 22% 28%, rgba(245, 158, 11, 0.34), transparent 58%), linear-gradient(135deg, #1E1407 0%, #0D0904 100%)'
              : type === 'hackathon'
              ? 'radial-gradient(circle at 78% 24%, rgba(251, 191, 36, 0.35), transparent 55%), linear-gradient(135deg, #211506 0%, #0D0904 100%)'
              : type === 'scholarship'
              ? 'radial-gradient(circle at 50% 20%, rgba(234, 179, 8, 0.32), transparent 60%), linear-gradient(135deg, #1C1306 0%, #0D0904 100%)'
              : 'radial-gradient(circle at 30% 70%, rgba(217, 119, 6, 0.34), transparent 58%), linear-gradient(135deg, #1D1206 0%, #0D0904 100%)',
        }}
      />

      {opportunity.image_url ? (
        <img
          src={opportunity.image_url}
          alt={`Event artwork for ${opportunity.title}`}
          className="absolute inset-0 z-10 h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 640 360"
          className="relative z-10 w-full h-full object-cover opacity-90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
        <defs>
          <pattern id={`grid-${opportunity.id}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(245,158,11,0.10)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="360" fill={`url(#grid-${opportunity.id})`} />

        {type === 'internship' && (
          <g stroke="#FBBF24" strokeOpacity="0.65">
            <circle cx="480" cy="180" r="110" strokeWidth="1.2" strokeDasharray="6 6" />
            <circle cx="480" cy="180" r="72" strokeWidth="1.5" />
            <path d="M360 180H600M480 60V300" strokeWidth="0.9" strokeOpacity="0.4" />
            <rect x="435" y="135" width="90" height="90" rx="12" fill="rgba(245,158,11,0.12)" strokeWidth="1.6" />
            <path d="M458 180L474 196L504 164" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {type === 'hackathon' && (
          <g stroke="#F59E0B" strokeOpacity="0.75">
            <polygon points="480,75 570,128 570,232 480,285 390,232 390,128" fill="rgba(245,158,11,0.10)" strokeWidth="1.6" />
            <polygon points="480,112 538,146 538,214 480,248 422,214 422,146" stroke="#FDE68A" strokeWidth="1.2" />
            <path d="M462 166L444 180L462 194M498 166L516 180L498 194M486 160L474 200" stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {type === 'scholarship' && (
          <g stroke="#FBBF24" strokeOpacity="0.75">
            <path d="M380 155L480 110L580 155L480 200L380 155Z" fill="rgba(245,158,11,0.14)" strokeWidth="1.8" />
            <path d="M420 174V222C420 222 446 242 480 242C514 242 540 222 540 222V174" strokeWidth="1.6" />
            <path d="M565 162V218" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
            <circle cx="565" cy="224" r="5" fill="#FBBF24" />
          </g>
        )}

        {type === 'event' && (
          <g stroke="#F59E0B" strokeOpacity="0.75">
            <circle cx="480" cy="180" r="95" fill="rgba(245,158,11,0.08)" strokeWidth="1.4" />
            <path d="M385 180Q415 120 445 180T505 180T565 180" stroke="#FDE68A" strokeWidth="2.4" fill="none" />
            <path d="M395 198Q425 145 455 198T515 198T565 198" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
          </g>
        )}
        </svg>
      )}

      <div className="absolute inset-0 z-20 p-5 sm:p-6 flex flex-col justify-between bg-gradient-to-r from-[#0D0904]/90 via-[#0D0904]/55 to-transparent">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium bg-[#0D0904]/80 border border-amber-500/35 text-amber-300">
            {CONSTANTS.TYPE_META[opportunity.type]?.label || opportunity.type}
          </span>
          <span className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] bg-[#0D0904]/75 text-[#D6C7B2] capitalize">
            {niche}
          </span>
        </div>

        <div className="max-w-sm space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-amber-400/90">
            {opportunity.prize_pool || 'Campus Featured'}
          </p>
          <p className="text-base sm:text-lg font-medium text-[#FFFBEB] leading-snug line-clamp-2">
            {opportunity.title}
          </p>
          <p className="text-xs text-[#D6C7B2]">
            {formatDate(opportunity.starts_at)} · {opportunity.campus === 'on' ? 'On Campus' : 'Off Campus'}
          </p>
        </div>
      </div>
    </div>
  );
}
