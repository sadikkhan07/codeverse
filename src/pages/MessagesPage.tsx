import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

type NavItem = 'all' | 'direct' | 'groups' | 'channels' | 'saved' | 'archived';

const CHANNELS = ['#general', '#programming', '#web-development', '#python', '#help-desk', '#showcase'];

const EMOJIS = ['😀','😂','❤️','👍','🎉','🔥','😍','🤔','😎','🙌','👏','💯','🚀','✨','💡','🎯'];

type Attachment = { id: string; file: File; previewUrl?: string };

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/*', 'application/pdf', 'text/*', 'application/json', 'application/zip'];

function isAllowedType(type: string) {
  return ALLOWED_TYPES.some((pattern) => {
    if (pattern.endsWith('/*')) return type.startsWith(pattern.replace('/*', '/'));
    return type === pattern;
  });
}

export const MessagesPage: React.FC = () => {
  const { threads, sendThreadMessage, markThreadRead } = useCodeVerse();
  const [activeNav, setActiveNav] = useState<NavItem>('all');
  const [selectedId, setSelectedId] = useState(threads[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'requesting' | 'active' | 'error'>('idle');
  const [callError, setCallError] = useState<string | null>(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter((t) => {
    if (activeNav === 'direct') return t.type === 'direct';
    if (activeNav === 'groups') return t.type === 'party';
    return true;
  });

  const handleSelect = (id: string) => {
    setSelectedId(id);
    markThreadRead(id);
    setMobileShowChat(true);
  };

  // Click-outside handlers for emoji picker and more menu
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) setShowEmoji(false);
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Cleanup media stream on unmount or call end
  const endCall = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCallType(null);
    setCallStatus('idle');
    setCallError(null);
    setMicEnabled(true);
    setCamEnabled(true);
  }, []);

  useEffect(() => () => endCall(), [endCall]);

  const startCall = async (type: 'audio' | 'video') => {
    setCallType(type);
    setCallStatus('requesting');
    setCallError(null);
    try {
      const constraints: MediaStreamConstraints = {
        audio: true,
        video: type === 'video' ? { facingMode: 'user' } : false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current && type === 'video') {
        videoRef.current.srcObject = stream;
      }
      setCallStatus('active');
    } catch (err: any) {
      setCallStatus('error');
      setCallError(err?.message || 'Permission denied or device unavailable.');
    }
  };

  const toggleMic = () => {
    if (!streamRef.current) return;
    const next = !micEnabled;
    streamRef.current.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicEnabled(next);
  };

  const toggleCam = () => {
    if (!streamRef.current) return;
    const next = !camEnabled;
    streamRef.current.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamEnabled(next);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newAttachments: Attachment[] = [];
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        setSendError(`"${file.name}" exceeds 10MB limit.`);
        continue;
      }
      if (!isAllowedType(file.type)) {
        setSendError(`"${file.name}" type not allowed.`);
        continue;
      }
      const att: Attachment = { id: `${file.name}-${Date.now()}`, file };
      if (file.type.startsWith('image/')) {
        att.previewUrl = URL.createObjectURL(file);
      }
      newAttachments.push(att);
    }
    setAttachments((prev) => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const removed = prev.find((a) => a.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!draft.trim() && attachments.length === 0) || !activeThread) return;
    setSending(true);
    setSendError(null);
    try {
      let text = draft.trim();
      if (attachments.length > 0) {
        const names = attachments.map((a) => `📎 ${a.file.name}`).join('\n');
        text = text ? `${text}\n${names}` : names;
      }
      sendThreadMessage(activeThread.id, text);
      attachments.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
      setAttachments([]);
      setDraft('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    } catch (err: any) {
      setSendError(err?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setDraft((d) => d + emoji);
    setShowEmoji(false);
    textareaRef.current?.focus();
  };

  const canSend = (draft.trim().length > 0 || attachments.length > 0) && !sending;

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full min-h-0 w-full">
      {showNewChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" onClick={() => setShowNewChat(false)} className="fixed inset-0 bg-transparent" />
          <div className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-text-primary">New Chat</h2>
              <button type="button" onClick={() => setShowNewChat(false)} className="text-text-muted hover:text-text-primary cursor-pointer">
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              placeholder="Search users..."
              value={newChatSearch}
              onChange={(e) => setNewChatSearch(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-ss-dark-roast border border-outline text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
            />
            <div className="flex-1 max-h-64 overflow-y-auto space-y-2">
              {['Kaelen Novak', 'Alex Chen', 'Sam Rivera', 'Priya Sharma'].filter((u) => u.toLowerCase().includes(newChatSearch.toLowerCase())).map((user) => (
                <button
                  key={user}
                  type="button"
                  onClick={() => setSelectedUsers((prev) => prev.includes(user) ? prev.filter((u) => u !== user) : [...prev, user])}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${
                    selectedUsers.includes(user) ? 'bg-primary/20' : 'hover:bg-muted/50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-ss-slate flex items-center justify-center text-xs font-medium">{user.charAt(0)}</div>
                  <div className="text-left">
                    <p className="text-sm text-text-primary">{user}</p>
                    <p className="text-xs text-text-muted">@{user.toLowerCase().replace(' ', '_')}</p>
                  </div>
                </button>
              ))}
            </div>
            {selectedUsers.length > 1 && (
              <input
                type="text"
                placeholder="Group name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-ss-dark-roast border border-outline text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewChat(false)} className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  setShowNewChat(false);
                  setSelectedUsers([]);
                  setGroupName('');
                  setNewChatSearch('');
                }}
                className="px-4 py-2 rounded-lg bg-accent-gold text-on-primary text-sm font-semibold cursor-pointer"
              >
                {selectedUsers.length > 1 ? 'Create Group' : 'Start Chat'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Column 1 — Message Navigation */}
      <aside className="hidden lg:flex w-[220px] shrink-0 flex-col gap-3 overflow-y-auto hud-card rounded-2xl border p-3">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-on-primary font-medium text-sm" onClick={() => setShowNewChat(true)}>
          <Icon name="plus" className="w-4 h-4" />
          New Chat
        </button>
        {(['all', 'direct', 'groups'] as NavItem[]).map((nav) => (
          <button
            key={nav}
            onClick={() => setActiveNav(nav)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeNav === nav ? 'bg-primary/20 text-primary' : 'hover:bg-muted/50 text-text-secondary'
            }`}
          >
            <Icon name={nav === 'all' ? 'inbox' : nav === 'direct' ? 'message-square' : 'users'} className="w-4 h-4" />
            {nav === 'all' ? 'All' : nav === 'direct' ? 'Direct Messages' : 'Groups'}
          </button>
        ))}
      </aside>

      {/* Column 2 — Conversation List */}
      <aside className={`${mobileShowChat ? 'hidden lg:flex' : 'flex'} lg:w-[260px] w-full shrink-0 flex-col gap-2 overflow-y-auto hud-card rounded-2xl border p-3`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-headline text-lg font-semibold text-text-primary">Messages</h2>
          <span className="w-2 h-2 rounded-full bg-success" title="Online" />
        </div>
        <input
          type="text"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-ss-dark-roast border border-outline text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
        />
        <div className="flex-1 overflow-y-auto space-y-1 mt-2">
          <p className="text-xs text-text-muted px-2 mb-1">Direct Messages</p>
          {filteredThreads.map((thread) => {
            const lastMsg = thread.messages[thread.messages.length - 1];
            const isSelected = thread.id === activeThread?.id;
            return (
              <button
                key={thread.id}
                onClick={() => handleSelect(thread.id)}
                className={`w-full text-left p-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                  isSelected ? 'bg-primary/20' : 'hover:bg-muted/50'
                }`}
              >
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-ss-slate flex items-center justify-center text-xs font-medium">
                    {thread.title.charAt(0)}
                  </div>
                  {thread.type === 'party' && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success rounded-full border-2 border-ss-dark-roast" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate text-text-primary">{thread.title}</span>
                    {thread.unread > 0 && (
                      <span className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-accent-gold text-on-primary text-[10px] font-bold flex items-center justify-center">
                        {thread.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted truncate">{lastMsg?.text ?? thread.subtitle}</p>
                </div>
                <span className="text-[10px] text-text-muted shrink-0">{lastMsg?.timestamp ?? ''}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Column 3 — Main Chat */}
      <main className={`${!mobileShowChat ? 'hidden lg:flex' : 'flex'} flex-1 min-w-0 flex-col hud-card rounded-2xl border`}>
        {activeThread ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-border-subtle shrink-0">
              <div className="flex items-center gap-3">
                {mobileShowChat && (
                  <button onClick={() => setMobileShowChat(false)} className="lg:hidden p-2 rounded-lg hover:bg-muted/50 text-text-secondary">
                    <Icon name="arrow-left" className="w-4 h-4" />
                  </button>
                )}
                <div className="w-9 h-9 rounded-full bg-ss-slate flex items-center justify-center text-sm font-medium">
                  {activeThread.title.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-text-primary text-sm">{activeThread.title}</p>
                  <p className="text-xs text-text-muted">
                    {activeThread.type === 'party' && activeThread.onlineCount ? `${activeThread.onlineCount} online` : 'Offline'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => startCall('audio')} className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary" title="Audio call"><Icon name="phone" className="w-4 h-4" /></button>
                <button onClick={() => startCall('video')} className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary" title="Video call"><Icon name="video" className="w-4 h-4" /></button>
                <div className="relative" ref={moreRef}>
                  <button onClick={() => setMoreOpen((v) => !v)} className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary" title="More"><Icon name="more-vertical" className="w-4 h-4" /></button>
                  {moreOpen && (
                    <div className="absolute right-0 top-10 z-20 w-52 bg-ss-dark-roast border border-border-subtle rounded-lg shadow-xl py-1 text-sm">
                      {['View Profile / Group Details', 'Search in Conversation', 'View Shared Media', 'View Shared Files', 'Mute Notifications'].map((item) => (
                        <button key={item} onClick={() => setMoreOpen(false)} className="w-full text-left px-3 py-2 hover:bg-muted/50 text-text-secondary">{item}</button>
                      ))}
                      <button onClick={() => { if (confirm('Clear this conversation?')) setMoreOpen(false); }} className="w-full text-left px-3 py-2 hover:bg-muted/50 text-error">Clear Conversation</button>
                      {activeThread.type === 'party' && (
                        <button onClick={() => { if (confirm('Leave this group?')) setMoreOpen(false); }} className="w-full text-left px-3 py-2 hover:bg-muted/50 text-error">Leave Group</button>
                      )}
                    </div>
                  )}
                </div>
                <button className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary lg:hidden" onClick={() => setShowInfoPanel((v) => !v)} title="Toggle info">
                  <Icon name="info" className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Call overlay */}
            {callType && (
              <div className="mx-3 mt-3 p-3 rounded-xl bg-ss-dark-roast border border-border-subtle shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text-primary">
                    {callType === 'video' ? 'Video' : 'Audio'} call — {activeThread.title}
                  </span>
                  <span className={`text-xs ${callStatus === 'active' ? 'text-success' : callStatus === 'error' ? 'text-error' : 'text-text-muted'}`}>
                    {callStatus === 'requesting' ? 'Requesting permissions…' : callStatus === 'active' ? 'Connected (local preview)' : callStatus === 'error' ? 'Failed' : 'Idle'}
                  </span>
                </div>
                {callStatus === 'error' && <p className="text-xs text-error mb-2">{callError}</p>}
                {callType === 'video' && callStatus === 'active' && (
                  <video ref={videoRef} autoPlay playsInline muted className="w-full max-h-48 rounded-lg bg-black object-cover mb-2" />
                )}
                <div className="flex items-center gap-2">
                  <button onClick={toggleMic} className={`p-2 rounded-lg ${micEnabled ? 'bg-ss-slate' : 'bg-error/20 text-error'} hover:opacity-80`} title={micEnabled ? 'Mute' : 'Unmute'}>
                    <Icon name={micEnabled ? 'mic' : 'mic-off'} className="w-4 h-4" />
                  </button>
                  {callType === 'video' && (
                    <button onClick={toggleCam} className={`p-2 rounded-lg ${camEnabled ? 'bg-ss-slate' : 'bg-error/20 text-error'} hover:opacity-80`} title={camEnabled ? 'Turn camera off' : 'Turn camera on'}>
                      <Icon name={camEnabled ? 'video' : 'video-off'} className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={endCall} className="ml-auto p-2 rounded-lg bg-error text-white hover:opacity-90" title="End call">
                    <Icon name="phone-off" className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] text-text-muted mt-2">
                  Note: True multi-peer calling requires a signaling server; this codebase has none. Permissions and local media controls are functional.
                </p>
              </div>
            )}

            {/* Messages — scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              <div className="text-center text-xs text-text-muted py-2">— Today —</div>
              {activeThread.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.isYou ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                    msg.isYou
                      ? 'bg-primary/20 border border-primary/30 text-text-primary'
                      : 'bg-ss-dark-roast border border-border-subtle text-text-primary'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold ${msg.isYou ? 'text-accent-cream' : 'text-accent-amber'}`}>
                        {msg.sender}{msg.isYou ? ' (You)' : ''}
                      </span>
                      <span className="text-[10px] text-text-muted">{msg.timestamp}</span>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {msg.text.includes('```') && (
                      <div className="mt-2 bg-ss-charcoal rounded-lg p-3 border border-border-subtle">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-text-muted font-mono">TypeScript</span>
                          <button className="text-xs text-accent-gold hover:underline">Copy</button>
                        </div>
                        <pre className="text-xs text-text-primary font-mono overflow-x-auto"><code>{msg.text.split('```')[1] || ''}</code></pre>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-1.5">
                      {msg.isYou && <span className="text-[10px] text-text-muted">✓✓ Read</span>}
                      <div className="flex gap-1">
                        {['👍', '❤️', '😂'].map((emoji) => (
                          <button key={emoji} className="text-xs hover:scale-110 transition-transform">{emoji}</button>
                        ))}
                      </div>
                      <button className="text-[10px] text-text-muted hover:text-accent-gold ml-auto">Reply</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Composer — fixed at bottom */}
            <form onSubmit={handleSend} className="p-3 border-t border-border-subtle shrink-0">
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {attachments.map((att) => (
                    <div key={att.id} className="relative bg-ss-dark-roast border border-border-subtle rounded-lg p-2 flex items-center gap-2 text-xs">
                      {att.previewUrl && <img src={att.previewUrl} alt={att.file.name} className="w-10 h-10 object-cover rounded" />}
                      <span className="max-w-[120px] truncate text-text-secondary">{att.file.name}</span>
                      <button type="button" onClick={() => removeAttachment(att.id)} className="text-text-muted hover:text-error">
                        <Icon name="x" className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {sendError && <p className="text-xs text-error mb-2">{sendError}</p>}
              <div className="flex items-end gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                  accept="image/*,application/pdf,text/*,application/json,application/zip"
                />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary" title="Attach file">
                  <Icon name="paperclip" className="w-4 h-4" />
                </button>
                <div className="relative" ref={emojiRef}>
                  <button type="button" className="p-2 rounded-lg hover:bg-muted/50 text-text-secondary" title="Emoji" onClick={() => setShowEmoji((v) => !v)}>
                    <Icon name="smile" className="w-4 h-4" />
                  </button>
                  {showEmoji && (
                    <div className="absolute bottom-10 left-0 bg-ss-dark-roast border border-border-subtle rounded-lg p-2 grid grid-cols-8 gap-1 z-10 shadow-xl">
                      {EMOJIS.map((e) => (
                        <button key={e} type="button" className="text-lg hover:scale-125 transition-transform" onClick={() => handleEmojiSelect(e)}>{e}</button>
                      ))}
                    </div>
                  )}
                </div>
                <textarea
                  ref={textareaRef}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  rows={1}
                  className="flex-1 resize-none rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold max-h-[120px]"
                />
                <button
                  type="submit"
                  disabled={!canSend}
                  className={`p-2 rounded-lg transition-colors ${
                    canSend ? 'bg-primary text-on-primary hover:bg-accent-amber' : 'bg-ss-slate text-text-muted cursor-not-allowed'
                  }`}
                  title="Send"
                >
                  {sending ? <Icon name="loader-2" className="w-4 h-4 animate-spin" /> : <Icon name="send" className="w-4 h-4" />}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-muted text-sm">Select a conversation</div>
        )}
      </main>

      {/* Column 4 — Conversation Details */}
      {showInfoPanel && (
        <aside className="hidden lg:flex w-[260px] shrink-0 flex-col gap-3 overflow-y-auto hud-card rounded-2xl border p-3">
          {activeThread && (
            <>
              <div className="bg-ss-dark-roast rounded-lg p-3 text-center shrink-0">
                <div className="w-16 h-16 rounded-full bg-ss-slate mx-auto mb-2 flex items-center justify-center text-xl font-medium">
                  {activeThread.title.charAt(0)}
                </div>
                <p className="font-medium text-text-primary">{activeThread.title}</p>
                <p className="text-xs text-text-muted">{activeThread.type === 'party' ? 'Group' : 'Direct Message'}</p>
              </div>
              <div className="bg-ss-dark-roast rounded-lg p-3 shrink-0">
                <p className="text-xs text-text-muted mb-1">About</p>
                <p className="text-sm text-text-secondary">{activeThread.subtitle || 'No description.'}</p>
              </div>
              <div className="bg-ss-dark-roast rounded-lg p-3 shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-text-muted">Shared Files</p>
                  <button className="text-xs text-accent-gold hover:underline">View All</button>
                </div>
                <ul className="text-xs text-text-secondary space-y-1">
                  <li className="flex items-center gap-2"><Icon name="file" className="w-3 h-3" /> design-spec.pdf</li>
                  <li className="flex items-center gap-2"><Icon name="file" className="w-3 h-3" /> snippet.ts</li>
                </ul>
              </div>
              {activeThread.type === 'party' && (
                <div className="bg-ss-dark-roast rounded-lg p-3 shrink-0">
                  <p className="text-xs text-text-muted mb-2">Members ({activeThread.onlineCount ?? 0})</p>
                  <ul className="text-xs text-text-secondary space-y-1">
                    <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-success" /> Kaelen</li>
                    <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-success" /> Alex</li>
                  </ul>
                </div>
              )}
              <button className="mt-auto w-full py-2 rounded-lg bg-error/20 text-error text-sm font-medium hover:bg-error/30 transition-colors shrink-0">
                {activeThread.type === 'party' ? 'Leave Chat' : 'Block'}
              </button>
            </>
          )}
        </aside>
      )}
    </div>
  );
};

export default MessagesPage;
