import { useState } from 'react';
import { CONSTANTS } from '../lib/constants.js';

const LABEL = 'block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1';
const INPUT = 'w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-1.5 text-sm text-[#FFFBEB] focus:outline-none';

export function OpportunityEditForm({ opportunity, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: opportunity.title,
    org: opportunity.org,
    type: opportunity.type,
    deadline: opportunity.deadlineLocal,
    prize_pool: opportunity.prize_pool || '',
    application_link: opportunity.application_link || '',
    apply_method: opportunity.apply_method || '',
    description: opportunity.description || '',
    skills: opportunity.required_skills.join(', '),
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const date = new Date(form.deadline);
    if (Number.isNaN(date.getTime())) {
      setError('Please enter a valid deadline.');
      return;
    }
    setSaving(true);
    const { skills, ...rest } = form;
    try {
      await onSave({
        ...rest,
        deadline: date.toISOString(),
        required_skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
    } catch (err) {
      setError(err?.message || 'Could not save changes.');
      setSaving(false);
    }
  };

  const field = (key, label, type = 'text') => (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={INPUT} />
    </label>
  );

  return (
    <form onSubmit={submit} className="py-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field('title', 'Title')}
        {field('org', 'Organiser')}
        <label className="block">
          <span className={LABEL}>Type</span>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={`${INPUT} bg-[#161008]`}>
            {CONSTANTS.OPPORTUNITY_TYPES.map((t) => (
              <option key={t} value={t}>{CONSTANTS.TYPE_META[t].label}</option>
            ))}
          </select>
        </label>
        {field('deadline', 'Deadline', 'datetime-local')}
        {field('prize_pool', 'Prize pool / stipend')}
        {field('application_link', 'Application link')}
        {field('apply_method', 'How to apply')}
        {field('skills', 'Required skills (comma separated)')}
      </div>
      <label className="block">
        <span className={LABEL}>Description</span>
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full bg-[#161008]/85 border border-amber-900/40 focus:border-amber-400 p-3 text-sm text-[#FFFBEB] focus:outline-none" />
      </label>
      {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}
      <div className="flex items-center gap-5">
        <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-medium bg-accent disabled:opacity-60">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-[#D6C7B2] editorial-link">Cancel</button>
      </div>
    </form>
  );
}
