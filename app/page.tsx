'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Shield, Zap, Globe, CheckCircle, MapPin, Calendar, MessageSquare, Clock, ChevronRight } from 'lucide-react';

const features = [
  { icon: <Zap size={20} />, title: 'Personalised Voter Roadmap', desc: 'Answer 5 quick questions, get a step-by-step journey built for your state and constituency.', color: 'bg-orange-50 text-orange-600' },
  { icon: <Clock size={20} />, title: 'Smart Deadline Tracker', desc: 'Never miss voter registration, EPIC card, or election day deadlines — all tracked automatically.', color: 'bg-green-50 text-green-700' },
  { icon: <MessageSquare size={20} />, title: 'AI Election Assistant', desc: 'Ask anything in plain language — EVM, NOTA, Form 6, polling booth. Powered by Google Gemini.', color: 'bg-blue-50 text-blue-700' },
  { icon: <MapPin size={20} />, title: 'State-Specific Guidance', desc: 'Real election rules, deadlines and CEO portals for all Indian states — Maharashtra to Tamil Nadu.', color: 'bg-purple-50 text-purple-700' },
  { icon: <Calendar size={20} />, title: 'Google Calendar Reminders', desc: 'Add any election deadline to your Google Calendar with one click.', color: 'bg-pink-50 text-pink-700' },
  { icon: <Globe size={20} />, title: 'Accessible & Inclusive', desc: 'Simplified mode, high contrast, screen reader support, voice input. Built for every Indian voter.', color: 'bg-indigo-50 text-indigo-700' },
];

const indianStats = [
  { value: '96.8Cr', label: 'Registered voters', flag: '🗳️' },
  { value: '10.5L+', label: 'Polling stations', flag: '🏛️' },
  { value: '543', label: 'Lok Sabha seats', flag: '🏅' },
  { value: 'Free', label: 'Always free', flag: '✅' },
];

const howItWorks = [
  { step: '01', icon: '✍️', title: 'Tell Us About Yourself', desc: 'Select your state, whether you\'re registered, and if you have your EPIC (Voter ID) card.' },
  { step: '02', icon: '🗺️', title: 'Get Your Voter Roadmap', desc: 'Receive a personalised step-by-step plan — registration, EPIC card, booth location, and more.' },
  { step: '03', icon: '🗳️', title: 'Vote with Confidence', desc: 'Use the AI assistant for any question, track deadlines, and head to your booth prepared.' },
];

