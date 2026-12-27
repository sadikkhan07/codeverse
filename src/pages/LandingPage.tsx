import React from 'react';
import { useCodeVerse } from '../context/CodeVerseContext';
import CollisionExperience from '../components/collision/CollisionExperience';

export const LandingPage: React.FC = () => {
  const { navigate } = useCodeVerse();

  return (
    <div className="min-h-screen bg-[#0B0F19]">
      {/* Navbar - centered, mac-style pill */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-8 px-8 py-3 rounded-full bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#F59E0B] flex items-center justify-center text-[#1f1a17] font-bold text-xs">
            CV
          </div>
          <span className="font-semibold text-[#F8FAFC] tracking-tight">CodeVerse</span>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-sm text-[#94A3B8]">
          <button onClick={() => navigate('main-courses')} className="hover:text-[#F8FAFC] transition-colors">Courses</button>
          <button onClick={() => navigate('challenges')} className="hover:text-[#F8FAFC] transition-colors">Challenges</button>
          <button onClick={() => navigate('ai-mentor')} className="hover:text-[#F8FAFC] transition-colors">AI Mentor</button>
        </div>
        <button
          onClick={() => navigate('dashboard')}
          className="px-5 py-2 bg-[#F59E0B] text-[#1f1a17] font-medium rounded-full hover:bg-[#F59E0B]/90 transition-all duration-300 text-sm"
        >
          Get Started
        </button>
      </nav>

      <CollisionExperience
        hero={
          (<div className="relative z-20 flex flex-col items-center justify-center min-h-screen text-center px-6 pt-20">
            <h1 className="text-5xl md:text-7xl font-bold text-[#F8FAFC] mb-4 tracking-tight">
              CODE<span className="text-[#F59E0B]">VERSE</span>
            </h1>
            <h2 className="text-xl md:text-2xl text-[#94A3B8] mb-6">
              Where Two Worlds Collide.
            </h2>
            <p className="text-[#94A3B8] text-sm md:text-base mb-10 max-w-md mx-auto leading-relaxed">
              Technology meets human creativity. Discover a universe where learning becomes building,
              and ideas become reality.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('dashboard')}
                className="px-8 py-4 bg-[#F59E0B] text-[#1f1a17] font-medium rounded-xl hover:bg-[#F59E0B]/90 hover:shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all duration-300"
              >
                Start Learning
              </button>
              <button
                onClick={() => navigate('main-courses')}
                className="px-8 py-4 border border-white/10 text-[#F8FAFC] font-medium rounded-xl hover:bg-white/5 hover:text-[#F59E0B] transition-all duration-300"
              >
                Explore Courses
              </button>
            </div>
          </div>) as any
        }
      />

      {/* Features section */}
      <section className="relative z-20 py-20 px-6 bg-[#0B0F19]">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-[#F8FAFC] text-center mb-12">
            What CodeVerse Offers
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Interactive Courses', desc: 'Learn frontend, backend, systems, and more with hands-on lessons.' },
              { title: 'Code Playground', desc: 'Write and run code instantly in your browser. No setup needed.' },
              { title: 'MCQ Arena', desc: 'Test your knowledge with timed challenges and climb the leaderboard.' },
              { title: 'AI Mentor', desc: 'Get instant help from an AI mentor for debugging and architecture.' },
              { title: 'Projects & Challenges', desc: 'Build real projects and join weekly coding challenges.' },
              { title: 'Community', desc: 'Join voice rooms, coding parties, and connect with developers worldwide.' },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-xl bg-[#131826] border border-white/10 hover:border-[#F59E0B]/50 transition-colors">
                <h4 className="text-lg font-semibold text-[#F8FAFC] mb-2">{f.title}</h4>
                <p className="text-[#94A3B8] text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;