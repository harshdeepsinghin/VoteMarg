'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Vote, Map, BookOpen, Clock, MessageSquare, Menu, X,
  Sun, Moon, Contrast, Type, Globe
} from 'lucide-react';

interface NavProps {
  simplified?: boolean;
  onToggleSimplified?: () => void;
  onToggleContrast?: () => void;
}

const navLinks = [
  { href: '/dashboard', label: 'My Journey', icon: Vote, id: 'nav-dashboard' },
  { href: '/timeline', label: 'Timeline', icon: Clock, id: 'nav-timeline' },
  { href: '/learn', label: 'Learn', icon: BookOpen, id: 'nav-learn' },
  { href: '/assistant', label: 'Assistant', icon: MessageSquare, id: 'nav-assistant' },
];

export default function Navbar({ simplified, onToggleSimplified, onToggleContrast }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass border-b border-vm' : 'bg-transparent'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group" aria-label="VoteMarg home">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-white text-sm font-bold">V</span>
            </div>
            <span className="font-bold text-lg text-white hidden sm:block">
              Vote<span className="text-indigo-400">Marg</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1" role="menubar">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                id={link.id}
                className="nav-item"
                role="menuitem"
              >
                <link.icon size={16} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Accessibility Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSimplified}
              className="btn-ghost p-2"
              aria-label={simplified ? 'Disable simplified mode' : 'Enable simplified mode'}
              title="Toggle simplified mode"
              id="btn-simplified-mode"
            >
              <Type size={16} aria-hidden="true" />
            </button>
            <button
              onClick={onToggleContrast}
              className="btn-ghost p-2"
              aria-label="Toggle high contrast mode"
              title="High contrast"
              id="btn-contrast-mode"
            >
              <Contrast size={16} aria-hidden="true" />
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              id="btn-mobile-menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="md:hidden glass border-t border-vm px-4 py-4"
            role="menu"
          >
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-item w-full mb-1"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <link.icon size={16} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
