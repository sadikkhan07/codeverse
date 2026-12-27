import React from 'react';
import { Zap, Code2, Layers, Users, Shield, Globe, Brain, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

const FEATURES = [
  {
    icon: <Code2 size={28} color="#468D8B" />,
    title: 'Immersive 3D Learning',
    description:
      'Learn in a fully interactive 3D environment that responds to your actions and progress.',
  },
  {
    icon: <Zap size={28} color="#FEAF76" />,
    title: 'Code Playground',
    description:
      'Write, test, and deploy code directly in the browser with instant feedback and live preview.',
  },
  {
    icon: <Layers size={28} color="#7483A8" />,
    title: 'Learning Paths',
    description:
      'Follow structured curricula designed by industry experts to master specific skills.',
  },
  {
    icon: <Users size={28} color="#DA6D58" />,
    title: 'Community Hub',
    description:
      'Connect with other developers, join voice rooms, and collaborate on real projects.',
  },
  {
    icon: <Shield size={28} color="#468D8B" />,
    title: 'Progress Tracking',
    description:
      'Track your learning journey with detailed analytics, achievements, and Code Coins.',
  },
  {
    icon: <Rocket size={28} color="#FEAF76" />,
    title: 'Hackathons',
    description:
      'Compete in regular hackathons and challenges to test your skills against peers worldwide.',
  },
];

export function PlatformFeatures() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute top-0 left-1/3 w-72 h-72 rounded-full bg-amber/10 blur-[100px]" />
      <div className="absolute bottom-0 right-1/3 w-72 h-72 rounded-full bg-rust/10 blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="section-header">
          <h2 className="section-title">Everything you need to grow</h2>
          <p className="section-subtitle">
            A complete developer platform with tools, community, and challenges — all in one universe.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="card group"
            >
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-5 group-hover:bg-amber/10 transition-colors">
                {React.cloneElement(feature.icon, { size: 24 })}
              </div>
              <h3 className="text-lg font-medium text-warm mb-3">{feature.title}</h3>
              <p className="text-slate/60 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PlatformFeatures;
