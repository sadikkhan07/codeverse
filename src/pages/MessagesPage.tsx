import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

export const MessagesPage: React.FC = () => {
  const { threads, sendThreadMessage, markThreadRead } = useCodeVerse();
  const [selectedId, setSelectedId] = useState(threads[0]?.id ?? '');
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    markThreadRead(id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    sendThreadMessage(activeThread.id, draft);
    setDraft('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
      {/* Thread List */}
      <section className="lg:col-span-4 hud-card rounded-2xl border p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between pb-3 border-b hud-border px-1">
          <h1 className="font-headline text-lg font-semibold text-text-primary">
            Direct & Party Threads
          </h1>
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {threads.length}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {threads.map((thread) => {
            const isSelected = thread.id === activeThread?.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => handleSelect(thread.id)}
                className={`w-full text-left p-3.5 rounded-xl bg-ss-dark-roast border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-accent-gold'
                    : 'hud-border hover:border-primary/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-sm font-semibold text-text-primary truncate">
                    {thread.title}
                  </span>
                  {thread.unread > 0 ? (
                    <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-accent-gold text-text-on-gold font-mono text-[11px] font-semibold tabular-nums">
                      {thread.unread}
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-text-muted shrink-0">
                      {lastMsg?.timestamp ?? ''}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-secondary truncate mt-1">
                  {lastMsg ? `${lastMsg.sender}: ${lastMsg.text}` : thread.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Thread */}
      <section className="lg:col-span-8 hud-card rounded-2xl border p-6 flex flex-col justify-between gap-5">
        {activeThread ? (
          <>
            <div className="border-b hud-border pb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-xl font-semibold text-text-primary">
                  {activeThread.title}
                </h2>
                <span className="font-mono text-xs text-text-muted">
                  {activeThread.type === 'party' && activeThread.onlineCount
                    ? `${activeThread.onlineCount} members online`
                    : activeThread.subtitle}
                </span>
              </div>
              {activeThread.unread > 0 && (
                <button
                  type="button"
                  onClick={() => markThreadRead(activeThread.id)}
                  className="font-mono text-xs text-accent-amber hover:underline cursor-pointer"
                >
                  Mark read
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3 flex-1 overflow-y-auto max-h-[420px] pr-1">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl bg-ss-dark-roast border p-4 ${
                    msg.isYou ? 'border-accent-gold/40' : 'hud-border'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        msg.isYou ? 'text-accent-cream' : 'text-accent-amber'
                      }`}
                    >
                      {msg.sender}
                      {msg.isYou ? ' (You)' : ''}
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">{msg.timestamp}</span>
                  </div>
                  <p className="text-sm text-text-primary mt-1.5 leading-relaxed">{msg.text}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="flex gap-2.5 pt-4 border-t hud-border"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Reply to ${activeThread.title}...`}
                aria-label="Reply message"
                className="flex-1 rounded-lg bg-ss-dark-roast border border-outline/80 px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Icon name="send" className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </>
        ) : null}
      </section>
    </div>
  );
};
