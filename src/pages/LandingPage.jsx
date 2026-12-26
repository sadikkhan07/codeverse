import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import CollisionExperience from '@/components/collision/CollisionExperience';
import { Navigation } from '@/components/landing/Navigation';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Reusable section wrapper
// ---------------------------------------------------------------------------
const EASE_OUT = [0.22, 1, 0.36, 1];

const Section = ({ children, className = '', id }) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 36 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.75, ease: EASE_OUT }}
    className={cn(
      'relative z-10 min-h-[100vh] flex flex-col justify-center px-6 md:px-12 text-warm selection:bg-teal selection:text-dark',
      className
    )}
  >
    <div className="max-w-7xl mx-auto">
      {children}
    </div>
  </motion.section>
);

// ---------------------------------------------------------------------------
// Scroll indicator
// ---------------------------------------------------------------------------
const ScrollIndicator = () => (
  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-60 animate-bounce">
    <svg className="w-5 h-5 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
    <span className="text-xs text-slate/40 tracking-widest uppercase">Scroll</span>
  </div>
);

// ---------------------------------------------------------------------------
// UI Particle Background — subtle floating particles in the lower viewport
// ---------------------------------------------------------------------------

function UiParticleBackground() {
  const ref = useRef();
  const particleCount = 30;
  const colors = ['#468D8B', '#FEAF76', '#00d4ff', '#ffffff'];

  useEffect(() => {
    // Check if keyframes already exist (only define once)
    const existing = document.getElementById('ui-particle-keyframes');
    if (!existing) {
      const style = document.createElement('style');
      style.id = 'ui-particle-keyframes';
      style.textContent = `
        .ui-particle {{
          position: fixed;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          pointer-events: none;
          font-size: 0;
          animation: floatParticle 20s linear infinite;
          z-index: -1;
        }}
        @keyframes floatParticle {{
          0%   { transform: translateY(0) translateX(0); opacity: 0.5; }
          100% { transform: translateY(60px) translateX(20px); opacity: 0.2; }}
      `;
      document.head.appendChild(style);
    }

    // Create SVG particles
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fixed bottom-0 left-0 w-full h-64 pointer-events-none');
    svg.setAttribute('style', 'z-index: -1');
    svg.setAttribute('viewBox', '0 0 100 100');
    ref.current = svg;

    for (let i = 0; i < particleCount; i++) {
      const size = 1 + Math.random() * 2;
      const opacity = 0.5 + Math.random() * 0.3;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const x = Math.random() * 90 + 5;
      const y = Math.random() * 40 + 10;

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', size);
      circle.setAttribute('fill', color);
      circle.setAttribute('opacity', opacity);
      circle.setAttribute('class', 'ui-particle');
      svg.appendChild(circle);
    }

    document.body.appendChild(svg);

    return () => {
      if (svg && svg.parentNode) {
        svg.parentNode.removeChild(svg);
      }
    };
  }, [particleCount, colors]);

  return null;
}

