import React from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, Link as LinkIcon, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

const FOOTER_LINKS = [
  {
    title: 'Platform',
    links: ['Dashboard', 'Learning Paths', 'Code Playground', 'MCQ Arena'],
  },
  {
    title: 'Community',
    links: ['Discover', 'Voice Rooms', 'Parties', 'Messages'],
  },
  {
    title: 'Resources',
    links: ['Documentation', 'Blog', 'Changelog', 'Status'],
  },
  {
    title: 'Company',
    links: ['About', 'Careers', 'Contact', 'Privacy'],
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-7 h-7 rounded bg-amber flex items-center justify-center text-dark font-bold text-sm shadow-lg shadow-amber/30">
                CV
              </div>
              <span className="font-medium text-warm tracking-tight">CodeVerse</span>
            </div>
            <p className="text-slate/50 text-sm leading-relaxed max-w-xs">
              The immersive developer learning platform. Learn. Build. Compete. Create.
            </p>
            <div className="flex gap-4 mt-6">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-slate/40 hover:text-amber hover:bg-white/10 transition-colors"
                aria-label="GitHub"
              >
                <GitBranch size={20} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-slate/40 hover:text-amber hover:bg-white/10 transition-colors"
                aria-label="LinkedIn"
              >
                <LinkIcon size={20} />
              </a>
              <a
                href="mailto:hello@codeverse.dev"
                className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-slate/40 hover:text-amber hover:bg-white/10 transition-colors"
                aria-label="Email"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h4 className="text-sm font-semibold text-warm uppercase tracking-wider mb-3">
                {group.title}
              </h4>
              {group.links.map((link) => (
                <Link
                  key={link}
                  to={link.toLowerCase().replace(/\s+/g, '-')}
                  className="text-sm text-slate/50 hover:text-amber transition-colors"
                >
                  {link}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate/50">
            © {currentYear} CodeVerse. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-slate/50">
            <Link to="/terms" className="hover:text-amber transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-amber transition-colors">Privacy</Link>
            <Link to="/cookies" className="hover:text-amber transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
