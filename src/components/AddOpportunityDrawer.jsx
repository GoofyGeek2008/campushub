import { toLocalInputValue } from '../lib/utils.js';
import { useState, useEffect, useMemo } from 'react';
import { Icons } from './icons.jsx';
import { CONSTANTS } from '../lib/constants.js';

export function AddOpportunityDrawer({
  open,
  loading,
  error,
  onClose,
  onCheckDuplicate,
  onSubmit,
  onOpenExisting,
}) {
  const defaultDeadline = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return toLocalInputValue(d);
  }, []);

  const defaultStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 20);
    return toLocalInputValue(d);
  }, []);

  const defaultEnd = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 22);
    return toLocalInputValue(d);
  }, []);

  const [title, setTitle] = useState('');
  const [org, setOrg] = useState('');
  const [type, setType] = useState('hackathon');
  const [niches, setNiches] = useState(['technical']);
  const [campus, setCampus] = useState('on');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [applicationLink, setApplicationLink] = useState('https://');
  const [applyMethod, setApplyMethod] = useState('Online form + resume/portfolio');
  const [prizePool, setPrizePool] = useState('');
  const [startsAt, setStartsAt] = useState(defaultStart);
  const [endsAt, setEndsAt] = useState(defaultEnd);
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [imageFile, setImageFile] = useState(null);

  const [duplicateMatch, setDuplicateMatch] = useState(null);
  const [ignoreDuplicate, setIgnoreDuplicate] = useState(false);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setIgnoreDuplicate(false);
    if (title.trim().length < 5) {
      setDuplicateMatch(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const found = await onCheckDuplicate({ title, org });
        setDuplicateMatch(found);
      } catch {
        // Ignore background check failures
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [title, org, open, onCheckDuplicate]);

  const toggleNiche = (n) => {
    setNiches((prev) =>
      prev.includes(n) ? (prev.length > 1 ? prev.filter((x) => x !== n) : prev) : [...prev, n]
    );
  };

  const resetForm = () => {
    setTitle('');
    setOrg('');
    setType('hackathon');
    setNiches(['technical']);
    setCampus('on');
    setDescription('');
    setSkillsText('');
    setApplicationLink('https://');
    setApplyMethod('Online form + resume/portfolio');
    setPrizePool('');
    setImageFile(null);
    setDuplicateMatch(null);
    setIgnoreDuplicate(false);
    setLocalError(null);
  };

  const buildDraft = () => ({
    title: title.trim(),
    org: org.trim(),
    type,
    niche: niches,
    campus,
    description: description.trim(),
    required_skills: skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    application_link: applicationLink.trim() === 'https://' ? '' : applicationLink.trim(),
    apply_method: applyMethod.trim() || 'Online submission',
    prize_pool: prizePool.trim() || 'Recognition & Certificate',
    starts_at: new Date(startsAt).toISOString(),
    ends_at: new Date(endsAt).toISOString(),
    deadline: new Date(deadline).toISOString(),
    image_file: imageFile || undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!title.trim() || !org.trim() || !description.trim()) {
      setLocalError('Title, organizing body, and description are required.');
      return;
    }

    const due = new Date(deadline).getTime();
    const start = new Date(startsAt).getTime();
    const end = new Date(endsAt).getTime();
    if ([due, start, end].some(Number.isNaN)) {
      setLocalError('Please fill in the deadline, start and end dates.');
      return;
    }
    if (due <= Date.now()) {
      setLocalError('The deadline must be in the future.');
      return;
    }
    if (end < start) {
      setLocalError('The end date cannot be before the start date.');
      return;
    }
    if (imageFile) {
      const isJpeg = imageFile.type === 'image/jpeg' || /\.(jpe?g)$/i.test(imageFile.name);
      if (!isJpeg) {
        setLocalError('Event images must be JPEG files.');
        return;
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        setLocalError('Event images must be 5 MB or smaller.');
        return;
      }
    }

    if (!ignoreDuplicate) {
      const found = duplicateMatch || (await onCheckDuplicate({ title, org }));
      if (found) {
        setDuplicateMatch(found);
        return;
      }
    }

    if (await onSubmit(buildDraft())) resetForm();
  };

  const handlePostAnyway = async () => {
    setIgnoreDuplicate(true);
    setDuplicateMatch(null);
    if (await onSubmit(buildDraft())) resetForm();
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Add opportunity panel"
        aria-hidden={!open}
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-xl bg-[#120C05]/95 backdrop-blur-2xl border-l border-amber-900/40 overflow-y-auto transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="sticky top-0 z-10 bg-[#120C05]/95 backdrop-blur-md px-6 sm:px-8 h-16 border-b border-amber-900/35 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-accent block">
              Publish to Campus
            </span>
            <h2 className="text-base font-medium text-[#FFFBEB]">Add Opportunity</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add opportunity panel"
            className="p-1.5 text-[#D6C7B2] hover:text-[#FFFBEB] focus:outline-none focus-visible:ring-2"
          >
            <Icons.X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. HackTheQuad 36-Hour Sprint"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>

          {duplicateMatch && !ignoreDuplicate && (
            <div
              role="alert"
              className="p-4 border border-amber-400/50 bg-amber-950/35 space-y-2.5 text-xs"
            >
              <p className="text-amber-200 leading-relaxed">
                This looks like an event already posted:{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenExisting(duplicateMatch.id);
                  }}
                  className="font-medium underline underline-offset-2 text-accent"
                >
                  {duplicateMatch.title}
                </button>
              </p>
              <div className="flex items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={handlePostAnyway}
                  className="font-medium text-accent editorial-link"
                >
                  Post anyway
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuplicateMatch(null);
                    onClose();
                  }}
                  className="text-[#D6C7B2] editorial-link"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Club / Organization *
              </label>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="ACM Student Chapter"
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Opportunity Type
              </label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  if (e.target.value !== 'event') setImageFile(null);
                }}
                className="w-full bg-[#120C05] border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none capitalize"
              >
                {CONSTANTS.OPPORTUNITY_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize bg-[#120C05] text-[#FFFBEB]">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <span className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-2">
                Niche (multi-select)
              </span>
              <div className="flex flex-wrap gap-2">
                {CONSTANTS.NICHES.map((n) => {
                  const selected = niches.includes(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => toggleNiche(n)}
                      className={`px-2.5 py-1 text-xs capitalize border transition-colors ${
                        selected
                          ? 'border-amber-400 bg-amber-500/15 text-accent font-medium'
                          : 'border-amber-900/40 text-[#8C7A63] hover:text-[#FFFBEB]'
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-2">
                Location
              </span>
              <div className="flex items-center gap-4 pt-1 text-xs">
                {['on', 'off'].map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setCampus(loc)}
                    className={`capitalize ${
                      campus === loc
                        ? 'text-accent font-medium underline underline-offset-4'
                        : 'text-[#8C7A63] hover:text-[#FFFBEB]'
                    }`}
                  >
                    {loc} campus
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize tracks, eligibility, deliverables, and outcomes…"
              className="w-full bg-[#0D0904]/80 border border-amber-900/40 focus:border-amber-400 p-3 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Python, React, Embedded Systems, Git"
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Application Link
              </label>
              <input
                type="url"
                value={applicationLink}
                onChange={(e) => setApplicationLink(e.target.value)}
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Prize Pool / Stipend
              </label>
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                placeholder="$3,000 Prize Pool"
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] placeholder:text-stone-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Apply Method
            </label>
            <input
              type="text"
              value={applyMethod}
              onChange={(e) => setApplyMethod(e.target.value)}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Starts At
              </label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-xs text-[#FFFBEB] focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Ends At
              </label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-xs text-[#FFFBEB] focus:outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Deadline
              </label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-xs text-[#FFFBEB] focus:outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          {type === 'event' && (
            <div>
              <label htmlFor="event-image" className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
                Event image (optional JPEG, up to 5 MB)
              </label>
              <input
                id="event-image"
                type="file"
                accept=".jpg,.jpeg,image/jpeg"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-[#D6C7B2] file:mr-3 file:border-0 file:bg-amber-500/15 file:px-3 file:py-2 file:text-xs file:text-amber-200"
              />
              {imageFile && (
                <p className="mt-1.5 text-[11px] text-[#8C7A63]">{imageFile.name}</p>
              )}
            </div>
          )}

          {(localError || error) && (
            <p role="alert" className="text-xs text-rose-400">
              {localError || error}
            </p>
          )}

          <div className="pt-4 border-t border-amber-900/35 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#120C05]"
            >
              {loading ? 'Publishing…' : 'Publish opportunity'}
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
