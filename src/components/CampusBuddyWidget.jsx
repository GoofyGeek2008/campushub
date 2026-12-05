import { ConnectLinks } from './ConnectLinks.jsx';
import { useState, useEffect, useRef } from 'react';
import { AgentAvatarSvg } from './AgentAvatarSvg.jsx';
import { Icons } from './icons.jsx';
import { getUrgency } from '../lib/utils.js';

export function CampusBuddyWidget({
  open,
  isLoggedIn,
  messages,
  loading,
  onToggle,
  onSendMessage,
  onSelectOpportunity,
  onNavigateAuth,
}) {
  const [input, setInput] = useState('');
  const [voiceMode, setVoiceMode] = useState(false);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (open && scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const interestGroups = ['Cultural', 'Technical', 'Sports', 'Recruitment'];

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {open && (
        <section
          aria-label="CampusBuddy AI Chat Bot"
          className="animate-panel-pop origin-bottom-right mb-3 w-[calc(100vw-3rem)] sm:w-[410px] h-[540px] max-h-[78vh] flex flex-col bg-[#120C05]/95 backdrop-blur-2xl border border-amber-500/30 shadow-[0_24px_60px_-15px_rgba(245,158,11,0.34)] overflow-hidden"
        >
          <div className="headerBar">
            <div className="flex items-center gap-3">
              <div className="user-photo text-accent">
                <AgentAvatarSvg size={22} />
              </div>
              <div>
                <p className="title">CampusBuddy AI</p>
                <p className="text-[11px] text-amber-300/80 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Opportunity &amp; Peer Concierge
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggle}
              aria-label="Close CampusBuddy"
              className="p-1.5 text-[#D6C7B2] hover:text-[#FFFBEB] focus:outline-none focus-visible:ring-2"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>

          {!isLoggedIn ? (
            <div className="p-7 my-auto text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-full border border-amber-400/50 bg-[#1E160B] text-accent flex items-center justify-center">
                <AgentAvatarSvg size={26} />
              </div>
              <p className="text-sm font-medium text-[#FFFBEB]">
                Create an account to chat with CampusBuddy
              </p>
              <p className="text-xs text-[#8C7A63] leading-relaxed">
                Ask for tailored internships, teammates in your department, or senior
                mentors across campus interest groups.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggle();
                    onNavigateAuth();
                  }}
                  className="text-sm font-medium text-accent editorial-link"
                >
                  Sign in or create an account →
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="px-4 py-2.5 border-b border-amber-900/35 bg-[#161008]">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8C7A63] mb-1.5">
                  Interest Groups
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {interestGroups.map((group) => (
                    <button
                      key={group}
                      type="button"
                      onClick={() =>
                        onSendMessage(`Show ${group} opportunities and student peers`)
                      }
                      className="px-2.5 py-0.5 text-[11px] border border-amber-500/25 bg-[#0D0904] hover:border-amber-400 text-[#FFFBEB] transition-colors"
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>

              <div className="chatbox">
                <div className="chatlogs">
                  {messages.map((msg) =>
                    msg.sender === 'user' ? (
                      <div key={msg.id} className="chat self">
                        <p className="chat-message">{msg.text}</p>
                      </div>
                    ) : (
                      <div key={msg.id} className="space-y-2.5">
                        <div className="chat friend">
                          <div className="user-photo text-accent">
                            <AgentAvatarSvg size={18} />
                          </div>
                          <p className="chat-message">{msg.text}</p>
                        </div>

                        {msg.opportunities && msg.opportunities.length > 0 && (
                          <div className="pl-10 space-y-2">
                            <p className="text-[10px] uppercase tracking-[0.12em] text-[#8C7A63]">
                              Matching Opportunities
                            </p>
                            {msg.opportunities.map((opp) => {
                              const urg = getUrgency(opp.deadline);
                              return (
                                <button
                                  key={opp.id}
                                  type="button"
                                  onClick={() => {
                                    onToggle();
                                    onSelectOpportunity(opp.id);
                                  }}
                                  className="w-full text-left p-3 bg-[#1A1208] border border-amber-500/25 hover:border-amber-400 transition-colors block"
                                >
                                  <div className="flex items-center justify-between text-[11px] text-[#8C7A63]">
                                    <span className="uppercase">{opp.type}</span>
                                    <span className="text-amber-300">{urg.label}</span>
                                  </div>
                                  <p className="text-xs font-medium text-[#FFFBEB] mt-1">
                                    {opp.title}
                                  </p>
                                  <p className="text-[11px] text-[#D6C7B2] mt-0.5">
                                    {opp.org} · {opp.prize_pool}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {msg.people && msg.people.length > 0 && (
                          <div className="pl-10 space-y-2">
                            <p className="text-[10px] uppercase tracking-[0.12em] text-[#8C7A63]">
                              Discoverable Peers &amp; Seniors
                            </p>
                            {msg.people.map((person) => (
                              <div
                                key={person.id}
                                className="p-3 bg-[#1A1208] border border-amber-500/25 flex items-center justify-between gap-3"
                              >
                                <div>
                                  <p className="text-xs font-medium text-[#FFFBEB]">
                                    {person.full_name}
                                  </p>
                                  <p className="text-[11px] text-[#D6C7B2]">
                                    {person.course} · {person.semester}
                                  </p>
                                  <p className="text-[10px] text-[#8C7A63] mt-0.5">
                                    {person.groups.join(' · ')}
                                  </p>
                                </div>
                                <ConnectLinks person={person} className="flex-col !items-end !gap-1.5" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  )}

                  {loading && (
                    <div className="chat friend" id="loadingGif">
                      <div className="user-photo text-accent">
                        <AgentAvatarSvg size={18} />
                      </div>
                      <p className="chat-message text-[#8C7A63] animate-pulse">
                        Thinking…
                      </p>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="chat-form">
                <div id="inputDiv">
                  <textarea
                    className="input"
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      voiceMode
                        ? 'Voice prompt ready — type or tap mic…'
                        : 'Message CampusBuddy…'
                    }
                    aria-label="Message CampusBuddy"
                  />
                </div>
                <div id="chat-form-buttons">
                  <button
                    type="button"
                    id="rec"
                    onClick={() => {
                      setVoiceMode((v) => !v);
                      if (!input) setInput('ECE internships and seniors');
                    }}
                    title="Voice prompt preset"
                    aria-label="Voice prompt preset"
                    className={`p-2 rounded transition-colors ${
                      voiceMode ? 'text-accent bg-amber-500/15' : 'text-[#8C7A63] hover:text-[#FFFBEB]'
                    }`}
                  >
                    <Icons.Mic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    id="switchInputType"
                    onClick={() => {
                      setVoiceMode(false);
                      onSendMessage('Upcoming hackathons');
                    }}
                    title="Quick prompt: Upcoming hackathons"
                    aria-label="Quick prompt"
                    className="p-2 text-[#8C7A63] hover:text-[#FFFBEB] transition-colors"
                  >
                    <Icons.Keyboard className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    aria-label="Send message"
                    className="p-2 text-accent disabled:opacity-40 hover:opacity-85 transition-opacity"
                  >
                    <Icons.Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-label={open ? 'Close CampusBuddy AI' : 'Open CampusBuddy AI'}
        className="group relative h-14 w-14 rounded-full bg-[#161008] border-2 border-accent text-accent shadow-[0_0_32px_rgba(245,158,11,0.45)] hover:scale-105 hover:bg-accent hover:text-[#0D0904] transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0904]"
      >
        <AgentAvatarSvg size={28} />
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-accent border-2 border-[#0D0904]"
        />
      </button>
    </div>
  );
}
