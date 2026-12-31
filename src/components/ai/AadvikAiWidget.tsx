import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Mic,
  MicOff,
  Minimize2,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { aadvikAiApi } from '../../lib/aadvikAiApi';
import { AadvikAiAvatar } from './AadvikAiAvatar';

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

Type for a text reply, or tap the mic to talk in any language — I can help you create a website, set up WhatsApp automation, and grow your business.

What would you like to do today?`;

const QUICK_ACTIONS = [
  { label: 'Create My Website', mode: 'website', prompt: 'Help me create a professional business website and pick a template.' },
  { label: 'WhatsApp Automation', mode: 'whatsapp', prompt: 'Explain official WhatsApp Business API and Aadvik Automate free trial.' },
  { label: 'Explore Aadvik Services', mode: 'services', prompt: 'What services does Aadvik Solutions offer?' },
  { label: 'Pricing & Plans', mode: 'pricing', prompt: 'Show me pricing plans for website builder, consulting, and WhatsApp automation.' },
  { label: 'Talk to Our Team', mode: 'support', prompt: 'I want to talk to the Aadvik Solutions team.' },
];

const SPEECH_LANGS = [
  { code: 'hi-IN', label: 'हिं' },
  { code: 'en-IN', label: 'EN' },
  { code: 'auto', label: 'Auto' },
];

function splitSpeechChunks(text: string, maxLen = 220): string[] {
  const clean = text
    .replace(/[*#_`]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\/[a-z0-9\-/]+/gi, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if (!current) current = s;
    else if ((current + ' ' + s).length <= maxLen) current += ' ' + s;
    else { chunks.push(current); current = s; }
  }
  if (current) chunks.push(current);
  return chunks.flatMap((c) => {
    if (c.length <= 360) return [c];
    const parts: string[] = [];
    for (let i = 0; i < c.length; i += 320) parts.push(c.slice(i, i + 320));
    return parts;
  });
}

const timeNow = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

function detectSpeakLang(text: string, fallback: string) {
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
  if (/[\u0980-\u09FF]/.test(text)) return 'bn-IN';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa-IN';
  if (fallback === 'auto') return navigator.language || 'en-IN';
  return fallback;
}

