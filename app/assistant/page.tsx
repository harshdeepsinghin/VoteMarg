'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, AlertTriangle, RefreshCw, Bot, User } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile } from '@/lib/election/stateMachine';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isAI: boolean;
}

const QUICK_QUESTIONS = [
  'How do I register to vote?',
  'What is an EPIC card?',
  'What is NOTA?',
  'How does an EVM work?',
  'What ID can I use at the polling booth?',
  'What is the Model Code of Conduct?',
  'How do I find my polling booth?',
  'Can NRIs vote in India?',
];

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: '🇮🇳 **Jai Hind! Welcome to VoteMarg AI Assistant.**\n\nI\'m here to answer your questions about Indian elections — voter registration, EPIC cards, EVMs, NOTA, polling booths, and more. All guidance follows official ECI guidelines.\n\n_Ask me anything, or pick a quick question below._',
  isAI: false,
};

export default function AssistantPage() {
  const [messages,  setMessages] = useState<Message[]>([WELCOME]);
  const [input,     setInput]    = useState('');
  const [loading,   setLoading]  = useState(false);
  const [listening, setListening]= useState(false);
  const [profile,   setProfile]  = useState<UserProfile>(defaultProfile());
  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const recogRef   = useRef<unknown>(null);

  useEffect(()=>{
    const p=localStorage.getItem('vm_profile');
    if(p) setProfile(JSON.parse(p));
  },[]);

  useEffect(()=>{
    bottomRef.current?.scrollIntoView({behavior:'smooth'});
  },[messages]);

  const send = async (text?: string) => {
    const q=(text??input).trim();
    if(!q||loading) return;
    setInput('');
    const userMsg:Message={id:Date.now()+'u',role:'user',content:q,isAI:false};
    setMessages(prev=>[...prev,userMsg]);
    setLoading(true);
    try {
      const res=await fetch('/api/chat',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message:q,profile}),
      });
      const data=await res.json();
      setMessages(prev=>[...prev,{id:Date.now()+'a',role:'assistant',content:data.message??data.error??'Sorry, I couldn\'t process that. Please try again.',isAI:data.isAI??false}]);
    } catch {
      setMessages(prev=>[...prev,{id:Date.now()+'e',role:'assistant',content:'Network error. Please check your connection and try again.',isAI:false}]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const toggleVoice = () => {
    if(listening){(recogRef.current as {stop:()=>void}|null)?.stop();setListening(false);return;}
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if(!SR){alert('Voice input is not supported in your browser. Please try Chrome.');return;}
    const r=new SR();
    r.lang='en-IN'; r.continuous=false; r.interimResults=false;
    r.onresult=(e: {results:{0:{0:{transcript:string}}}})=>{const t=e.results[0][0].transcript;setInput(t);};
    r.onend=()=>setListening(false);
    r.start(); recogRef.current=r; setListening(true);
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
      .replace(/_(.*?)_/g,'<em>$1</em>')
      .replace(/\n/g,'<br/>')
      .replace(/\[(.*?)\]\((.*?)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#F97316">$1</a>');
  };

  return (
    <div className="page" style={{paddingTop:80}}>
      <Navbar/>
      <main id="main-content" style={{
        maxWidth:800,margin:'0 auto',padding:'24px 24px 0',
        display:'flex',flexDirection:'column',height:'calc(100vh - 90px)',
      }}>

        {/* Header */}
        <div style={{marginBottom:16,flexShrink:0}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:4}}>
            <span style={{fontSize:20}}>🇮🇳</span>
            <h1 style={{fontSize:'1.5rem',margin:0}}>AI Election Assistant</h1>
            <span className="badge badge-info" style={{marginLeft:4}}>Beta</span>
          </div>
          <p style={{color:'#6B7280',fontSize:'0.82rem',margin:0}}>
            Powered by Google Gemini · Based on ECI official guidelines · Non-partisan
          </p>
        </div>

        {/* Disclaimer */}
        <div className="callout-warning" style={{marginBottom:14,flexShrink:0,display:'flex',gap:10,alignItems:'flex-start',fontSize:'0.8rem'}}>
          <AlertTriangle size={14} style={{flexShrink:0,marginTop:2}}/>
          <span>Always verify important information at <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" style={{fontWeight:700}}>eci.gov.in</a> or call ECI helpline <strong>1950</strong>. This assistant does not store any personal information.</span>
        </div>

        {/* Messages */}
        <div style={{
          flex:1,overflowY:'auto',marginBottom:14,
          display:'flex',flexDirection:'column',gap:14,paddingRight:4,
        }} role="log" aria-live="polite" aria-label="Conversation">
          <AnimatePresence initial={false}>
            {messages.map(msg=>(
              <motion.div key={msg.id}
                initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.2}}
                style={{display:'flex',justifyContent:msg.role==='user'?'flex-end':'flex-start',gap:10,alignItems:'flex-end'}}>
                {msg.role==='assistant' && (
                  <div style={{width:30,height:30,borderRadius:999,background:'#FFF7ED',border:'1px solid #FFEDD5',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginBottom:2}}>
                    <Bot size={14} style={{color:'#F97316'}}/>
                  </div>
                )}
                <div
                  className={msg.role==='user'?'bubble-user':'bubble-bot'}
                  dangerouslySetInnerHTML={{__html:formatContent(msg.content)}}
                  style={{maxWidth:'80%'}}
                />
                {msg.role==='user' && (
                  <div style={{width:28,height:28,borderRadius:999,background:'#F97316',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginBottom:2}}>
                    <User size={13} style={{color:'#fff'}}/>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}}
              style={{display:'flex',gap:10,alignItems:'flex-end'}}>
              <div style={{width:30,height:30,borderRadius:999,background:'#FFF7ED',border:'1px solid #FFEDD5',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <Bot size={14} style={{color:'#F97316'}}/>
              </div>
              <div className="bubble-bot" style={{display:'flex',gap:5,alignItems:'center',padding:'12px 16px'}}>
                {[0,1,2].map(i=>(
                  <span key={i} style={{
                    width:7,height:7,borderRadius:999,background:'#D1D5DB',
                    animation:`bounce 1s ease ${i*0.15}s infinite`,display:'inline-block',
                  }}/>
                ))}
              </div>
            </motion.div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Quick questions */}
        {messages.length<=2 && (
          <div style={{flexShrink:0,marginBottom:10}}>
            <p style={{fontSize:'0.75rem',color:'#9CA3AF',marginBottom:8,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.05em'}}>Quick questions</p>
            <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
              {QUICK_QUESTIONS.map((q,i)=>(
                <button key={i} onClick={()=>send(q)}
                  style={{
                    padding:'6px 12px',borderRadius:999,fontSize:'0.78rem',fontWeight:500,
                    border:'1px solid #E5E7EB',background:'#fff',color:'#374151',
                    cursor:'pointer',transition:'all 0.15s ease',fontFamily:'inherit',
                  }}
                  onMouseOver={e=>{(e.target as HTMLButtonElement).style.borderColor='#F97316';(e.target as HTMLButtonElement).style.color='#F97316';}}
                  onMouseOut={e=>{(e.target as HTMLButtonElement).style.borderColor='#E5E7EB';(e.target as HTMLButtonElement).style.color='#374151';}}
                >{q}</button>
              ))}
            </div>
          </div>
        )}

        {/* Input bar */}
        <div className="card" style={{flexShrink:0,padding:'10px 12px',marginBottom:16,display:'flex',gap:8,alignItems:'center'}}>
          <input
            ref={inputRef}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder="Ask about voter registration, EPIC card, EVM, NOTA…"
            id="chat-input"
            aria-label="Ask a question about Indian elections"
            style={{
              flex:1,border:'none',outline:'none',background:'transparent',
              fontSize:'0.9rem',color:'#111827',fontFamily:'inherit',
            }}
          />
          <button onClick={toggleVoice} id="btn-voice"
            aria-label={listening?'Stop voice input':'Start voice input'}
            style={{padding:7,borderRadius:'var(--r-md)',border:`1px solid ${listening?'#F97316':'#E5E7EB'}`,
              background:listening?'#FFF7ED':'transparent',cursor:'pointer',
              color:listening?'#F97316':'#9CA3AF',transition:'all 0.15s ease',}}>
            {listening?<MicOff size={16}/>:<Mic size={16}/>}
          </button>
          {messages.length>1 && (
            <button onClick={()=>setMessages([WELCOME])} id="btn-reset"
              aria-label="Clear conversation"
              style={{padding:7,borderRadius:'var(--r-md)',border:'1px solid #E5E7EB',background:'transparent',cursor:'pointer',color:'#9CA3AF',transition:'all 0.15s ease',}}>
              <RefreshCw size={14}/>
            </button>
          )}
          <button onClick={()=>send()} disabled={!input.trim()||loading} id="btn-send"
            aria-label="Send message"
            className="btn btn-primary btn-sm"
            style={{opacity:!input.trim()||loading?0.4:1,padding:'8px 14px'}}>
            <Send size={14}/>
          </button>
        </div>

        <style>{`
          @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
        `}</style>
      </main>
    </div>
  );
}
