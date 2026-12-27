import React from 'react';
import { Mail, Users, Mic, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const COMMUNITY_FEATURES = [
  {
    icon: <Users size={28} color="#468D8B" />,
    title: 'Discover',
    description: 'Find and join developer communities based on your interests and tech stack.',
  },
  {
    icon: <Mail size={28} color="#FEAF76" />,
    title: 'Messages',
    description: 'Direct messaging with mentors, peers, and team members.',
  },
  {
    icon: <Mic size={28} color="#7483A8" />,
    title: 'Voice Rooms',
    description: 'Live voice rooms for pair programming, study groups, and tech talks.',
  },
  {
    icon: <Gamepad2 size={28} color="#DA6D58" />,
    title: 'Parties',
    description: 'Form study parties and compete together in challenges and hackathons.',
  },
];

export function CommunitySection() {
  return (
    <section className="py-24 bg-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-amber/10 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-rust/10 blur-[100px]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="section-header">
          <h2 className="section-title">Join the community</h2>
          <p className="section-subtitle">
            Learn together, build together, grow together. Connect with developers around the world.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            {COMMUNITY_FEATURES.map((feature) => (
              <div key={feature.title} className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex-shrink-0 flex items-center justify-center">
                  {React.cloneElement(feature.icon, { size: 20 })}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-warm">{feature.title}</h3>
                  <p className="text-slate/60 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-amber/20 blur-[80px] -mt-10 -mr-10" />
            <div className="relative z-10">
              <h3 className="text-xl font-medium text-warm mb-6">Start your journey</h3>
              <p className="text-slate/60 text-sm leading-relaxed mb-8">
                Create your profile, join voice rooms, and start collaborating with other developers today.
              </p>
              <button className="btn-primary w-full">Join Community</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CommunitySection;
