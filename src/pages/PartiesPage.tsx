import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { OpenIDEWorkspace } from '../components/OpenIDEWorkspace';
import { useCodeVerse } from '../context/CodeVerseContext';

type DashboardTab = 'discover' | 'my-parties' | 'active' | 'invitations';

type PartyCard = {
  id: string;
  name: string;
  description: string;
  stack: string;
  membersCurrent: number;
  membersMax: number;
  onlineCount: number;
  voiceActive: boolean;
  isPublic: boolean;
  joined: boolean;
  requested: boolean;
  xpBonus: string;
};

const INITIAL_PARTIES: PartyCard[] = [
  {
    id: 'p1',
    name: 'WebAssembly Compilers',
    description: 'Multi-service builds with Rust + TypeScript',
    stack: 'TypeScript · Rust',
    membersCurrent: 4,
    membersMax: 8,
    onlineCount: 3,
    voiceActive: true,
    isPublic: true,
    joined: false,
    requested: false,
    xpBonus: '+25% Co-Op XP',
  },
  {
    id: 'p2',
    name: 'Kernel Hackers',
    description: 'Systems programming and lock-free data structures',
    stack: 'C · Rust',
    membersCurrent: 2,
    membersMax: 6,
    onlineCount: 1,
    voiceActive: false,
    isPublic: false,
    joined: false,
    requested: false,
    xpBonus: '+20% Co-Op XP',
  },
  {
    id: 'p3',
    name: 'Next.js Frontend',
    description: 'React app development and UI component library',
    stack: 'TypeScript · React',
    membersCurrent: 6,
    membersMax: 10,
    onlineCount: 4,
    voiceActive: true,
    isPublic: true,
    joined: true,
    requested: false,
    xpBonus: '+30% Co-Op XP',
  },
];

