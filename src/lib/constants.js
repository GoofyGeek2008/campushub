export const CONSTANTS = {
  DEFAULT_SITE_SETTINGS: {
    site_name: 'CampusHub',
    accent_color: '#F59E0B',
    hero_headline: 'Find the opportunities that actually fit you.',
    hero_subheadline:
      'Internships, hackathons, scholarships and campus events ranked against your skills and academic trajectory—with plain-language reasoning on every match.',
  },
  ACCENT_PRESETS: [
    { name: 'Imperial Gold', value: '#F59E0B' },
    { name: 'Champagne Amber', value: '#FBBF24' },
    { name: 'Burnished Bronze', value: '#D97706' },
    { name: 'Sunlit Ochre', value: '#EAB308' },
    { name: 'Warm Copper', value: '#EA580C' },
    { name: 'Honey Glow', value: '#FCD34D' },
  ],
  COLORS: {
    bg: '#0D0904',
    surface: '#161008',
    surfaceSubtle: '#1E160B',
    textPrimary: '#FFFBEB',
    textSecondary: '#D6C7B2',
    textMuted: '#8C7A63',
    hairline: 'rgba(245, 158, 11, 0.18)',
  },
  URGENCY_STYLES: {
    urgent: {
      dotClass: 'bg-rose-500 urgent-pulse',
      textClass: 'text-rose-400 font-medium',
    },
    soon: {
      dotClass: 'bg-amber-400',
      textClass: 'text-amber-300 font-medium',
    },
    open: {
      dotClass: 'bg-yellow-400',
      textClass: 'text-[#D6C7B2]',
    },
    closed: {
      dotClass: 'bg-stone-600',
      textClass: 'text-stone-500',
    },
  },
  TYPE_META: {
    internship: { label: 'Internship' },
    hackathon: { label: 'Hackathon' },
    scholarship: { label: 'Scholarship' },
    event: { label: 'Campus Event' },
  },
  OPPORTUNITY_TYPES: ['internship', 'hackathon', 'scholarship', 'event'],
  NICHES: ['cultural', 'technical', 'sports', 'recruitment'],
  PARTICIPATION_STATUSES: ['interested', 'applied', 'participated'],
  SAMPLE_RESUME_TEXT: `MAYA LIN
B.Tech Computer Science & Electronics | Semester 6 | GPA: 9.1/10
Skills: Python, TypeScript, React, C++, Embedded Systems, PyTorch, SQL, Git, Linux, REST APIs
Experience:
- Undergraduate Research Assistant, Autonomous Embedded Lab: Built real-time telemetry firmware in C++ and Python for low-power sensor nodes; reduced packet latency by 28%.
- Software Engineering Intern, Campus Cloud Collective: Shipped full-stack TypeScript & React dashboards used by 1,800+ students for lab equipment booking.
Projects:
- PulseNet Edge AI: Quantized PyTorch arrhythmia classifier deployed on ARM Cortex-M microcontrollers.
- OpenSyllabus Search: Semantic course prerequisite explorer built with vector embeddings and React.
Interests: Systems Engineering, Applied AI, Hardware-Software Co-Design, Hackathons`,
};
