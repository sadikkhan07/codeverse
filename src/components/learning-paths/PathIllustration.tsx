import React from 'react';
import { Icon } from '../Icon';
import type { LearningPathDef } from '../../types/codeverse';

const TECH_LABELS: Record<string, string> = {
  c: 'C',
  'c-plus': 'C++',
  java: 'Java',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
  kotlin: 'Kotlin',
  swift: 'Swift',
  ruby: 'Ruby',
  sql: 'SQL',
  database: 'SQL',
  css: 'CSS',
  palette: 'CSS',
  html: 'HTML',
  react: 'React',
  router: 'React',
  git: 'Git',
  kubernetes: 'Kubernetes',
  linux: 'Linux',
  terminal: 'Terminal',
  server: 'Server',
  cpu: 'Systems',
  'bar-chart-3': 'Analytics',
  liquid: 'Security',
};

export function pathTechLabel(name: string): string {
  return TECH_LABELS[name] ?? name.charAt(0).toUpperCase() + name.slice(1);
}

interface PathIllustrationProps {
  path: LearningPathDef;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<PathIllustrationProps['size']>, string> = {
  sm: 'h-24',
  md: 'h-36',
  lg: 'h-44 md:h-52',
};

/**
 * Technology-themed illustration built from CodeVerse palette tokens and
 * existing TechLogo marks (no external assets, no new palette).
 */
export const PathIllustration: React.FC<PathIllustrationProps> = ({
  path,
  size = 'md',
  className = '',
}) => {
  const techs = path.technologies.slice(0, 5);
  const primaryTech = techs[0] ?? 'terminal';
  const secondary = techs.slice(1, 5);
  const compact = size === 'sm';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border hud-border bg-gradient-to-br from-ss-dark-roast via-ss-charcoal to-ss-dark-roast ${SIZE_CLASS[size]} ${className}`}
      aria-hidden="true"
    >
      {/* Ambient glow + grid lines (existing palette only) */}
      <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-highlight/10 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(253,230,138,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(253,230,138,0.35) 1px, transparent 1px)',
          backgroundSize: compact ? '18px 18px' : '24px 24px',
        }}
      />
      {/* Decorative code brackets */}
      <span className={`pointer-events-none absolute font-mono font-bold text-primary/25 select-none ${compact ? 'left-2 top-1 text-2xl' : 'left-3 top-2 text-4xl'}`}>&lt;/&gt;</span>
      <span className={`pointer-events-none absolute font-mono font-bold text-highlight/15 select-none ${compact ? 'right-2 bottom-0 text-2xl' : 'right-3 bottom-1 text-4xl'}`}>{'{ }'}</span>

      {/* Main technology tile */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={`relative flex items-center justify-center rounded-2xl border border-primary/30 bg-ss-dark-roast/75 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105 ${
            compact ? 'h-12 w-12' : size === 'lg' ? 'h-20 w-20' : 'h-16 w-16'
          }`}
        >
          <Icon name={primaryTech} className={compact ? 'h-6 w-6' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9'} />
        </div>
      </div>

      {/* Floating technology chips */}
      {secondary.map((tech, i) => {
        const positions = [
          'top-2 right-3',
          'bottom-2 left-3',
          'top-3 left-[38%]',
          'bottom-2 right-4',
        ];
        const tilt = ['-rotate-6', 'rotate-3', '-rotate-3', 'rotate-6'][i % 4];
        return (
          <div
            key={`${tech}-${i}`}
            className={`absolute hidden sm:flex items-center justify-center rounded-lg border hud-border bg-ss-charcoal/85 p-1.5 shadow-md transition-all duration-500 group-hover:translate-y-[-2px] ${positions[i]} ${tilt} ${
              compact ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <Icon name={tech} className={size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
          </div>
        );
      })}

      {/* Pulsing signal dot */}
      <span className="absolute top-2.5 left-3 flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
      </span>
    </div>
  );
};