export const AadvikAiWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [isRoaming, setIsRoaming] = useState(false);
  const prefersReducedMotion = useReducedMotion();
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

  // Voice & real-time lip-sync state
  const [speechLang, setSpeechLang] = useState<string>('hi-IN');
  const [listening, setListening] = useState(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speakingLevel, setSpeakingLevel] = useState<number>(0);
  const [spokenCaption, setSpokenCaption] = useState<string>('');

  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const playSessionRef = useRef<number>(0);
  const endRef = useRef<HTMLDivElement>(null);

  const SpeechRec = typeof window !== 'undefined'
    ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    : null;
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    aadvikAiApi.getConfig().then((cfg) => {
      setEnabled(cfg.enabled !== false);
      setGeminiConfigured(Boolean(cfg.gemini_configured));
    }).catch(() => {});

    const seen = sessionStorage.getItem('aadvik_ai_greeted');
    if (!seen) {
      sessionStorage.setItem('aadvik_ai_greeted', '1');
      if (!prefersReducedMotion) {
        setIsRoaming(true);
        const endRoam = setTimeout(() => {
          setIsRoaming(false);
          setShowGreeting(true);
        }, 3800);
        return () => clearTimeout(endRoam);
      } else {
        const timer = setTimeout(() => setShowGreeting(true), 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, loading]);

  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      try { recognitionRef.current?.stop(); } catch {}
      try { audioRef.current?.pause(); } catch {}
      try { audioCtxRef.current?.close(); } catch {}
      try { window.speechSynthesis?.cancel(); } catch {}
    };
  }, []);

  if (!enabled) return null;

  const stopMeter = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setSpeakingLevel(0);
  };

  const stopSpeaking = () => {
    playSessionRef.current += 1;
    stopMeter();
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    } catch {}
    try { window.speechSynthesis?.cancel(); } catch {}
    setSpeakingId(null);
    setSpokenCaption('');
  };

  const startAnalyser = (audio: HTMLAudioElement) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyser.connect(ctx.destination);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        // Scale RMS cleanly to 0..1 for vivid yet natural mouth lip-sync
        setSpeakingLevel(Math.min(1, rms * 5.2));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {}
  };

  const speakBrowserFallback = (id: string, clean: string) => {
    if (!ttsSupported) return;
    const utter = new SpeechSynthesisUtterance(clean);
    const targetLang = detectSpeakLang(clean, speechLang);
    utter.lang = targetLang;
    utter.rate = 0.94;
    utter.pitch = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const maleHints = ['prabhat', 'rishi', 'ravi', 'madhur', 'hemant', 'daniel', 'mark', 'male'];
    const langPrefix = targetLang.split('-')[0].toLowerCase();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith('en-in') && maleHints.some((h) => v.name.toLowerCase().includes(h))) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && maleHints.some((h) => v.name.toLowerCase().includes(h))) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (preferred) utter.voice = preferred;
    setSpokenCaption(clean);
    setSpeakingId(id);
    // Gentle synced animation for fallback
    let phase = 0;
    const pulse = () => {
      phase += 0.3;
      setSpeakingLevel(0.25 + Math.abs(Math.sin(phase)) * 0.55);
      rafRef.current = requestAnimationFrame(pulse);
    };
    pulse();
    utter.onend = () => { stopMeter(); setSpeakingId(null); setSpokenCaption(''); };
    utter.onerror = () => { stopMeter(); setSpeakingId(null); setSpokenCaption(''); };
    window.speechSynthesis.speak(utter);
  };

  const fetchChunkAudio = async (cacheKey: string, textChunk: string): Promise<{ url?: string; unconfigured?: boolean }> => {
    const cached = audioCacheRef.current.get(cacheKey);
    if (cached) return { url: cached };
    try {
      const r = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textChunk }),
      });
      if (r.status === 503) return { unconfigured: true };
      if (!r.ok) return {};
      const d = await r.json();
      if (d.ok && d.audio_base64) {
        const dataUrl = `data:${d.mime_type || 'audio/wav'};base64,${d.audio_base64}`;
        audioCacheRef.current.set(cacheKey, dataUrl);
        return { url: dataUrl };
      }
    } catch {}
    return {};
  };

  const speakText = async (id: string, rawText: string) => {
    stopSpeaking();
    const chunks = splitSpeechChunks(rawText, 220);
    if (chunks.length === 0) return;

    const mySession = playSessionRef.current;
    setSpeakingId(id);

    let nextPromise = fetchChunkAudio(`${id}-0`, chunks[0]);
    for (let i = 0; i < chunks.length; i++) {
      if (playSessionRef.current !== mySession) return;
      const res = await nextPromise;
      if (playSessionRef.current !== mySession) return;

      if (res.unconfigured) {
        speakBrowserFallback(id, chunks.join(' '));
        return;
      }
      if (!res.url) continue;

      if (i + 1 < chunks.length) {
        nextPromise = fetchChunkAudio(`${id}-${i + 1}`, chunks[i + 1]);
      }

      // Live caption synced exactly with the currently playing audio chunk
      setSpokenCaption(chunks[i]);

      await new Promise<void>((resolve) => {
        const audio = new Audio(res.url);
        audio.crossOrigin = 'anonymous';
        audioRef.current = audio;
        startAnalyser(audio);
        audio.onended = () => { stopMeter(); resolve(); };
        audio.onerror = () => { stopMeter(); resolve(); };
        audio.play().catch(() => { stopMeter(); resolve(); });
      });
    }

    if (playSessionRef.current === mySession) {
      stopMeter();
      setSpeakingId(null);
      setSpokenCaption('');
    }
  };

  const toggleListening = () => {
    if (!SpeechRec) {
      setErrorMsg('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    if (listening) {
      try { recognitionRef.current?.stop(); } catch {}
      setListening(false);
      return;
    }

    stopSpeaking();
    setErrorMsg('');
    const rec = new SpeechRec();
    rec.lang = speechLang === 'auto' ? (navigator.language || 'en-IN') : speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) sendMessage(transcript, mode, true);
    };
    rec.onerror = (event: any) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setErrorMsg(`Mic error: ${event.error}. Please check microphone permission.`);
      }
      setListening(false);
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    try { rec.start(); setListening(true); } catch { setListening(false); }
  };

  const sendMessage = async (text: string, nextMode = mode, speakReply = false) => {
    const clean = text.trim();
    if (!clean || loading) return;
    stopSpeaking();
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
      const msgId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: msgId, role: 'assistant', content: res.reply, time: timeNow(), sources: res.sources, link: res.suggested_link },
      ]);
      if (voiceReplyOn || speakReply) {
        speakText(msgId, res.reply);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to reply right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    stopSpeaking();
    setConvId(null);
    setMode('general');
    setErrorMsg('');
    setMessages([{ id: 'welcome', role: 'assistant', content: WELCOME_MESSAGE, time: timeNow() }]);
  };

  const isSpeaking = Boolean(speakingId);

  return (
    <>
      {!open && showGreeting && (
        <div className="fixed bottom-24 right-5 z-40 max-w-[260px] bg-white border border-slate-200 rounded-2xl shadow-lg p-3.5 text-xs text-slate-800 flex items-start gap-2.5">
          <p className="leading-relaxed">
            <strong className="text-slate-950">Hi! I&apos;m Aadvik AI.</strong> Tap to chat or talk to me!
          </p>
          <button onClick={() => setShowGreeting(false)} aria-label="Dismiss greeting" className="text-slate-400 hover:text-slate-700 shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Mascot Button (playfully roams screen for ~3.6s on arrival, then lands in bottom-right corner) */}
      <motion.button
        type="button"
        onClick={() => {
          setIsRoaming(false);
          setOpen((o) => !o);
          setShowGreeting(false);
        }}
        aria-label="Ask Aadvik AI"
        title="Ask Aadvik AI"
        initial={
          isRoaming
            ? { x: '-72vw', y: '-38vh', scale: 1.35, rotate: -14, opacity: 1 }
            : false
        }
        animate={
          isRoaming
            ? {
                x: ['-72vw', '-46vw', '-18vw', '-32vw', '-8vw', '0vw'],
                y: ['-38vh', '-18vh', '-42vh', '-12vh', '-16vh', '0vh'],
                scale: [1.3, 1.4, 1.25, 1.35, 1.15, 1],
                rotate: [-14, 12, -10, 10, -5, 0],
              }
            : { x: 0, y: 0, scale: 1, rotate: 0 }
        }
        transition={
          isRoaming
            ? {
                duration: 3.6,
                times: [0, 0.22, 0.46, 0.68, 0.86, 1],
                ease: 'easeInOut',
              }
            : { type: 'spring', stiffness: 260, damping: 24 }
        }
        className="fixed bottom-5 right-5 z-50 rounded-full shadow-xl shadow-orange-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6B00]"
      >
        {open ? (
          <div className="w-14 h-14 rounded-full bg-[#FF6B00] hover:bg-[#EA580C] text-white border-2 border-white flex items-center justify-center">
            <X className="w-6 h-6" />
          </div>
        ) : (
          <div className="relative">
            {isRoaming && (
              <span
                aria-hidden="true"
                className="absolute -inset-2 rounded-full bg-[#FF6B00]/30 blur-md animate-pulse pointer-events-none"
              />
            )}
            <AadvikAiAvatar size={58} speaking={isSpeaking} listening={listening} level={speakingLevel} />
            <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
          </div>
        )}
      </motion.button>

      {open && (
        <div
          role="dialog"
          aria-label="Aadvik AI Voice Assistant"
          className="fixed z-50 inset-0 sm:inset-auto sm:bottom-24 sm:right-5 sm:w-[400px] sm:h-[620px] sm:max-h-[calc(100vh-120px)] bg-white sm:border sm:border-slate-200 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header with Live Animated Avatar */}
          <div className="px-4 py-3 bg-slate-950 text-white flex items-center justify-between shrink-0 gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <AadvikAiAvatar size={38} speaking={isSpeaking} listening={listening} level={speakingLevel} />
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight leading-tight flex items-center gap-1.5">
                  AADVIK AI <span className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-[#FF6B00] animate-ping' : 'bg-emerald-400'}`} />
                </p>
                <p className="text-[10px] text-slate-300 truncate">
                  {isSpeaking ? 'Speaking...' : listening ? 'Listening...' : `Voice & Chat · ${geminiConfigured ? 'Gemini Live' : 'Ready'}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {ttsSupported && (
                <button
                  onClick={() => { if (voiceReplyOn) stopSpeaking(); setVoiceReplyOn((v) => !v); }}
                  title={voiceReplyOn ? 'Voice replies ON for text too' : 'Text→Text, Mic→Voice'}
                  className={`p-1.5 rounded-lg transition-colors ${voiceReplyOn ? 'text-emerald-400 bg-white/10' : 'text-slate-400 hover:text-white'}`}
                >
                  {voiceReplyOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              )}
              <button onClick={resetChat} title="New conversation" className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => { stopSpeaking(); setOpen(false); }} title="Minimize" className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector Bar */}
          <div className="px-4 py-1.5 bg-slate-900 border-t border-white/10 flex items-center justify-between text-[11px] shrink-0">
            <span className="text-slate-400">Voice language:</span>
            <div className="flex items-center gap-1">
              {SPEECH_LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setSpeechLang(l.code)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    speechLang === l.code ? 'bg-[#FF6B00] text-white' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Lip-Synced Talking Stage (Appears while speaking!) */}
          {isSpeaking && (
            <div className="px-4 py-3 bg-orange-50/90 border-b border-orange-200 flex items-center gap-3.5 shrink-0">
              <AadvikAiAvatar size={64} speaking={true} level={speakingLevel} />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">Aadvik AI Speaking</p>
                <p className="text-xs text-slate-900 font-medium line-clamp-2 leading-snug mt-0.5">
                  {spokenCaption || '...'}
                </p>
              </div>
              <button onClick={stopSpeaking} title="Stop speaking" className="p-1.5 rounded-lg bg-white border border-orange-200 text-[#EA580C] hover:bg-orange-100 shrink-0">
                <VolumeX className="w-4 h-4" />
              </button>
            </div>
          )}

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
                    <Link to={m.link} onClick={() => setOpen(false)} className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold text-[#EA580C] hover:underline">
                      Open Page <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 px-1">
                  <span className="text-[10px] text-slate-400">{m.time}</span>
                  {m.role === 'assistant' && ttsSupported && (
                    <button
                      type="button"
                      onClick={() => (speakingId === m.id ? stopSpeaking() : speakText(m.id, m.content))}
                      className="text-[10px] font-semibold text-slate-500 hover:text-[#FF6B00] inline-flex items-center gap-0.5"
                    >
                      {speakingId === m.id ? <VolumeX className="w-3 h-3 text-[#FF6B00]" /> : <Volume2 className="w-3 h-3" />}
                      {speakingId === m.id ? 'Stop' : 'Listen'}
                    </button>
                  )}
                </div>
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
            {listening && (
              <div className="text-xs font-semibold text-[#EA580C] bg-orange-50 border border-orange-200 rounded-xl px-3.5 py-2 w-fit animate-pulse">
                Listening... speak now
              </div>
            )}
            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{errorMsg}</div>
            )}
            <div ref={endRef} />
          </div>

          {/* Footer Composer */}
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleListening}
              aria-label={listening ? 'Stop listening' : 'Speak message'}
              title={listening ? 'Stop listening' : 'Speak in any language'}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                listening
                  ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                  : 'bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-[#FF6B00] border-slate-200'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening...' : 'Type or tap mic...'}
              className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-[#FF6B00] focus:outline-none min-w-0"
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
