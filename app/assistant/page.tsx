'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, AlertTriangle, ExternalLink } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  url?: string;
}

const QUICK_QUESTIONS = [
  'How do I register to vote in India?',
  'What is an EPIC card and how do I get it?',
  'How does an EVM work?',
  'What is NOTA?',
  'How do I find my polling booth?',
  'Can I vote without my Voter ID card?',
  'What documents does ECI accept at the booth?',
  'How do I check my name on the electoral roll?',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([{
    id: 'welcome',
    role: 'assistant',
    content: '🇮🇳 Jai Hind! I\'m your Indian election guide. Ask me anything about voter registration (Form 6), EPIC cards, EVMs, NOTA, polling booths, or the ECI process. I\'ll always cite official ECI sources.\n\n**Note:** I don\'t endorse any political party or candidate.',
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const voiceRef = useRef<any>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: messages.slice(-10) }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '_a',
        role: 'assistant',
        content: data.message ?? 'Sorry, I could not get a response. Try again.',
        url: data.url,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString() + '_err',
        role: 'assistant',
        content: '⚠️ Could not connect. Please check your internet and try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Voice input not supported in this browser. Try Chrome.'); return; }

    if (voiceActive) {
      voiceRef.current?.stop();
      setVoiceActive(false);
      return;
    }

    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setVoiceActive(false);
    };
    recognition.onerror = () => setVoiceActive(false);
    recognition.onend = () => setVoiceActive(false);
    voiceRef.current = recognition;
    recognition.start();
    setVoiceActive(true);
  };

  const renderContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="min-h-screen page-gradient flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 pt-24 pb-4 flex flex-col" id="main-content">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-orange-50">
              🤖
            </div>
            <div>
              <h1 className="font-bold text-gray-900">Election AI Assistant</h1>
              <p className="text-xs text-gray-500">Powered by Google Gemini · ECI-aligned · Non-partisan</p>
            </div>
          </div>
        </motion.div>

        {/* Disclaimer */}
        <div className="warning-box flex items-start gap-2 text-sm text-orange-700 mb-4" role="alert">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>AI responses are for guidance only. Always verify at <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="underline font-medium">eci.gov.in</a> or call ECI helpline <strong>1950</strong>.</span>
        </div>

        {/* Chat messages */}
        <div
          className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0"
          role="log"
          aria-live="polite"
          aria-label="Chat conversation"
          aria-atomic="false"
        >
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}>
                <div
                  className="text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }}
                />
                {msg.url && (
                  <a
                    href={msg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 mt-2 text-xs underline opacity-75"
                    aria-label={`Verify at ${msg.url}`}
                  >
                    <ExternalLink size={10} aria-hidden="true" />
                    Verify at official ECI source
                  </a>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
            <div className="flex justify-start" aria-live="polite" aria-label="Assistant is typing">
              <div className="chat-bubble-assistant flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400"
                      animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.2 }} />
                  ))}
                </div>
                <span className="text-xs text-gray-500">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick questions */}
        <div className="flex gap-2 flex-wrap mb-3" role="list" aria-label="Quick question suggestions">
          {QUICK_QUESTIONS.slice(0, 4).map((q, i) => (
            <button
              key={i}
              onClick={() => sendMessage(q)}
              disabled={loading}
              role="listitem"
              className="text-xs px-3 py-1.5 rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-all disabled:opacity-40"
              aria-label={`Ask: ${q}`}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2" aria-label="Chat input">
          <button
            type="button"
            onClick={toggleVoice}
            className={`p-3 rounded-xl border transition-all shrink-0 ${voiceActive ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-gray-200 text-gray-500 hover:border-orange-300 hover:text-orange-600'}`}
            aria-label={voiceActive ? 'Stop voice input' : 'Start voice input'}
            id="btn-voice"
          >
            {voiceActive ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="पूछें — Ask about Indian elections..."
            className="vm-input flex-1"
            aria-label="Type your election question"
            disabled={loading}
            id="chat-input"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="btn-primary p-3 disabled:opacity-40 shrink-0"
            aria-label="Send message"
            id="btn-send"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </main>
    </div>
  );
}
