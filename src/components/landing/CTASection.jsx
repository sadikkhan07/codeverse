import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CTASection() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-amber/20 to-dark/80" />
      <div className="absolute top-0 left-1/4 w-72 h-72 rounded-full bg-rust/20 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-amber/20 blur-[100px]" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <div className="glass-panel p-10 md:p-16 rounded-3xl border border-white/20">
          <h2 className="text-3xl md:text-4xl font-light text-warm mb-6 leading-tight">
            Ready to start your journey?
          </h2>
          <p className="text-slate/60 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of developers learning, building, and competing in the CodeVerse universe.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/dashboard" className="btn-primary flex items-center gap-2">
              Get Started <ArrowRight size={20} />
            </Link>
            <Link to="/learn" className="btn-outline">
              Explore Courses
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
