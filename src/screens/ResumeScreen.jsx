import { useState, useEffect } from 'react';
import { Icons } from '../components/icons.jsx';
import { CONSTANTS } from '../lib/constants.js';
import { formatDate } from '../lib/utils.js';

export function ResumeScreen({ resumeText, savedAt, loading, error, onSave }) {
  const [text, setText] = useState(resumeText || '');

  useEffect(() => {
    setText(resumeText || '');
  }, [resumeText]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(text);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 pt-10 pb-28 animate-fade-up">
      <div className="mb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent mb-2">
          Skill Extraction &amp; Matching Context
        </p>
        <h1 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] hero-gradient-text">
          Resume &amp; Experience
        </h1>
      </div>

      <div className="mb-6 py-3.5 px-4 border border-amber-900/40 bg-[#161008]/85 backdrop-blur-md flex items-center justify-between gap-4 text-xs text-[#D6C7B2]">
        <div className="flex items-center gap-2.5">
          <Icons.Lock className="w-3.5 h-3.5 text-accent shrink-0" />
          <span>
            <strong className="font-medium text-[#FFFBEB]">
              Private to you. Nobody else can see this.
            </strong>{' '}
            Used solely to compute your match percentages and tailored prep checklists.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setText(CONSTANTS.SAMPLE_RESUME_TEXT)}
          className="text-accent editorial-link shrink-0"
        >
          Load sample
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="resume-textarea"
            className="block text-[11px] uppercase tracking-[0.12em] text-[#8C7A63] mb-2"
          >
            Paste plain-text resume, coursework, and project highlights
          </label>
          <textarea
            id="resume-textarea"
            rows={14}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your resume text here…"
            className="w-full bg-[#161008]/85 border border-amber-900/40 focus:border-amber-400 p-4 text-sm font-mono leading-relaxed text-[#FFFBEB] focus:outline-none transition-colors"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 text-sm font-medium bg-accent shadow-[0_0_24px_-6px_var(--accent)] hover:opacity-95 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
          >
            {loading ? 'Updating matches…' : 'Save resume'}
          </button>

          {savedAt && (
            <span className="text-xs text-[#8C7A63]">
              Last updated {formatDate(savedAt, true)}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
