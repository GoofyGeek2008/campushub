import { getContactLinks } from '../lib/links.js';

/** LinkedIn / Instagram / other buttons that open the person's profile in a new tab. */
export function ConnectLinks({ person, className = '' }) {
  const links = getContactLinks(person);
  if (!links.length) return <span className="text-xs text-[#8C7A63] shrink-0">No public link yet</span>;
  return (
    <div className={`flex items-center gap-3 shrink-0 ${className}`}>
      {links.map((link) => (
        <a
          key={link.id}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Connect with ${person.full_name} on ${link.label}`}
          className="text-xs font-medium text-accent editorial-link"
        >
          {link.label} ↗
        </a>
      ))}
    </div>
  );
}
