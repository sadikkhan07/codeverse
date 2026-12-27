import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Code2, Layers, Users, Shield, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const PATHS = [
  {
    title: 'Full Stack Development',
    description:
      'Master modern web development from frontend to backend with React, Node.js, and databases.',
    icon: <Code2 size={24} />,
    color: '#468D8B',
    lessons: 124,
    hours: 80,
  },
  {
    title: 'Creative Coding',
    description:
      'Explore generative art, creative coding, and interactive 3D experiences with Three.js.',
    icon: <Zap size={24} />,
    color: '#FEAF76',
    lessons: 86,
    hours: 52,
  },
  {
    title: 'Competitive Programming',
    description:
      'Sharpen your problem-solving skills with algorithms, data structures, and coding challenges.',
    icon: <Play size={24} />,
    color: '#DA6D58',
    lessons: 64,
    hours: 40,
  },
];

export function FeaturedPaths() {
  return (
    <section className="py-24 bg-dark/50 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-amber/10 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-rust/10 blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="section-header">
          <h2 className="section-title">Featured Learning Paths</h2>
          <p className="section-subtitle">
            Curated journeys to take you from beginner to job-ready developer.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PATHS.map((path) => (
            <Link
              key={path.title}
              to="/learn"
              className={cn(
                'group relative card flex flex-col h-full',
                'hover:border-amber/50'
              )}
            >
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:bg-amber/10 transition-colors">
                {React.cloneElement(path.icon, { color: path.color })}
              </div>
              <h3 className="text-xl font-medium text-warm mb-3">{path.title}</h3>
              <p className="text-slate/60 text-sm leading-relaxed mb-6 flex-1">
                {path.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs text-slate/50 uppercase tracking-wider">
                  <span>{path.lessons} lessons</span>
                  <span>·</span>
                  <span>{path.hours} hrs</span>
                </div>
                <ArrowRightSmall />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArrowRightSmall() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4 text-slate/40 group-hover:text-amber transition-colors"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5l7 7-7 7"
      />
    </svg>
  );
}

export default FeaturedPaths;
