// All user-supplied links go through here, so a "javascript:" or look-alike URL can never be rendered.

export function safeHttpUrl(value) {
  const raw = (value || '').trim();
  if (!raw || /^https?:\/\/$/i.test(raw)) return '';
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function extractHandle(value, host, pathPrefix) {
  let raw = (value || '').trim();
  if (!raw) return '';
  const looksLikeUrl = /^https?:\/\//i.test(raw) || raw.includes('/');
  if (!looksLikeUrl) return raw.replace(/^@/, '');
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const h = url.hostname.toLowerCase();
  if (h !== host && !h.endsWith(`.${host}`)) return null;
  const parts = url.pathname.split('/').filter(Boolean);
  if (pathPrefix) return parts[0] === pathPrefix && parts[1] ? parts[1] : null;
  return parts[0] || null;
}

/** Accepts a handle or profile URL. Returns '' when empty, null when invalid. */
export function normalizeLinkedIn(value) {
  const handle = extractHandle(value, 'linkedin.com', 'in');
  if (handle === '') return '';
  if (!handle || !/^[A-Za-z0-9\-_%]{3,100}$/.test(handle)) return null;
  return `https://www.linkedin.com/in/${handle}`;
}

/** Accepts a handle, @handle or profile URL. Returns '' when empty, null when invalid. */
export function normalizeInstagram(value) {
  const handle = extractHandle(value, 'instagram.com');
  if (handle === '') return '';
  const reserved = ['p', 'reel', 'reels', 'explore', 'stories', 'accounts'];
  if (!handle || !/^[A-Za-z0-9._]{1,30}$/.test(handle) || reserved.includes(handle)) return null;
  return `https://www.instagram.com/${handle}/`;
}

/** Ordered list of ways to reach a person. Re-validates, so bad stored data is never linked. */
export function getContactLinks(person) {
  const links = [];
  const li = normalizeLinkedIn(person?.linkedin_url);
  const ig = normalizeInstagram(person?.instagram_url);
  const other = safeHttpUrl(person?.contact_link);
  if (li) links.push({ id: 'linkedin', label: 'LinkedIn', href: li });
  if (ig) links.push({ id: 'instagram', label: 'Instagram', href: ig });
  if (other) links.push({ id: 'contact', label: links.length ? 'Other' : 'Connect', href: other });
  return links;
}
