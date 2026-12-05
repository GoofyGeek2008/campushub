export function TopProgressLine({ active }) {
  if (!active) return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading content"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-amber-950/80 overflow-hidden pointer-events-none"
    >
      <div className="h-full w-1/2 bg-accent progress-line-bar" />
    </div>
  );
}
