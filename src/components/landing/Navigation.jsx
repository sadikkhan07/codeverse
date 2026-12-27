import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { name: 'Learn', href: '/learn' },
  { name: 'Build', href: '/build' },
  { name: 'Compete', href: '/compete' },
  { name: 'Community', href: '/community' },
  { name: 'Rewards', href: '/rewards' },
];

export function Navigation({ onScrollTo }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="fixed top-3 left-0 right-0 z-50 bg-transparent px-4 sm:px-6">
      <div className="max-w-7xl mx-auto bg-transparent">
        <div className="rounded-full border border-amber-400/50 bg-transparent shadow-[0_0_25px_rgba(45,212,191,0.3),inset_0_0_15px_rgba(45,212,191,0.12)] px-4 sm:px-5 py-2 flex items-center justify-between gap-4">
          {/* Left: logo + links */}
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2 shrink-0 group"
              onClick={() => setMobileOpen(false)}
            >
              <div className="w-8 h-8 rounded-full bg-amber flex items-center justify-center text-dark font-bold text-sm shadow-[0_0_14px_rgba(45,212,191,0.6)] transition-shadow duration-300 group-hover:shadow-[0_0_22px_rgba(45,212,191,0.9)]">
                CV
              </div>
              <span className="font-semibold text-warm tracking-tight">CodeVerse</span>
            </Link>

            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300',
                    location.pathname === link.href
                      ? 'text-amber-300 bg-amber-400/15 shadow-[inset_0_0_12px_rgba(45,212,191,0.25)]'
                      : 'text-slate/80 hover:text-amber-300 hover:bg-amber-400/10 hover:shadow-[inset_0_0_12px_rgba(45,212,191,0.2)]'
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right: actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center h-9 px-5 rounded-full border border-white/50 bg-transparent text-warm text-sm font-medium transition-all duration-300 hover:border-white/90 hover:text-white hover:shadow-[0_0_16px_rgba(255,255,255,0.25)]"
            >
              Log in
            </Link>
            <button className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-amber text-dark text-sm font-semibold transition-all duration-300 shadow-[0_0_18px_rgba(45,212,191,0.55)] hover:bg-amber-300 hover:shadow-[0_0_28px_rgba(45,212,191,0.85)]">
              Get Started
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 text-warm hover:text-amber-300 hover:bg-amber-400/10 rounded-full transition-colors shrink-0"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden mt-2 rounded-3xl border border-amber-400/40 bg-[#061019]/90 shadow-[0_0_25px_rgba(45,212,191,0.25),inset_0_0_15px_rgba(45,212,191,0.1)] py-4 px-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className="block px-4 py-2.5 rounded-full text-slate/80 hover:text-amber-300 hover:bg-amber-400/10 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-amber-400/20 flex flex-col gap-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center h-10 px-4 rounded-full border border-white/50 bg-transparent text-warm text-sm font-medium transition-colors hover:text-amber-300 hover:border-amber-400"
              >
                Log in
              </Link>
              <button className="inline-flex items-center justify-center h-10 px-4 rounded-full bg-amber text-dark text-sm font-semibold shadow-[0_0_18px_rgba(45,212,191,0.55)]">
                Get Started
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
