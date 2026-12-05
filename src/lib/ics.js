const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const escapeText = (s) =>
  String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// RFC 5545: lines are folded at 75 octets; continuation lines start with a space.
function fold(line) {
  const enc = new TextEncoder();
  let out = '';
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > 75) {
      out += '\r\n ';
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
}

export function buildDeadlineIcs(opportunity, siteName = 'CampusHub') {
  const start = new Date(opportunity.deadline);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CampusHub//Deadlines//EN',
    'BEGIN:VEVENT',
    `UID:${opportunity.id}@campushub`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`Deadline: ${opportunity.title}`)}`,
    `DESCRIPTION:${escapeText(`${opportunity.org} · ${opportunity.apply_method || ''} ${opportunity.application_link || ''} (added from ${siteName})`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(`Due tomorrow: ${opportunity.title}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadDeadlineIcs(opportunity, siteName) {
  const blob = new Blob([buildDeadlineIcs(opportunity, siteName)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${opportunity.title.replace(/[^a-z0-9]+/gi, '-').slice(0, 50)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