// ---------------------------------------------------------------------------
// Landing Page
// ---------------------------------------------------------------------------
export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[#0a0a12] text-warm selection:bg-teal selection:text-dark"
        style={{ overflowX: 'clip' }}
      >
        {/* Site navigation */}
        <div ref={navRef} className="fixed top-0 left-0 right-0 z-50">
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <Navigation />
          </motion.div>
        </div>

      {/* Fixed cinematic background; all page content is visible from the top
          and scrolls over the background down to the footer */}
      <CollisionExperience
        navRef={navRef}
        hero={
          /* ================= HERO ================= */
          <Section id="hero" className="min-h-screen flex flex-col items-center justify-center pt-20 pb-32 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.55, ease: EASE_OUT }}
            className="absolute inset-0 pointer-events-none"
          >
            <ScrollIndicator />
          </motion.div>
          <div className="relative z-10 max-w-2xl px-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm text-teal text-xs font-medium tracking-wider uppercase mb-6"
            >
              Scene 1 of 4 · Approach
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: 0.12, ease: EASE_OUT }}
              className="text-6xl md:text-8xl tracking-tight leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-warm via-teal to-slate/40"
              style={{
                fontFamily: 'Algerian, "Algerian Regular", Copperplate, "Palatino Linotype", serif',
                fontWeight: 400,
                letterSpacing: '0.04em',
              }}
            >
              CODEVERSE
            </motion.h1>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE_OUT }}
              className="text-xl md:text-2xl font-light text-slate/300 mb-8 max-w-lg mx-auto leading-relaxed"
            >
              Where Two Worlds Collide.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.36, ease: EASE_OUT }}
              className="text-slate/400 text-sm md:text-base mb-10 max-w-md mx-auto leading-relaxed"
            >
              Technology meets human creativity. Discover a universe where learning becomes building,
              and ideas become reality.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.48, ease: EASE_OUT }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                to="/dashboard"
                className="px-8 py-4 bg-teal text-dark font-medium rounded-xl hover:bg-teal/90 hover:shadow-[0_0_30px_rgba(70,141,139,0.4)] transition-all duration-300"
              >
                Start Learning
              </Link>
              <Link
                to="#courses"
                className="px-8 py-4 border border-white/10 text-warm font-medium rounded-xl hover:bg-white/5 hover:text-teal transition-all duration-300"
              >
                Explore Courses
              </Link>
            </motion.div>
          </div>
          </Section>
        }
      >
        {/* UI Particle Background — subtle floating particles in background */}
        <UiParticleBackground className="pointer-events-none" />

        {/* Scrollable content sections over the fixed cinematic background */}
        <div className="relative z-20">
        {/* ================= 1. PHILOSOPHY ================= */}
        <Section id="philosophy" className="pt-32 pb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="glass-panel p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-light tracking-tight mb-4">The Philosophy Behind CodeVerse</h3>
              <p className="text-slate/400 text-sm leading-relaxed mb-6">
                We believe technology and knowledge are not opposing forces — they are two worlds
                waiting to collide. CodeVerse is the energy released from that impact: a universe
                where code is the common language of creators.
              </p>
              <div className="flex gap-3">
                <span className="px-3 py-1 rounded bg-teal/10 text-teal text-xs border border-teal/20">Creativity</span>
                <span className="px-3 py-1 rounded bg-amber/10 text-amber text-xs border border-amber/20">Technology</span>
                <span className="px-3 py-1 rounded bg-rust/10 text-rust text-xs border border-rust/20">Knowledge</span>
              </div>
            </div>
            <div className="h-64 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-gradient-to-br from-teal/10 to-slate/10 border border-white/5 p-4">
                <div className="h-full flex flex-col justify-between gap-4">
                  <div className="flex items-center gap-2 text-teal text-sm font-medium">
                    <span>·</span> <span>Build in public</span>
                  </div>
                  <div className="flex items-center gap-2 text-teal text-sm font-medium">
                    <span>·</span> <span>Learn by colliding ideas</span>
                  </div>
                  <div className="flex items-center gap-2 text-teal text-sm font-medium">
                    <span>·</span> <span>Compete to grow</span>
                  </div>
                  <div className="flex items-center gap-2 text-teal text-sm font-medium">
                    <span>·</span> <span>Create without limits</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* ================= 2. LEARNING JOURNEY ================= */}
        <Section id="journey" className="pt-20 pb-20 border-t border-white/5">
          <div className="text-center mb-16">
            <span className="text-xs text-teal tracking-widest uppercase font-medium">The Journey</span>
            <h3 className="text-3xl font-light tracking-tight mt-2">A Complete Developer Learning Path</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Discover', desc: 'Explore learning paths across frontend, backend, and systems.' },
              { step: '02', title: 'Build', desc: 'Write code in the interactive playground with instant feedback.' },
              { step: '03', title: 'Compete', desc: 'Join MCQ arenas and weekly challenges against global peers.' },
              { step: '04', title: 'Create', desc: 'Ship projects, earn Code Coins, and unlock achievements.' },
            ].map((s) => (
              <div key={s.step} className="glass-panel p-6 rounded-2xl border border-white/5">
                <div className="w-10 h-10 rounded bg-amber flex items-center justify-center text-dark font-bold mb-4">
                  {s.step}
                </div>
                <h4 className="font-medium mb-2">{s.title}</h4>
                <p className="text-slate/400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ================= 3. COURSES ================= */}
        <Section id="courses" className="pt-20 pb-20">
          <div className="text-center mb-16">
            <span className="text-xs text-slate tracking-widest uppercase font-medium">Main Courses</span>
            <h3 className="text-3xl font-light tracking-tight mt-2">Learn. Build. Compete.</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Frontend Foundations', tech: 'HTML · CSS · JS', color: 'teal' },
              { title: 'React & Modern Web', tech: 'TypeScript · React', color: 'slate' },
              { title: 'Backend Systems', tech: 'Node · Databases', color: 'amber' },
              { title: 'Algorithms & DS', tech: 'Python · C++', color: 'rust' },
              { title: 'DevOps & Cloud', tech: 'Docker · CI/CD', color: 'teal' },
              { title: 'AI for Developers', tech: 'LLMs · Tools', color: 'amber' },
            ].map((c, i) => (
              <div
                key={c.title}
                className={cn(
                  'group glass-panel p-6 rounded-2xl border border-white/5 hover:border-teal/30 transition-all duration-300',
                  c.color === 'teal' && 'border-teal/10',
                  c.color === 'slate' && 'border-slate/10',
                  c.color === 'amber' && 'border-amber/10',
                  c.color === 'rust' && 'border-rust/10'
                )}
              >
                <h4 className="font-medium mb-1">{c.title}</h4>
                <p className="text-xs text-slate/400 mb-4">{c.tech}</p>
                <div className="h-px bg-white/5"></div>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-xs font-medium text-teal">Beginner → Advanced</span>
                  <Link to="#playground" className="ml-auto text-xs text-slate/400 hover:text-teal">Start ·</Link>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ================= 4. CODE PLAYGROUND ================= */}
        <Section id="playground" className="pt-20 pb-20 border-t border-white/5">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="glass-panel p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-light tracking-tight mb-4">Interactive Code Playground</h3>
              <p className="text-slate/400 text-sm leading-relaxed mb-6">
                Write, run, and share code instantly. No setup required. See your ideas come to life
                in a live preview powered by the collision engine.
              </p>
              <div className="space-y-3">
                {['JavaScript', 'TypeScript', 'Python', 'React'].map((lang) => (
                  <div key={lang} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="w-2 h-2 rounded-full bg-teal"></span>
                    <span className="text-sm">{lang}</span>
                    <span className="ml-auto text-xs text-slate/50">Run</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-64 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-dark border border-white/10 p-2 flex items-center justify-center text-slate/500 text-xs">
                <span className="animate-pulse">▶</span> Playground preview
              </div>
            </div>
          </div>
        </Section>

        {/* ================= 5. VIBE CODING STUDIO ================= */}
        <Section id="studio" className="pt-20 pb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <h3 className="text-2xl font-light tracking-tight mb-4">Vibe Coding Studio &amp; AI Mentor</h3>
              <p className="text-slate/400 text-sm leading-relaxed mb-6">
                Describe what you want to build. The AI mentor generates the scaffold, explains the
                architecture, and helps you iterate — turning intent into working code.
              </p>
              <ul className="space-y-3 text-sm text-slate/400">
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber rounded-full"></span>Natural-language prompts</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber rounded-full"></span>Instant code generation</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber rounded-full"></span>Architecture explanations</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber rounded-full"></span>Live debug assistance</li>
              </ul>
            </div>
            <div className="order-1 md:order-2 h-64 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-gradient-to-br from-amber/10 to-rust/10 border border-amber/20 p-4 flex flex-col items-center gap-3">
                <div className="text-2xl">🤖</div>
                <span className="text-xs text-amber font-medium tracking-tight uppercase">AI Mentor</span>
                <span className="text-[10px] text-slate/500 uppercase tracking-wider">Vibe Coding Studio</span>
              </div>
            </div>
          </div>
        </Section>

        {/* ================= 6. MCQ ARENA ================= */}
        <Section id="arena" className="pt-20 pb-20 border-t border-white/5">
          <div className="text-center mb-16">
            <span className="text-xs text-rust tracking-widest uppercase font-medium">Compete</span>
            <h3 className="text-3xl font-light tracking-tight mt-2">MCQ Arena &amp; Weekly Challenges</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Weekly MCQ Arena', desc: 'Test your knowledge against timed multiple-choice challenges.' },
              { title: 'Coding Sprints', desc: 'Solve algorithmic problems under pressure. Climb the leaderboard.' },
              { title: 'Global Rankings', desc: 'See where you stand among developers worldwide.' },
            ].map((c) => (
              <div key={c.title} className="glass-panel p-6 rounded-2xl border border-white/5">
                <h4 className="font-medium mb-2">{c.title}</h4>
                <p className="text-slate/400 text-sm">{c.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ================= 7. COMMUNITY ================= */}
        <Section id="community" className="pt-20 pb-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="h-64 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-teal/5 border border-teal/10 p-4 flex flex-col items-center gap-3">
                <div className="text-3xl">🌐</div>
                <span className="text-xs text-teal font-medium tracking-tight uppercase">Global Community</span>
                <span className="text-[10px] text-slate/500 uppercase tracking-wider">Voice Rooms · Parties · Messages</span>
              </div>
            </div>
            <div className="glass-panel p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-light tracking-tight mb-4">Global Developer Community</h3>
              <p className="text-slate/400 text-sm leading-relaxed mb-6">
                Join voice rooms, coding parties, and real-time message threads with developers
                from every continent. Share knowledge, find collaborators, and grow together.
              </p>
              <div className="flex gap-3">
                <span className="px-3 py-1 rounded bg-teal/10 text-teal text-xs border border-teal/20">Discover</span>
                <span className="px-3 py-1 rounded bg-amber/10 text-amber text-xs border border-amber/20">Parties</span>
                <span className="px-3 py-1 rounded bg-rust/10 text-rust text-xs border border-rust/20">Voice</span>
              </div>
            </div>
          </div>
        </Section>

        {/* ================= 8. CODE COINS ================= */}
        <Section id="coins" className="pt-20 pb-20 border-t border-white/5">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 text-center">
              <div className="text-3xl font-bold text-amber mb-1">2,450</div>
              <div className="text-xs text-slate/400">Code Coins</div>
            </div>
            <div className="glass-panel p-6 rounded-2xl border border-white/5 text-center">
              <div className="text-3xl font-bold text-teal mb-1">Level 12</div>
              <div className="text-xs text-slate/400">Developer Rank</div>
            </div>
            <div className="glass-panel p-6 rounded-2xl border border-white/5 text-center">
              <div className="text-3xl font-bold text-rust mb-1">24</div>
              <div className="text-xs text-slate/400">Achievements</div>
            </div>
          </div>
        </Section>

        {/* ================= 9. TESTIMONIALS ================= */}
        <Section id="testimonials" className="pt-20 pb-20">
          <div className="text-center mb-16">
            <span className="text-xs text-slate tracking-widest uppercase font-medium">Community Voices</span>
            <h3 className="text-3xl font-light tracking-tight mt-2">What Developers Say</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Aria Chen', role: 'Frontend Engineer', text: 'CodeVerse changed how I approach learning. The collision metaphor makes complex topics click.', avatar: 'AC' },
              { name: 'Marcus Reed', role: 'Full-Stack Dev', text: 'The AI mentor in Vibe Studio saved me hours. I went from idea to prototype in an afternoon.', avatar: 'MR' },
              { name: 'Zara Kim', role: 'Student', text: 'Weekly challenges keep me sharp. The community is supportive and the leaderboard is addictive.', avatar: 'ZK' },
            ].map((t) => (
              <div key={t.name} className="glass-panel p-6 rounded-2xl border border-white/5">
                <div className="w-8 h-8 rounded bg-teal flex items-center justify-center text-dark font-bold text-xs mb-4">
                  {t.avatar}
                </div>
                <p className="text-slate/400 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="font-medium text-warm">{t.name}</div>
                  <div className="text-[10px] text-slate/500 uppercase">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* ================= 10. FINAL CTA ================= */}
        <Section id="cta" className="pt-24 pb-32 text-center">
          <div className="glass-panel px-8 py-12 rounded-3xl border border-white/10 max-w-2xl mx-auto">
            <h3 className="text-3xl font-light tracking-tight mb-4">Ready to Collide?</h3>
            <p className="text-slate/400 text-sm mb-8">Join thousands of developers building the future together.</p>
            <Link
              to="/dashboard"
              className="px-10 py-5 bg-amber text-dark font-medium rounded-xl hover:bg-amber/90 hover:shadow-[0_0_40px_rgba(254,175,118,0.5)] transition-all duration-300 block w-full sm:w-auto"
            >
              Start Learning →
            </Link>
          </div>
        </Section>

        {/* ================= 11. FOOTER ================= */}
        <footer className="border-t border-white/5 pt-16 pb-12 text-center">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-7 h-7 rounded bg-teal flex items-center justify-center text-dark font-bold text-sm">
                CV
              </div>
              <span className="font-medium text-warm tracking-tight">CodeVerse</span>
            </div>
            <p className="text-slate/500 text-xs mb-8">
              The immersive developer learning platform. Learn. Build. Compete. Create.
            </p>
            <div className="flex gap-6 justify-center mb-10">
              <Link to="#philosophy" className="text-slate/400 text-xs hover:text-teal transition-colors">Philosophy</Link>
              <Link to="#courses" className="text-slate/400 text-xs hover:text-teal transition-colors">Courses</Link>
              <Link to="#community" className="text-slate/400 text-xs hover:text-teal transition-colors">Community</Link>
              <Link to="#arena" className="text-slate/400 text-xs hover:text-teal transition-colors">Arena</Link>
            </div>
            <p className="text-[10px] text-slate/600 uppercase tracking-widest">
              © {new Date().getFullYear()} CodeVerse. All rights reserved.
            </p>
          </div>
        </footer>
        </div>
      </CollisionExperience>
      </div>
    </MotionConfig>
  );
}

export default LandingPage;
