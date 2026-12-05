export function AgentAvatarSvg({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.45" />
      <rect x="8.5" y="10" width="15" height="11" rx="5.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="13" cy="15.5" r="1.6" fill="currentColor" />
      <circle cx="19" cy="15.5" r="1.6" fill="currentColor" />
      <path d="M16 5.5V9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="4.5" r="1.5" fill="currentColor" />
      <path d="M12.5 24.5C13.6 25.4 14.8 25.8 16 25.8C17.2 25.8 18.4 25.4 19.5 24.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
