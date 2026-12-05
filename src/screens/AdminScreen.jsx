import { toLocalInputValue } from '../lib/utils.js';
import { OpportunityEditForm } from '../components/OpportunityEditForm.jsx';
import { useState, useEffect } from 'react';
import { CONSTANTS } from '../lib/constants.js';
import { getUrgency } from '../lib/utils.js';

export function AdminScreen({
  siteSettings,
  opportunities,
  loadingSettings,
  loadingDeleteId,
  savedNotice,
  onSaveSettings,
  onPublishOpportunity,
  onDeleteOpportunity,
  onUpdateOpportunity,
  onResetHypes,
  totalHypes,
}) {
  const [form, setForm] = useState({ ...siteSettings });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm({ ...siteSettings });
  }, [siteSettings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(form);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up space-y-12">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
          Platform Administration
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
          Site Settings &amp; Moderation
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 pb-10 border-b border-amber-900/35"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Site Name
            </label>
            <input
              type="text"
              value={form.site_name}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
              className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
              Accent Colour (Live CSS Variable)
            </label>
            <div className="flex items-center gap-3 pt-1">
              {CONSTANTS.ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.name}
                  aria-label={`Select ${preset.name}`}
                  onClick={() => setForm({ ...form, accent_color: preset.value })}
                  style={{ backgroundColor: preset.value }}
                  className={`h-6 w-6 rounded-full transition-transform ${
                    form.accent_color.toLowerCase() === preset.value.toLowerCase()
                      ? 'scale-110 ring-2 ring-offset-2 ring-offset-[#0D0904] ring-[#FFFBEB]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom accent hex color"
                value={form.accent_color}
                onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                className="h-7 w-9 bg-transparent border border-amber-900/50 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
            Public Hero Headline
          </label>
          <input
            type="text"
            value={form.hero_headline}
            onChange={(e) => setForm({ ...form, hero_headline: e.target.value })}
            className="w-full bg-transparent border-b border-amber-900/50 focus:border-amber-400 py-2 text-sm text-[#FFFBEB] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-1.5">
            Public Hero Subheadline
          </label>
          <textarea
            rows={2}
            value={form.hero_subheadline}
            onChange={(e) =>
              setForm({ ...form, hero_subheadline: e.target.value })
            }
            className="w-full bg-[#161008]/85 border border-amber-900/40 focus:border-amber-400 p-3 text-sm text-[#FFFBEB] focus:outline-none"
          />
        </div>

        {savedNotice && (
          <p role="status" className="text-xs text-amber-300">
            Site settings saved and applied live.
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={loadingSettings}
            className="px-6 py-2.5 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
          >
            {loadingSettings ? 'Applying settings…' : 'Save settings'}
          </button>
        </div>
      </form>

      <section className="flex flex-wrap items-center justify-between gap-3 pb-8 border-b border-amber-900/35">
        <div>
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63]">Hype</h2>
          <p className="text-sm text-[#D6C7B2] mt-1">{totalHypes} hypes across all opportunities.</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          {confirmReset ? (
            <>
              <button type="button" className="text-rose-400 font-medium editorial-link" onClick={() => { setConfirmReset(false); onResetHypes(); }}>
                Confirm reset
              </button>
              <button type="button" className="text-[#D6C7B2] editorial-link" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="text-rose-400 editorial-link" onClick={() => setConfirmReset(true)}>
              Reset all hypes
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63]">
            Manage Opportunities ({opportunities.length})
          </h2>
          <button
            type="button"
            onClick={onPublishOpportunity}
            className="px-4 py-2 text-xs font-medium bg-accent text-[#0D0904] hover:opacity-90"
          >
            Publish an event
          </button>
        </div>

        <div className="divide-y divide-amber-900/35 border-y border-amber-900/35">
          {opportunities.map((opp) => {
            const isConfirming = confirmDeleteId === opp.id;
            const isDeleting = loadingDeleteId === opp.id;
            if (editingId === opp.id) {
              return (
                <OpportunityEditForm
                  key={opp.id}
                  opportunity={{ ...opp, deadlineLocal: toLocalInputValue(opp.deadline) }}
                  onCancel={() => setEditingId(null)}
                  onSave={async (patch) => {
                    await onUpdateOpportunity(opp.id, patch);
                    setEditingId(null);
                  }}
                />
              );
            }
            return (
              <div
                key={opp.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#FFFBEB]">{opp.title}</p>
                  <p className="text-xs text-[#8C7A63]">
                    {opp.org} · <span className="capitalize">{opp.type}</span> ·{' '}
                    {getUrgency(opp.deadline).label}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs shrink-0">
                  {!isConfirming && (
                    <button type="button" onClick={() => setEditingId(opp.id)} className="text-accent editorial-link">
                      Edit
                    </button>
                  )}
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteOpportunity(opp.id);
                        }}
                        className="text-rose-400 font-medium editorial-link"
                      >
                        {isDeleting ? 'Deleting…' : 'Confirm delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[#D6C7B2] editorial-link"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(opp.id)}
                      className="text-rose-400 hover:text-rose-300 editorial-link"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="p-6 border border-dashed border-amber-900/45 bg-[#161008]/60 space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C7A63]">
          Extensible Module Slot
        </p>
        <h3 className="text-base font-normal text-[#FFFBEB]">
          More admin tools coming
        </h3>
        <p className="text-xs text-[#D6C7B2] leading-relaxed">
          Reserved for upcoming club organizer verification, pgvector embedding index
          health metrics, and duplicate submission merge queues.
        </p>
      </section>
    </div>
  );
}
