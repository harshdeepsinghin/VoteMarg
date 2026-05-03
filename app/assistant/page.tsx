'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, User, ExternalLink, Zap, BookOpen,
  HelpCircle, Clock, Mic, MicOff, AlertCircle
} from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile } from '@/lib/election/stateMachine';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isAI?: boolean;
  sourceUrl?: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  { id: 'qa-next', label: 'What should I do next?', icon: <Zap size={14} />, action: 'question' },
  { id: 'qa-summarize', label: '30-second summary', icon: <Clock size={14} />, action: 'summarize' },
  { id: 'qa-quiz', label: 'Quiz me', icon: <BookOpen size={14} />, action: 'quiz', message: 'voter registration' },
  { id: 'qa-docs', label: 'What ID do I need?', icon: <HelpCircle size={14} />, action: 'explain', term: 'voter ID requirements' },
];

const WELCOME_MSG: Message = {
  id: 'welcome',
  role: 'assistant',
  content: "👋 Hi! I'm your VoteMarg assistant, powered by Google Gemini. I'm here to help you navigate your voting journey.\n\nAsk me anything about registration, IDs, deadlines, or how elections work. Or tap one of the quick actions below to get started!",
  isAI: false,
  timestamp: new Date(),
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('vm_profile');
    if (stored) setProfile(JSON.parse(stored));

    // Check voice support
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      setVoiceSupported(true);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = useCallback(async (
    text: string,
    action?: string,
    term?: string
  ) => {
    if (!text.trim() && !action) return;
    setInput('');

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text || `[${action}]`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text || (action === 'summarize' ? 'Give me a summary' : action === 'quiz' ? 'Quiz me' : text),
          sessionId,
          profile,
          action,
          term,
        }),
      });

      const data = await res.json();

      const assistantMsg: Message = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: data.response ?? data.error ?? 'Sorry, I encountered an error. Please try again.',
        isAI: data.isAI ?? false,
        sourceUrl: data.sourceUrl,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: 'I\'m having connection trouble. Please check your internet and try again.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  }, [profile, sessionId]);

  const toggleVoice = () => {
    if (!voiceSupported) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognitionAPI = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = profile.language === 'es' ? 'es-US' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  return (
    <div className="min-h-screen page-gradient flex flex-col">
      <Navbar />

      <main className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-20 pb-4" id="main-content">
        <div className="mb-4 pt-4">
          <h1 className="text-2xl font-bold text-white">Election Assistant</h1>
          <p className="text-vm-muted text-sm">Powered by Google Gemini · Non-partisan civic guidance</p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Quick action buttons">
          {QUICK_ACTIONS.map(qa => (
            <button
              key={qa.id}
              id={qa.id}
              onClick={() => sendMessage(qa.label, qa.action, qa.term)}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 transition-all disabled:opacity-50"
              aria-label={`Quick action: ${qa.label}`}
            >
              {qa.icon}
              {qa.label}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0"
          role="log"
          aria-live="polite"
          aria-label="Conversation history"
          aria-relevant="additions"
        >
          <AnimatePresence>
            {messages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 mt-1" aria-hidden="true">
                    <Bot size={16} className="text-indigo-400" />
                  </div>
                )}

                <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>

                  {/* AI label */}
                  {msg.isAI && (
                    <div className="flex items-center gap-1 text-xs text-amber-400/80" aria-label="AI-generated response">
                      <AlertCircle size={10} aria-hidden="true" />
                      <span>AI-generated · Verify with official sources</span>
                    </div>
                  )}

                  {/* Source link */}
                  {msg.sourceUrl && (
                    <a
                      href={msg.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                      aria-label="View official source — opens in new tab"
                    >
                      <ExternalLink size={10} aria-hidden="true" />
                      Official source
                    </a>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center shrink-0 mt-1" aria-hidden="true">
                    <User size={16} className="text-indigo-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Loading indicator */}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start" aria-live="polite" aria-label="Assistant is typing">
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0" aria-hidden="true">
                <Bot size={16} className="text-indigo-400" />
              </div>
              <div className="chat-bubble-assistant flex items-center gap-1.5 px-4 py-3">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="vm-card p-3">
          <form
            onSubmit={e => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2"
            role="form"
            aria-label="Send a message to the assistant"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask me anything about voting..."
              className="vm-input border-0 bg-transparent focus:shadow-none flex-1 text-sm"
              disabled={loading}
              aria-label="Type your question"
              id="chat-input"
              maxLength={1000}
            />

            {voiceSupported && (
              <button
                type="button"
                onClick={toggleVoice}
                className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'btn-ghost text-vm-muted'}`}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                id="btn-voice"
              >
                {isListening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="btn-primary py-2.5 px-4 disabled:opacity-50"
              aria-label="Send message"
              id="btn-send"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-vm-subtle mt-3">
          VoteMarg provides civic education, not legal advice. Always verify with your official state election authority.
        </p>
      </main>
    </div>
  );
}
