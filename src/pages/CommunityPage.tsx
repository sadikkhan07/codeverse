import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

type Tab = 'feed' | 'qa' | 'discussions' | 'showcase' | 'members' | 'following' | 'trending' | 'saved';

export const CommunityPage: React.FC = () => {
  const [tab, setTab] = useState<Tab>('feed');
  const { threads } = useCodeVerse();

  const navItems: { id: Tab; label: string; icon: string }[] = [
    { id: 'feed', label: 'Home Feed', icon: 'home' },
    { id: 'qa', label: 'Questions & Answers', icon: 'help-circle' },
    { id: 'discussions', label: 'Discussions', icon: 'message-circle' },
    { id: 'showcase', label: 'Project Showcase', icon: 'folder' },
    { id: 'members', label: 'Members', icon: 'users' },
    { id: 'following', label: 'Following', icon: 'heart' },
    { id: 'trending', label: 'Trending', icon: 'trending-up' },
    { id: 'saved', label: 'Saved Posts', icon: 'bookmark' },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left nav */}
        <aside className="lg:col-span-3 space-y-2">
          <h1 className="text-2xl font-semibold mb-4">Community</h1>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === item.id
                  ? 'bg-primary/20 text-primary'
                  : 'hover:bg-muted/50 text-muted-foreground'
              }`}
            >
              <Icon name={item.icon} className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </aside>

        {/* Center feed */}
        <main className="lg:col-span-6 space-y-4">
          <div className="bg-card border rounded-xl p-4">
            <textarea
              placeholder="Share a project, ask a question, or start a discussion..."
              className="w-full bg-transparent border-none resize-none focus:outline-none text-sm"
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">
                Post
              </button>
            </div>
          </div>

          {/* Sample feed items */}
          <div className="bg-card border rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted" />
              <div>
                <p className="text-sm font-medium">Kaelen Novak</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
            </div>
            <p className="text-sm">
              Just shipped a new collaborative editor feature in Parties! Check it out.
            </p>
          </div>

          <div className="bg-card border rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-muted" />
              <div>
                <p className="text-sm font-medium">Community Bot</p>
                <p className="text-xs text-muted-foreground">5 hours ago</p>
              </div>
            </div>
            <p className="text-sm">
              Welcome to the CodeVerse Community! Start by introducing yourself.
            </p>
          </div>
        </main>

        {/* Right discovery */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-card border rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-2">Trending Topics</h3>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>#web-development</li>
              <li>#rust</li>
              <li>#ai-ml</li>
            </ul>
          </div>
          <div className="bg-card border rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-2">Suggested Developers</h3>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>@kael_dev</li>
              <li>@rustacean</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CommunityPage;
