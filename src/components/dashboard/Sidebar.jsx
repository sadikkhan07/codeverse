import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Navigation,
  Globe,
  Code,
  Gamepad2,
  Trophy,
  Users,
  Mail,
  Mic,
  Star,
  Store,
  Award,
  User,
  Activity,
  Settings,
  CheckCircle,
  MoreHorizontal,
  ChevronRight,
  Code as CodeIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SIDEBAR_ITEMS = [
  {
    section: 'LEARN',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Main Courses', href: '/learn/courses', icon: BookOpen },
      { name: 'Learning Paths', href: '/learn/paths', icon: Navigation },
      { name: 'Learning Hub', href: '/learn/hub', icon: Globe },
      { name: 'External Courses', href: '/learn/external', icon: LinkExternal },
      { name: 'Practice Center', href: '/learn/practice', icon: Code },
    ],
  },
  {
    section: 'BUILD',
    items: [
      { name: 'Code Playground', href: '/build/playground', icon: Code },
      { name: 'Vibe Coding Studio', href: '/build/studio', icon: Sparkles },
      { name: 'My Projects', href: '/build/projects', icon: Folder },
    ],
  },
  {
    section: 'COMPETE',
    items: [
      { name: 'MCQ Arena', href: '/compete/mcq', icon: Gamepad2 },
      { name: 'Challenges', href: '/compete/challenges', icon: Trophy },
      { name: 'Hackathons', href: '/compete/hackathons', icon: Star },
      { name: 'Leaderboards', href: '/compete/leaderboards', icon: Award },
    ],
  },
  {
    section: 'COMMUNITY',
    items: [
      { name: 'Discover', href: '/community/discover', icon: Users },
      { name: 'Messages', href: '/community/messages', icon: Mail },
      { name: 'Parties', href: '/community/parties', icon: Gamepad2 },
      { name: 'Voice Rooms', href: '/community/voice', icon: Mic },
    ],
  },
  {
    section: 'REWARDS',
    items: [
      { name: 'Code Coins', href: '/rewards/coins', icon: Star },
      { name: 'Store', href: '/rewards/store', icon: Store },
      { name: 'Achievements', href: '/rewards/achievements', icon: Award },
    ],
  },
  {
    section: 'ACCOUNT',
    items: [
      { name: 'Profile', href: '/account/profile', icon: User },
      { name: 'Progress', href: '/account/progress', icon: Activity },
      { name: 'Settings', href: '/account/settings', icon: Settings },
    ],
  },
];

function LinkExternal() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4m-4 4l-4-4m0 0l-4 4m4-4v4" />
    </svg>
  );
}

function Sparkles() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function Folder() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H7a2 2 0 00-2-2H3z" />
    </svg>
  );
}

export function Sidebar({ collapsed = false }) {
  const [collapsedState, setCollapsedState] = useState(collapsed);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleCollapse = () => setCollapsedState((c) => !c);

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 border-r border-white/10 transition-all duration-300',
        collapsedState
          ? 'w-16 md:w-16'
          : 'w-64 md:w-64'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Brand */}
        <div className={cn('flex items-center gap-3 px-4 py-6 border-b border-white/10', collapsedState ? 'justify-center' : 'justify-between')}>
          <div className="w-8 h-8 rounded-lg bg-teal flex items-center justify-center text-dark font-bold text-sm shadow-lg shadow-teal/30">
            CV
          </div>
          {!collapsedState && (
            <span className="font-medium text-warm tracking-tight text-lg">CodeVerse</span>
          )}
          <button
            onClick={toggleCollapse}
            className="p-1 text-slate/50 hover:text-teal transition-colors rounded-lg hover:bg-white/5"
            aria-label="Toggle sidebar"
          >
            <ChevronRight size={20} className={cn(collapsedState ? 'rotate-180' : '')} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
          {SIDEBAR_ITEMS.map((section) => (
            <div key={section.section} className="mb-4">
              <h3 className="px-4 py-2 text-[10px] font-semibold text-slate/50 uppercase tracking-wider">
                {section.section}
              </h3>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => navigate(item.href)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200',
                        isActive
                          ? 'bg-teal/10 text-teal shadow-[0_0_15px_rgba(70,141,139,0.15)]'
                          : 'text-slate/60 hover:text-teal hover:bg-white/5'
                      )}
                    >
                      <item.icon className="w-5 h-5 shrink-0" />
                      {!collapsedState && <span>{item.name}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom - user profile */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate/40">
              <User size={18} />
            </div>
            <div className={cn('min-w-0', collapsedState ? 'hidden' : 'block')}>
              <p className="text-sm font-medium text-warm truncate">Developer</p>
              <p className="text-[10px] text-slate/50 truncate">codeverse.dev</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
