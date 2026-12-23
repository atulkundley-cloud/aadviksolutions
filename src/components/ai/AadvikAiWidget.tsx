import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
  Minimize2,
} from 'lucide-react';
import { aadvikAiApi } from '../../lib/aadvikAiApi';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
  sources?: string[];
  link?: string;
}

const WELCOME_MESSAGE = `Namaste! Welcome to Aadvik Solutions.

I'm Aadvik AI, your intelligent business assistant.

I can help you create a website, set up WhatsApp automation, understand our services and find the right digital solution for your business.

What would you like to do today?`;

const QUICK_ACTIONS = [
  { label: 'Create My Website', mode: 'website', prompt: 'Help me create a professional business website and pick a template.' },
  { label: 'WhatsApp Automation', mode: 'whatsapp', prompt: 'Explain official WhatsApp Business API and Aadvik Automate free trial.' },
  { label: 'Explore Aadvik Services', mode: 'services', prompt: 'What services does Aadvik Solutions offer?' },
  { label: 'Pricing & Plans', mode: 'pricing', prompt: 'Show me pricing plans for website builder, consulting, and WhatsApp automation.' },
  { label: 'Talk to Our Team', mode: 'support', prompt: 'I want to talk to the Aadvik Solutions team.' },
];

const timeNow = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

export const AadvikAiWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [mode, setMode] = useState('general');
  const [convId, setConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatItem[]>([
    { id: 'welcome', role: 'assistant', content: WELCOME_MESSAGE, time: timeNow() },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aadvikAiApi.getConfig().then((cfg) => {
      setEnabled(cfg.enabled !== false);
      setGeminiConfigured(Boolean(cfg.gemini_configured));
    }).catch(() => {});

    const seen = sessionStorage.getItem('aadvik_ai_greeted');
    if (!seen) {
      const timer = setTimeout(() => {
        setShowGreeting(true);
        sessionStorage.setItem('aadvik_ai_greeted', '1');
      }, 2800);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, loading]);

  if (!enabled) return null;

  const sendMessage = async (text: string, nextMode = mode) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setErrorMsg('');
    setInput('');
    setMode(nextMode);
    const nextHistory = [...messages, { id: `u-${Date.now()}`, role: 'user' as const, content: clean, time: timeNow() }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const res = await aadvikAiApi.chat({
        message: clean,
        conversation_id: convId,
        specialist_mode: nextMode,
        history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      });
      setConvId(res.conversation_id || convId);
      setGeminiConfigured(Boolean(res.gemini_configured));
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          time: timeNow(),
          sources: res.sources,
          link: res.suggested_link,
        },
      ]);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to reply right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setConvId(null);
    setMode('general');
    setErrorMsg('');
    setMessages([{ id: 'welcome', role: 'assistant', content: WELCOME_MESSAGE, time: timeNow() }]);
  };

  return (
    <>
      {/* First-visit greeting bubble */}
      {!open && showGreeting && (
        <div className="fixed bottom-24 right-5 z-40 max-w-[260px] bg-white border border-slate-200 rounded-2xl shadow-lg p-3.5 text-xs text-slate-800 flex items-start gap-2.5">
          <p className="leading-relaxed">
            <strong className="text-slate-950">Hi! I&apos;m Aadvik AI.</strong> How can I help you today?
          </p>
          <button onClick={() => setShowGreeting(false)} aria-label="Dismiss greeting" className="text-slate-400 hover:text-slate-700 shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Bottom-Right Button */}
      <button
        type="button"
        onClick={() => { setOpen((o) => !o); setShowGreeting(false); }}
        aria-label="Ask Aadvik AI"
        title="Ask Aadvik AI"
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#FF6B00] hover:bg-[#EA580C] text-white shadow-lg shadow-orange-500/30 border-2 border-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6B00]"
      >
        {open ? <X className="w-6 h-6" /> : <MessageSquareText className="w-6 h-6" />}
        {!open && (
          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
        )}
      </button>

      {/* Responsive Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label="Aadvik AI Assistant"
          className="fixed z-50 inset-0 sm:inset-auto sm:bottom-24 sm:right-5 sm:w-[400px] sm:h-[620px] sm:max-h-[calc(100vh-120px)] bg-white sm:border sm:border-slate-200 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-950 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img src="/logo.png" alt="Aadvik Solutions" className="w-8 h-8 rounded-lg bg-white object-contain p-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight leading-tight flex items-center gap-1.5">
                  AADVIK AI
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </p>
                <p className="text-[10px] text-slate-300 truncate">
                  Your Intelligent Business Assistant · {geminiConfigured ? 'Gemini Live' : 'KB Mode'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={resetChat} title="New conversation" className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => setOpen(false)} title="Minimize" className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FAFAFA]">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs whitespace-pre-line leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#FF6B00] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs'
                  }`}
                >
                  <p>{m.content}</p>
                  {m.link && (
                    <Link
                      to={m.link}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold text-[#EA580C] hover:underline"
                    >
                      Open Page <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_ACTIONS.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => sendMessage(a.prompt, a.mode)}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF6B00] text-[11px] font-semibold text-slate-800 transition-colors"
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 w-fit flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {errorMsg}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Footer Composer */}
          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English or Hindi..."
              className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AadvikAiWidget;