export const PartiesPage: React.FC = () => {
  const { parties: ctxParties, togglePartyJoin, createParty } = useCodeVerse();
  const parties = ctxParties as unknown as PartyCard[];
  const [tab, setTab] = useState<DashboardTab>('discover');
  const [modalOpen, setModalOpen] = useState(false);
  const [insideParty, setInsideParty] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [stack, setStack] = useState('TypeScript · Rust');
  const [description, setDescription] = useState('');

  const activeParty = parties.find((p) => p.id === insideParty) ?? INITIAL_PARTIES[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createParty(name, stack, description);
    setName('');
    setDescription('');
    setModalOpen(false);
  };

  const handleEnterParty = (id: string) => setInsideParty(id);
  const handleLeaveParty = () => setInsideParty(null);

  const tabs: { id: DashboardTab; label: string }[] = [
    { id: 'discover', label: 'Discover Parties' },
    { id: 'my-parties', label: 'My Parties' },
    { id: 'active', label: 'Active Parties' },
    { id: 'invitations', label: 'Invitations' },
  ];

  const visibleParties =
    tab === 'my-parties'
      ? parties.filter((p) => p.joined)
      : tab === 'active'
        ? parties.filter((p) => p.onlineCount > 0)
        : parties;

  return insideParty ? (
    // ============ INSIDE PARTY — COLLABORATIVE WORKSPACE ============
    <div className="flex flex-col h-screen bg-primary text-on-primary">
      {/* Top Toolbar */}
      <header className="h-14 bg-secondary border-b border-outline flex items-center justify-between px-4 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={handleLeaveParty} className="p-2 rounded-lg hover:bg-tertiary">
            <Icon name="arrow-left" className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-headline text-sm font-semibold">{activeParty?.name ?? 'Party'}</h1>
            <p className="text-[10px] text-muted-foreground">
              {activeParty?.membersCurrent}/{activeParty?.membersMax} members •
              {activeParty?.onlineCount} online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-tertiary border border-outline text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            Connected
          </div>
          <button className="p-2 rounded-lg hover:bg-tertiary" title="Voice"><Icon name="mic" className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg hover:bg-tertiary" title="Video"><Icon name="video" className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg hover:bg-tertiary" title="Screen share"><Icon name="monitor" className="w-4 h-4" /></button>
          <button className="p-2 rounded-lg hover:bg-tertiary" title="Settings"><Icon name="settings" className="w-4 h-4" /></button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex">
        {/* Left: Project explorer */}
        <aside className="w-64 bg-secondary border-r border-outline flex flex-col shrink-0 z-10">
          <div className="p-3 flex items-center gap-2 border-b border-outline">
            <Icon name="folder-tree" className="w-4 h-4" />
            <span className="text-sm font-medium">Project Explorer</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-tertiary text-left">
              <Icon name="file-plus" className="w-3 h-3" />
              Create file
            </button>
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-tertiary text-left">
              <Icon name="folder-plus" className="w-3 h-3" />
              Create folder
            </button>
            <div className="border-t border-outline mt-2 pt-2 space-y-0.5">
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-tertiary text-xs font-medium">
                <Icon name="file-code" className="w-3 h-3" />
                App.tsx
              </div>
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg text-xs text-muted-foreground hover:bg-tertiary text-left cursor-pointer">
                <Icon name="file-code" className="w-3 h-3" />
                utils.ts
              </div>
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg text-xs text-muted-foreground hover:bg-tertiary text-left cursor-pointer">
                <Icon name="file-text" className="w-3 h-3" />
                README.md
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Shared code editor */}
        <main className="flex-1 flex flex-col bg-tertiary">
          <div className="h-8 border-b border-outline bg-secondary px-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-error" />
            <span className="w-2 h-2 rounded-full bg-warning" />
            <span className="w-2 h-2 rounded-full bg-success" />
            <div className="flex-1" />
            <span className="text-[10px] text-muted-foreground">main.ts • Cursors: 3</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <OpenIDEWorkspace lang={{ key: 'typescript', name: 'TypeScript' }} onExit={() => {}} initialCode="// Collaborative editor\n// Multiple participants can edit simultaneously\nconsole.log('Hello from CodeVerse Parties');" />
          </div>
          {/* Bottom panel: terminal / problems / console */}
          <div className="h-48 border-t border-outline bg-secondary flex flex-col shrink-0">
            <div className="h-6 border-b border-outline bg-tertiary px-2 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">Shared Terminal</span>
              <div className="flex gap-1">
                <button className="p-1 rounded text-[10px] hover:bg-tertiary">+</button>
                <button className="p-1 rounded text-[10px] hover:bg-tertiary">✕</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 text-[10px] font-mono text-muted-foreground">
              {`$ npm install
$ npm run dev
> dev server listening on http://localhost:3000
`}
            </div>
          </div>
        </main>

        {/* Right: Participants + Party Chat */}
        <aside className="w-80 bg-secondary border-l border-outline flex flex-col shrink-0 z-10">
          <div className="p-3 border-b border-outline">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Participants</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-tertiary">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-sm">Kaelen (Owner)</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-sm">Alex</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/20" />
              <span className="text-sm text-muted-foreground">Sam</span>
            </div>
          </div>

          <div className="border-t border-outline p-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Party Chat</h2>
            <div className="h-32 overflow-y-auto p-1 space-y-1 text-[10px]">
              <div className="flex gap-1">
                <span className="text-accent-gold">System:</span>
                <span className="text-muted-foreground">Party created.</span>
              </div>
              <div className="flex gap-1">
                <span className="text-accent-gold">Kaelen:</span>
                <span className="text-muted-foreground">Ready to code?</span>
              </div>
            </div>
            <div className="mt-2 border-t border-outline pt-2 flex gap-1">
              <input
                type="text"
                placeholder="Message..."
                className="flex-1 px-2 py-1 rounded bg-tertiary border border-outline text-xs focus:outline-none"
              />
              <button className="px-2 py-1 rounded bg-primary text-on-primary text-xs">Send</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  ) : (
    // ============ PARTIES DASHBOARD ============
    <div className="flex flex-col gap-6 min-h-[600px]">
      {/* Dashboard nav */}
      <div className="flex gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-primary text-on-primary' : 'hover:bg-secondary text-text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Party cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleParties.map((party) => (
          <article
            key={party.id}
            onClick={() => handleEnterParty(party.id)}
            className={`hud-card rounded-2xl border p-5 flex flex-col justify-between cursor-pointer transition-all hover:shadow-[0_0_30px_rgba(251,191,36,0.15)] ${
              party.joined ? 'border-accent-gold' : ''
            }`}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className={party.voiceActive ? 'text-success' : 'text-muted-foreground'}>
                  {party.voiceActive ? '🔊 Voice active' : 'Voice idle'}
                </span>
                <span className="text-text-muted">
                  {party.onlineCount}/{party.membersMax} members
                </span>
              </div>
              <h2 className="font-headline text-xl font-semibold text-text-primary">{party.name}</h2>
              <p className="font-body text-sm text-text-secondary leading-relaxed">{party.description}</p>
              <span className="font-mono text-xs text-text-muted mt-1">
                {party.stack} · {party.xpBonus}
              </span>
              <div className="flex gap-1 mt-2">
                {['K', 'A', 'S'].map((initial) => (
                  <div key={initial} className="w-6 h-6 rounded-full bg-ss-slate flex items-center justify-center text-[10px] font-bold">
                    {initial}
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePartyJoin(party.id);
              }}
              className={`w-full py-2.5 rounded-lg font-label text-sm font-semibold transition-colors ${
                party.joined
                  ? 'bg-accent-gold text-on-primary hover:bg-accent-amber'
                  : party.requested
                    ? 'bg-ss-dark-roast border border-accent-gold/60 text-accent-gold hover:bg-ss-slate'
                    : 'bg-ss-slate text-text-primary hover:bg-accent-gold hover:text-on-primary'
              }`}
            >
              {party.joined
                ? 'Enter Lobby'
                : party.requested
                  ? 'Request Pending'
                  : 'Request Join'}
            </button>
          </article>
        ))}
      </section>

      {/* Create party modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/70 backdrop-blur-sm" />
          <form onSubmit={handleCreate} className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-text-primary">Create Party</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-text-muted hover:text-text-primary cursor-pointer">
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="text-text-secondary font-medium">Party name</span>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. WebAssembly Compilers" className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="text-text-secondary font-medium">Focus stack</span>
                <input type="text" value={stack} onChange={(e) => setStack(e.target.value)} className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold" />
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-text-secondary font-medium">Goal</span>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what your squad is building together." className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold resize-none" />
            </label>
            <div className="flex items-center gap-2 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded bg-ss-dark-roast border border-outline text-accent-gold" />
                Public party
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-accent-gold text-on-primary text-sm font-semibold cursor-pointer">Create Party</button>
            </div>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap self-start"
      >
        <Icon name="plus" className="w-4 h-4" strokeWidth={2} />
        <span>Create Party</span>
      </button>
    </div>
  );
};

export default PartiesPage;
