'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowRight, Shield, Zap, Globe, CheckCircle, MapPin,
  Calendar, MessageSquare, Clock, Star
} from 'lucide-react';

const features = [
  { icon: <Zap size={20} />, title: 'Personalized Roadmap', desc: 'Answer 5 questions, get a step-by-step election guide built just for you.' },
  { icon: <Clock size={20} />, title: 'Smart Timeline', desc: 'Never miss a deadline — registration, mail ballot, and Election Day all tracked.' },
  { icon: <MessageSquare size={20} />, title: 'AI Assistant', desc: 'Ask anything about voting. Powered by Google Gemini with safety guardrails.' },
  { icon: <MapPin size={20} />, title: 'Local Guidance', desc: 'State-specific rules, deadlines, and ID requirements for all 50 states.' },
  { icon: <Calendar size={20} />, title: 'Calendar Reminders', desc: 'Add any deadline to Google Calendar with one click.' },
  { icon: <Globe size={20} />, title: 'Accessible by Design', desc: 'Simplified mode, high contrast, screen reader support, voice input.' },
];

const stats = [
  { value: '50', label: 'States covered' },
  { value: '100%', label: 'Non-partisan' },
  { value: 'Free', label: 'Always free' },
  { value: 'AI', label: 'Gemini-powered' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen hero-gradient">
      {/* Nav */}
      <nav className="flex items-center justify-between max-w-6xl mx-auto px-6 py-5" aria-label="Site navigation">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center" aria-hidden="true">
            <span className="text-white font-bold">V</span>
          </div>
          <span className="text-xl font-bold text-white">Vote<span className="text-indigo-400">Marg</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/learn" className="btn-ghost text-sm" id="nav-learn-home">Learn</Link>
          <Link href="/assistant" className="btn-ghost text-sm" id="nav-assistant-home">Assistant</Link>
          <Link href="/onboarding" className="btn-primary text-sm" id="nav-start-home">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-vm mb-6 text-sm text-indigo-300">
            <Star size={12} aria-hidden="true" />
            Powered by Google Gemini &amp; Firebase
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
            Your personal<br />
            <span className="shimmer-text">election guide.</span>
          </h1>

          <p className="text-xl text-vm-muted max-w-2xl mx-auto mb-10">
            VoteMarg doesn't just answer questions — it builds your personalized voting journey based on
            where you live, your registration status, and your experience level.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/onboarding"
              className="btn-primary text-base px-8 py-4 glow-primary"
              id="hero-cta-start"
              aria-label="Start your personalized election guide"
            >
              Start My Journey
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/learn"
              className="btn-secondary text-base px-8 py-4"
              id="hero-cta-learn"
            >
              Learn About Elections
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-2xl mx-auto"
          role="list"
          aria-label="App statistics"
        >
          {stats.map((stat, i) => (
            <div key={i} className="glass rounded-2xl py-5 px-4 text-center" role="listitem">
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-vm-muted mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-24" aria-labelledby="features-heading">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 id="features-heading" className="text-3xl font-bold text-white mb-3">Everything You Need to Vote</h2>
          <p className="text-vm-muted">Built for first-time voters and civic pros alike.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="vm-card p-6"
              role="article"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-4" aria-hidden="true">
                {feature.icon}
              </div>
              <h3 className="font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-vm-muted leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto px-6 pb-24" aria-labelledby="how-heading">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 id="how-heading" className="text-3xl font-bold text-white mb-3">How VoteMarg Works</h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { step: '01', icon: '✍️', title: 'Answer 5 Questions', desc: 'Tell us your state, registration status, and experience level.' },
            { step: '02', icon: '🗺️', title: 'Get Your Roadmap', desc: 'We generate a personalized, step-by-step election plan with real deadlines.' },
            { step: '03', icon: '🗳️', title: 'Vote with Confidence', desc: 'Follow your plan, use the AI assistant, and cast your ballot.' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="vm-card p-6 text-center"
            >
              <div className="text-xs font-bold text-indigo-400 mb-3">{item.step}</div>
              <div className="text-4xl mb-3" aria-hidden="true">{item.icon}</div>
              <h3 className="font-bold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-vm-muted">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Security / Responsibility Notice */}
      <section className="max-w-4xl mx-auto px-6 pb-24" aria-labelledby="trust-heading">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="vm-card p-8 border-emerald-500/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <Shield size={20} className="text-emerald-400" aria-hidden="true" />
            <h2 id="trust-heading" className="font-bold text-white">Built Responsibly</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              'Non-partisan — no political endorsements, ever',
              'AI responses are labeled and cite official sources',
              'No sensitive personal data stored without consent',
              'All guidance links back to official government sites',
              'Rate-limited AI to prevent abuse',
              'Verify notices on all critical legal information',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-vm-muted">
                <CheckCircle size={14} className="text-emerald-400 shrink-0" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold text-white mb-4">Ready to vote smarter?</h2>
          <p className="text-vm-muted mb-8">It takes 2 minutes to build your personalized election roadmap.</p>
          <Link
            href="/onboarding"
            className="btn-primary text-base px-10 py-4 glow-primary"
            id="footer-cta"
            aria-label="Start building your personalized election guide"
          >
            Get Started — It's Free
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-vm py-8 text-center text-xs text-vm-subtle" role="contentinfo">
        <p>VoteMarg is a civic education tool. Not affiliated with any government, party, or campaign.</p>
        <p className="mt-1">Built with Google Gemini, Firebase &amp; Cloud Run.</p>
      </footer>
    </div>
  );
}