const trustPoints = [
  'Non-partisan — no political endorsements, ever',
  'All AI responses cite official ECI / state CEO sources',
  'No Aadhaar, no personal data stored without consent',
  'Based on official Election Commission of India guidelines',
  'Rate-limited AI to prevent misuse',
  '"Verify with ECI" notice on all critical information',
];

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Tricolour top accent */}
      <div className="tricolour-strip" aria-hidden="true" />

      {/* Navbar */}
      <nav className="flex items-center justify-between max-w-6xl mx-auto px-6 py-4" aria-label="Site navigation">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">🇮🇳</span>
          <span className="text-xl font-bold text-gray-900">
            Vote<span style={{ color: 'var(--saffron)' }}>Marg</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/learn" className="btn-ghost text-sm" id="nav-learn-home">Learn</Link>
          <Link href="/assistant" className="btn-ghost text-sm" id="nav-assistant-home">AI Help</Link>
          <Link href="/onboarding" className="btn-primary text-sm" id="nav-start-home">
            Start Now
            <ChevronRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-gradient">
        <div className="max-w-6xl mx-auto px-6 pt-12 pb-20 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-200 mb-6 text-sm font-medium" style={{ color: 'var(--saffron)' }}>
              <span>🇮🇳</span>
              Built for India · Powered by Google Gemini &amp; Firebase
            </div>

            <h1 className="text-5xl sm:text-7xl font-black text-gray-900 mb-6 leading-tight tracking-tight">
              Your vote.<br />
              <span className="shimmer-text">Your voice. Your Marg.</span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              VoteMarg guides every Indian voter — from checking your name on the electoral roll to finding your polling booth on Election Day.
              <span className="font-semibold text-gray-800"> Step by step. In your language.</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/onboarding"
                className="btn-primary text-base px-8 py-4 glow-primary"
                id="hero-cta-start"
                aria-label="Start your personalised voter journey"
              >
                शुरू करें — Start My Journey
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
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-2xl mx-auto"
            role="list"
            aria-label="Indian election statistics"
          >
            {indianStats.map((stat, i) => (
              <div key={i} className="vm-card py-5 px-4 text-center" role="listitem">
                <div className="text-2xl mb-1" aria-hidden="true">{stat.flag}</div>
                <div className="text-xl font-black text-gray-900">{stat.value}</div>
                <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20" aria-labelledby="features-heading">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 id="features-heading" className="text-3xl font-bold text-gray-900 mb-3">Everything a Voter Needs</h2>
          <p className="text-gray-500">From first-time voters to experienced citizens — VoteMarg works for everyone.</p>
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
              <div className={`w-10 h-10 rounded-xl ${feature.color} flex items-center justify-center mb-4`} aria-hidden="true">
                {feature.icon}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Indian Election Facts */}
      <section className="py-16" style={{ background: 'var(--saffron-pale)' }}>
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Did You Know?</h2>
            <p className="text-gray-600 text-sm">India runs the world&apos;s largest democratic election.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: '🏛️', fact: 'India has 543 Lok Sabha constituencies and 4,120 Vidhan Sabha seats across 28 states and 8 UTs.' },
              { icon: '📱', fact: 'You can register to vote, check your name, and find your booth using voterportal.eci.gov.in.' },
              { icon: '✊', fact: 'NOTA (None of the Above) is an option on every EVM since 2013 — you can reject all candidates.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="vm-card p-5 flex gap-4 items-start"
              >
                <span className="text-2xl shrink-0" aria-hidden="true">{item.icon}</span>
                <p className="text-sm text-gray-700 leading-relaxed">{item.fact}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-4xl mx-auto px-6 py-20" aria-labelledby="how-heading">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 id="how-heading" className="text-3xl font-bold text-gray-900 mb-3">How VoteMarg Works</h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {howItWorks.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="vm-card p-6 text-center"
            >
              <div className="text-xs font-bold mb-3" style={{ color: 'var(--saffron)' }}>{item.step}</div>
              <div className="text-4xl mb-3" aria-hidden="true">{item.icon}</div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust / Responsibility */}
      <section className="max-w-4xl mx-auto px-6 pb-20" aria-labelledby="trust-heading">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="vm-card p-8 border-l-4" style={{ borderLeftColor: 'var(--india-green)' }}>
          <div className="flex items-center gap-3 mb-5">
            <Shield size={20} style={{ color: 'var(--india-green)' }} aria-hidden="true" />
            <h2 id="trust-heading" className="font-bold text-gray-900">Built with Responsibility</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {trustPoints.map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <CheckCircle size={14} style={{ color: 'var(--india-green)', marginTop: '2px' }} className="shrink-0" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ background: 'linear-gradient(135deg, #FF6B00 0%, #FF8C33 100%)' }}>
        <div className="max-w-2xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="text-4xl mb-4" aria-hidden="true">🇮🇳</div>
            <h2 className="text-3xl font-bold text-white mb-4">जागरूक मतदाता बनें</h2>
            <p className="text-orange-100 mb-8 text-lg">Become an informed voter. It takes 2 minutes to build your personalised election roadmap.</p>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 bg-white px-10 py-4 rounded-xl text-base font-bold transition-all hover:bg-orange-50"
              style={{ color: 'var(--saffron)' }}
              id="footer-cta"
              aria-label="Start your personalised voter journey"
            >
              Get Started — It&apos;s Free
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-xs text-gray-500" style={{ borderColor: 'var(--color-border)', background: '#FAFAF9' }} role="contentinfo">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span aria-hidden="true">🇮🇳</span>
          <span className="font-semibold text-gray-700">VoteMarg</span>
          <span>· Made with ❤️ for Indian democracy</span>
        </div>
        <p>Not affiliated with ECI, any political party, or government body. Always verify with <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="underline">eci.gov.in</a>.</p>
        <p className="mt-1">Built with Google Gemini, Firebase &amp; Cloud Run.</p>
      </footer>
    </div>
  );
}
