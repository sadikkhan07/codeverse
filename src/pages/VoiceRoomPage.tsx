import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

export const VoiceRoomPage: React.FC = () => {
  const {
    voiceParticipants,
    voiceThread,
    sendVoiceMessage,
    scratchpad,
    updateScratchpad,
    settings,
    pushToast,
  } = useCodeVerse();

  const [inRoom, setInRoom] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [messageInput, setMessageInput] = useState('');

  const handleToggleRoom = () => {
    setInRoom((prev) => {
      const next = !prev;
      pushToast(
        next ? 'Rejoined Systems & Kernels Lounge' : 'Left voice room',
        next ? 'Audio channel and scratchpad reconnected.' : 'Scratchpad edits remain saved locally.',
        'gold'
      );
      return next;
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendVoiceMessage(messageInput);
    setMessageInput('');
  };

  const lines = Math.max(scratchpad.split('\n').length, 14);

  return (
    <div className="flex flex-col gap-5">
      {/* Live Room Control Strip */}
      <section className="hud-glass rounded-2xl border px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-accent-amber">
              <span
                className={`w-2 h-2 rounded-full ${inRoom ? 'bg-accent-amber' : 'bg-text-muted'}`}
              />
              {inRoom ? 'LIVE AUDIO' : 'DISCONNECTED'}
            </span>
            <span aria-hidden="true" className="text-text-muted">·</span>
            <span className="text-text-muted tabular-nums">
              {voiceParticipants.length} participants active
            </span>
          </div>
          <h1 className="font-headline text-2xl font-semibold text-text-primary">
            Systems & Kernels Lounge
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {inRoom && (
            <button
              type="button"
              onClick={() => setMicOn((m) => !m)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label text-sm font-semibold transition-colors cursor-pointer ${
                micOn
                  ? 'bg-accent-gold text-text-on-gold hover:bg-accent-amber'
                  : 'bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary'
              }`}
            >
              <Icon name={micOn ? 'mic' : 'mic-off'} className="w-4 h-4" strokeWidth={2} />
              <span>{micOn ? 'Mic On' : 'Muted'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleRoom}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-label text-sm font-semibold transition-colors cursor-pointer ${
              inRoom
                ? 'bg-ss-charcoal text-error border-outline hover:bg-ss-slate'
                : 'bg-accent-gold text-text-on-gold border-accent-gold hover:bg-accent-amber'
            }`}
          >
            <Icon name={inRoom ? 'phone-off' : 'mic'} className="w-4 h-4" strokeWidth={2} />
            <span>{inRoom ? 'Leave Room' : 'Rejoin Room'}</span>
          </button>
        </div>
      </section>

      {/* Split Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Participants + Room Thread */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <article className="hud-card rounded-2xl border p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b hud-border pb-2.5">
              <h2 className="font-title text-sm font-semibold text-text-primary">
                Participants ({voiceParticipants.length})
              </h2>
              <span className="font-mono text-[11px] font-semibold text-accent-amber">
                {settings.autoSyncScratchpad ? 'SYNCED' : 'MANUAL'}
              </span>
            </div>
            <ul className="flex flex-col gap-2">
              {voiceParticipants.map((p) => {
                const isSpeaking = p.role === 'Speaking';
                const displayRole = p.isYou ? (!inRoom ? 'Away' : micOn ? 'Listening' : 'Muted') : p.role;
                return (
                  <li
                    key={p.id}
                    className={`p-3 rounded-xl bg-ss-dark-roast border flex items-center justify-between gap-2 ${
                      isSpeaking && inRoom ? 'border-accent-gold' : 'hud-border'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded font-mono text-[11px] flex items-center justify-center font-semibold shrink-0 ${
                          isSpeaking
                            ? 'bg-accent-gold text-text-on-gold'
                            : 'bg-ss-slate text-text-primary'
                        }`}
                      >
                        {p.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-[13px] font-semibold text-text-primary truncate">
                          {p.handle}
                        </p>
                        <p
                          className={`font-mono text-[11px] ${
                            isSpeaking ? 'text-accent-amber' : 'text-text-muted'
                          }`}
                        >
                          {displayRole}
                        </p>
                      </div>
                    </div>
                    <Icon
                      name={
                        isSpeaking
                          ? 'volume-2'
                          : displayRole === 'Muted' || displayRole === 'Away'
                            ? 'mic-off'
                            : 'mic'
                      }
                      className={`w-4 h-4 shrink-0 ${
                        isSpeaking ? 'text-accent-amber' : 'text-text-muted'
                      }`}
                    />
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="hud-card rounded-2xl border p-5 flex flex-col justify-between gap-3 flex-1 min-h-[240px]">
            <h2 className="font-title text-sm font-semibold text-text-primary border-b hud-border pb-2.5">
              Room Thread
            </h2>
            <div className="flex flex-col gap-3 text-[13px] flex-1 max-h-52 overflow-y-auto pr-1">
              {voiceThread.map((msg) => (
                <div key={msg.id} className="leading-relaxed">
                  <span
                    className={`font-mono text-xs font-semibold mr-1.5 ${
                      msg.isYou ? 'text-accent-cream' : 'text-accent-amber'
                    }`}
                  >
                    {msg.sender}:
                  </span>
                  <span className="text-text-secondary">{msg.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSend} className="pt-2.5 border-t hud-border flex items-center gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Message room..."
                aria-label="Message room"
                className="flex-1 rounded-lg bg-ss-dark-roast border border-outline/80 px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer shrink-0"
              >
                <Icon name="send" className="w-4 h-4" />
              </button>
            </form>
          </article>
        </div>

        {/* Synchronized Code Scratchpad */}
        <article className="lg:col-span-8 rounded-2xl bg-ss-dark-roast border hud-border flex flex-col overflow-hidden min-h-[420px]">
          <div className="px-4 py-3 border-b hud-border bg-ss-charcoal flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Icon name="code-2" className="w-4 h-4 text-accent-amber" />
              <span className="font-mono text-xs font-semibold text-text-primary">
                scratchpad.rs
              </span>
              <span className="font-mono text-[11px] text-accent-amber">
                @sora_kernel editing
              </span>
            </div>
            <span className="font-mono text-[11px] text-text-muted">
              {settings.autoSyncScratchpad ? 'Auto-sync saved' : 'Local draft'}
            </span>
          </div>

          <div className="flex flex-1 overflow-auto">
            <div
              aria-hidden="true"
              className="py-4 px-3 bg-ss-dark-roast border-r hud-border/50 text-right font-mono text-[13px] leading-6 text-text-muted select-none tabular-nums shrink-0"
            >
              {Array.from({ length: lines }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              aria-label="Collaborative scratchpad"
              value={scratchpad}
              onChange={(e) => updateScratchpad(e.target.value)}
              spellCheck={false}
              className={`flex-1 w-full min-h-[360px] p-4 bg-transparent text-accent-cream font-mono text-[13px] leading-6 resize-none focus:outline-none ${
                settings.fontLigatures ? 'font-ligatures-on' : 'font-ligatures-off'
              }`}
            />
          </div>
        </article>
      </section>
    </div>
  );
};
