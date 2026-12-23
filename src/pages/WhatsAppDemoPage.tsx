import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bot,
  CalendarCheck,
  Check,
  CheckCheck,
  Inbox,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

type DemoMode =
  | 'ai'
  | 'lead'
  | 'booking'
  | 'order'
  | 'broadcast'
  | 'inbox'
  | 'reminders';

type IndustryKey = 'restaurant' | 'realestate' | 'clinic' | 'coaching';

interface ChatMsg {
  id: string;
  sender: 'customer' | 'bot' | 'agent' | 'system';
  text: string;
  time: string;
  tag?: string;
  buttons?: string[];
}

const INDUSTRIES: Record<
  IndustryKey,
  {
    name: string;
    label: string;
    greeting: string;
    quickPrompts: string[];
    knowledge: Record<string, string>;
    bookingItems: string[];
    sampleOrder: { id: string; item: string; total: string };
  }
> = {
  restaurant: {
    name: 'Cafe Chaiveda (Demo)',
    label: 'Restaurant & Cafe',
    greeting: 'Welcome to Cafe Chaiveda! Ask anything in English or Hindi — menu, table booking, timings, or delivery.',
    quickPrompts: ['Aaj ka timing kya hai?', 'Table book karna hai', 'Menu & prices bhejo', 'Talk to human'],
    knowledge: {
      timing: 'Hum daily 10:00 AM se 11:30 PM tak open hain (Saturday–Sunday midnight 12:30 AM tak).',
      menu: 'Popular items: Masala Chai ₹40, Cold Coffee ₹110, Paneer Tikka Sandwich ₹180, Wood-Fired Pizza ₹320. Full PDF menu link: menu.example.com',
      location: 'Main Road, Shankar Nagar, Raipur. Free valet parking available.',
      default: 'Dhanyavaad! Is sawal ke liye maine aapko details bhej di hain. Kya aap table book karna chahte hain ya kisi staff member se baat karni hai?',
    },
    bookingItems: ['Table for 2', 'Table for 4', 'Family / Group (6+)'],
    sampleOrder: { id: 'ORD-4821', item: '2x Cold Coffee, 1x Margherita Pizza', total: '₹540' },
  },
  realestate: {
    name: 'Apex Infra (Demo)',
    label: 'Real Estate',
    greeting: 'Welcome to Apex Infra! Check 2/3 BHK availability, pricing, brochure, or schedule a site visit in English or Hindi.',
    quickPrompts: ['3 BHK price kya hai?', 'Site visit book karni hai', 'Brochure bhejo', 'Talk to human'],
    knowledge: {
      timing: 'Sales office open daily 10:00 AM – 7:00 PM. Free cab pickup available for weekend site visits.',
      menu: '2 BHK starts from ₹42 Lakh, 3 BHK from ₹58 Lakh (RERA registered). Brochure PDF: brochure.example.com',
      location: 'VIP Road, Raipur — 10 mins from Airport.',
      default: 'Thanks for your enquiry! Would you like to receive the floor plan PDF or book a guided site visit?',
    },
    bookingItems: ['2 BHK Site Visit', '3 BHK Site Visit', 'Video Walkthrough'],
    sampleOrder: { id: 'BK-9032', item: 'Priority EOI Token — Tower B', total: '₹11,000' },
  },
  clinic: {
    name: 'CarePlus Clinic (Demo)',
    label: 'Hospital & Clinic',
    greeting: 'Hello from CarePlus Clinic! Book doctor appointments, check timings, or get lab report updates.',
    quickPrompts: ['Doctor timing kya hai?', 'Appointment book karni hai', 'Lab report status', 'Talk to human'],
    knowledge: {
      timing: 'OPD Timings: Mon–Sat, 9:30 AM – 2:00 PM & 5:00 PM – 8:30 PM.',
      menu: 'Consultation fee: General Physician ₹300, Specialist ₹600. Digital prescription sent after visit.',
      location: 'Civil Lines, Raipur. Emergency desk open 24/7.',
      default: 'For personal medical advice, I can connect you directly to our front-desk team right now.',
    },
    bookingItems: ['General Physician', 'Dental Checkup', 'Health Lab Test'],
    sampleOrder: { id: 'LAB-2104', item: 'Full Body Blood Panel', total: '₹1,499' },
  },
  coaching: {
    name: 'BrightPath Academy (Demo)',
    label: 'Coaching & Education',
    greeting: 'Hi from BrightPath Academy! Ask about batches, fees, demo classes, or scholarship tests.',
    quickPrompts: ['New batch kab start hai?', 'Fee structure batao', 'Demo class book karni hai', 'Talk to human'],
    knowledge: {
      timing: 'Morning batch: 7:00 AM – 10:00 AM. Evening batch: 4:00 PM – 7:00 PM.',
      menu: 'Foundation course: ₹24,000/yr, Crash course: ₹9,500. Installments available.',
      location: 'Pandri, Raipur & Live Online Hybrid mode.',
      default: 'Happy to help! Would you like to book a free demo class or speak with an admission counselor?',
    },
    bookingItems: ['Free Demo Class', '1-on-1 Counseling', 'Scholarship Test'],
    sampleOrder: { id: 'FEE-7715', item: 'Term 1 Tuition Fee Receipt', total: '₹8,000' },
  },
};

const MODES: { id: DemoMode; label: string; icon: any; short: string }[] = [
  { id: 'ai', label: 'AI Chatbot (HI/EN)', icon: Bot, short: 'Ask anything in Hindi or English' },
  { id: 'lead', label: 'Lead Capture', icon: Users, short: 'Auto-qualify & sync to CRM' },
  { id: 'booking', label: 'Bookings', icon: CalendarCheck, short: 'Pick slot & confirm instantly' },
  { id: 'order', label: 'Order Tracking', icon: ShoppingBag, short: 'Live status & e-receipt alerts' },
  { id: 'broadcast', label: 'Campaigns', icon: Send, short: 'Template broadcast simulator' },
  { id: 'inbox', label: 'Team Inbox', icon: Inbox, short: 'Bot → Human agent handover' },
  { id: 'reminders', label: 'Follow-ups', icon: Bell, short: 'Automated timed reminders' },
];

const nowTime = () =>
  new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

export const WhatsAppDemoPage: React.FC = () => {
  const [industry, setIndustry] = useState<IndustryKey>('restaurant');
  const [mode, setMode] = useState<DemoMode>('ai');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [leadStep, setLeadStep] = useState(0);
  const [leadData, setLeadData] = useState({ name: '', requirement: '', timeline: '', status: 'Waiting...' });
  const [orderStatus, setOrderStatus] = useState<'Placed' | 'Packed' | 'Out for Delivery' | 'Delivered'>('Placed');
  const [assignedAgent, setAssignedAgent] = useState<'AI Bot' | 'Rohan' | 'Priya' | 'Aman'>('AI Bot');
  const [internalNote, setInternalNote] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [campaignSegment, setCampaignSegment] = useState('All Opted-in Leads (420)');
  const [campaignSent, setCampaignSent] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const ind = INDUSTRIES[industry];

  useEffect(() => {
    document.title = 'Interactive WhatsApp Automation Demo — Aadvik Solutions';
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const resetChatFor = (nextMode: DemoMode, nextIndKey: IndustryKey) => {
    const cur = INDUSTRIES[nextIndKey];
    setMode(nextMode);
    setLeadStep(0);
    setLeadData({ name: '', requirement: '', timeline: '', status: 'In conversation...' });
    setCampaignSent(false);
    setAssignedAgent(nextMode === 'inbox' ? 'Rohan' : 'AI Bot');

    if (nextMode === 'ai') {
      setMessages([
        { id: 'm1', sender: 'bot', text: cur.greeting, time: nowTime(), tag: 'AI Assistant', buttons: cur.quickPrompts },
      ]);
    } else if (nextMode === 'lead') {
      setMessages([
        { id: 'l1', sender: 'bot', text: `Hi! Thanks for contacting ${cur.name}. May I know your good name so I can assist you better?`, time: nowTime(), tag: 'Lead Qualifier · Step 1/3' },
      ]);
    } else if (nextMode === 'booking') {
      setMessages([
        { id: 'b1', sender: 'bot', text: `Let's schedule your booking at ${cur.name}. What would you like to book?`, time: nowTime(), tag: 'Booking Flow', buttons: cur.bookingItems },
      ]);
    } else if (nextMode === 'order') {
      setOrderStatus('Placed');
      setMessages([
        {
          id: 'o1',
          sender: 'bot',
          text: `Order Confirmed: ${cur.sampleOrder.id}\nItems: ${cur.sampleOrder.item}\nTotal: ${cur.sampleOrder.total}`,
          time: nowTime(),
          tag: 'Cloud API Alert',
          buttons: ['Track Status', 'Send Invoice PDF', 'Need Help'],
        },
      ]);
    } else if (nextMode === 'broadcast') {
      setMessages([
        {
          id: 'bc1',
          sender: 'system',
          text: 'Choose an opted-in audience segment on the left and click "Send Test Broadcast" to preview a Meta-approved template message.',
          time: nowTime(),
        },
      ]);
    } else if (nextMode === 'inbox') {
      setMessages([
        { id: 'in1', sender: 'customer', text: 'Hi, I need a bulk quote for our corporate event next month.', time: nowTime() },
        { id: 'in2', sender: 'bot', text: 'High-value enquiry detected. Pausing automation and handing over to your shared team inbox.', time: nowTime(), tag: 'Auto Handover' },
        { id: 'in3', sender: 'agent', text: 'Hello! Rohan here from the team. Happy to prepare a custom proposal — how many guests are expected?', time: nowTime(), tag: 'Agent: Rohan' },
      ]);
    } else if (nextMode === 'reminders') {
      setMessages([
        {
          id: 'r1',
          sender: 'system',
          text: 'Click any automated reminder trigger on the left to preview how follow-ups are delivered on WhatsApp.',
          time: nowTime(),
        },
      ]);
    }
  };

  useEffect(() => {
    resetChatFor(mode, industry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [industry]);

  const pushMsg = (msg: Omit<ChatMsg, 'id' | 'time'>) => {
    setMessages((prev) => [...prev, { ...msg, id: `${Date.now()}-${Math.random()}`, time: nowTime() }]);
  };

  const handleUserMessage = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setInput('');
    pushMsg({ sender: 'customer', text });

    const lower = text.toLowerCase();

    if (mode === 'inbox') {
      setTimeout(() => {
        pushMsg({
          sender: 'agent',
          text: `Got it! (${assignedAgent} replied manually from Shared Team Inbox.) We'll send the updated quote shortly.`,
          tag: `Agent: ${assignedAgent}`,
        });
      }, 350);
      return;
    }

    if (mode === 'lead') {
      setTimeout(() => {
        if (leadStep === 0) {
          setLeadData((d) => ({ ...d, name: text, status: 'Capturing requirement...' }));
          setLeadStep(1);
          pushMsg({ sender: 'bot', text: `Nice to meet you, ${text}! What specific requirement are you looking for?`, tag: 'Lead Qualifier · Step 2/3' });
        } else if (leadStep === 1) {
          setLeadData((d) => ({ ...d, requirement: text, status: 'Confirming timeline...' }));
          setLeadStep(2);
          pushMsg({
            sender: 'bot',
            text: 'Got it. When would you like to get started?',
            tag: 'Lead Qualifier · Step 3/3',
            buttons: ['Immediately', 'This Week', 'Next Month'],
          });
        } else {
          setLeadData((d) => ({ ...d, timeline: text, status: 'Synced to CRM' }));
          setLeadStep(3);
          pushMsg({
            sender: 'bot',
            text: `Thank you! Your enquiry is saved and assigned to our team. We will contact you shortly.`,
            tag: 'CRM Synced',
          });
        }
      }, 350);
      return;
    }

    if (mode === 'booking') {
      setTimeout(() => {
        if (['11:00 AM', '02:00 PM', '06:30 PM', '08:00 PM'].includes(text)) {
          pushMsg({
            sender: 'bot',
            text: `Booking Confirmed!\nSlot: Tomorrow at ${text}\nConfirmation & reminder alert scheduled via Official WhatsApp API.`,
            tag: 'Confirmed',
          });
        } else {
          pushMsg({
            sender: 'bot',
            text: `Great choice: "${text}". Please select your preferred time slot:`,
            tag: 'Booking Flow',
            buttons: ['11:00 AM', '02:00 PM', '06:30 PM', '08:00 PM'],
          });
        }
      }, 320);
      return;
    }

    if (mode === 'order') {
      setTimeout(() => {
        if (lower.includes('track')) {
          const next = orderStatus === 'Placed' ? 'Packed' : orderStatus === 'Packed' ? 'Out for Delivery' : 'Delivered';
          setOrderStatus(next);
          pushMsg({
            sender: 'bot',
            text: `Live Update for ${ind.sampleOrder.id}: Status is now "${next}".`,
            tag: 'Order Status',
            buttons: ['Track Status', 'Send Invoice PDF'],
          });
        } else if (lower.includes('invoice')) {
          pushMsg({
            sender: 'bot',
            text: `E-Invoice PDF generated for ${ind.sampleOrder.id} (${ind.sampleOrder.total}). Sent securely via Cloud API document template.`,
            tag: 'Invoice Sent',
          });
        } else {
          pushMsg({
            sender: 'bot',
            text: 'Connecting you to order support executive right away.',
            tag: 'Human Handover',
          });
        }
      }, 300);
      return;
    }

    // Default AI Chatbot mode (Hindi + English)
    setTimeout(() => {
      if (lower.includes('human') || lower.includes('agent') || lower.includes('staff')) {
        pushMsg({ sender: 'bot', text: 'Bilkul! Main aapki chat hamare executive ko transfer kar raha hoon. 1 minute mein reply aayega.', tag: 'Human Handover' });
      } else if (lower.includes('time') || lower.includes('timing') || lower.includes('open') || lower.includes('kab')) {
        pushMsg({ sender: 'bot', text: ind.knowledge.timing, tag: 'AI Reply · KB' });
      } else if (lower.includes('menu') || lower.includes('price') || lower.includes('fee') || lower.includes('cost') || lower.includes('brochure')) {
        pushMsg({ sender: 'bot', text: ind.knowledge.menu, tag: 'AI Reply · KB' });
      } else if (lower.includes('where') || lower.includes('address') || lower.includes('location') || lower.includes('kaha')) {
        pushMsg({ sender: 'bot', text: ind.knowledge.location, tag: 'AI Reply · KB' });
      } else if (lower.includes('book') || lower.includes('visit') || lower.includes('appointment') || lower.includes('demo')) {
        pushMsg({ sender: 'bot', text: 'Sure! Click a slot below to simulate instant booking:', tag: 'Booking Trigger', buttons: ind.bookingItems });
      } else {
        pushMsg({ sender: 'bot', text: ind.knowledge.default, tag: 'AI Assistant', buttons: ['Talk to human'] });
      }
    }, 380);
  };

  const triggerReminder = (label: string, bodyText: string) => {
    pushMsg({ sender: 'bot', text: bodyText, tag: `Auto Reminder · ${label}` });
  };

  const sendBroadcast = () => {
    setCampaignSent(true);
    pushMsg({
      sender: 'bot',
      text: `Namaste! Special update from ${ind.name}: Book or enquire this week and get priority assistance. Reply YES to opt in for details. (Reply STOP to unsubscribe)`,
      tag: `Template Broadcast · ${campaignSegment}`,
      buttons: ['YES, Share Details'],
    });
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen pt-24 pb-14 px-4">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/services/whatsapp-automation" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#FF6B00] mb-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to WhatsApp API &amp; Automation
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Interactive WhatsApp Automation Demo Lab
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Try every WhatsApp Business API service live in a safe, simulated sandbox.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Official Cloud API Simulator
            </span>
            <Button to="/services/whatsapp-automation#consultation-form" size="sm" variant="primary">
              Get This For My Business
            </Button>
          </div>
        </div>

        {/* Industry Selector */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-xl p-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">Demo Business:</span>
          {(Object.keys(INDUSTRIES) as IndustryKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setIndustry(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                industry === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {INDUSTRIES[key].label}
            </button>
          ))}
        </div>

        {/* Main 3-Column Interactive Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Service Mode Selector */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-1 pb-2">
              Try Services
            </p>
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => resetChatFor(m.id, industry)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-start gap-2.5 ${
                    active ? 'bg-orange-50 border border-[#FF6B00]/40 text-slate-950' : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                  }`}
                >
                  <m.icon className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-[#FF6B00]' : 'text-slate-400'}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">{m.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{m.short}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Realistic WhatsApp Phone Simulator */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden h-[560px]">
            {/* WhatsApp Header */}
            <div className="px-4 py-3 bg-[#075E54] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight flex items-center gap-1">
                    {ind.name}
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                  </p>
                  <p className="text-[10px] text-emerald-100">
                    {mode === 'inbox' ? `Handled by: ${assignedAgent}` : 'Official Business Account · Automated'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => resetChatFor(mode, industry)}
                title="Reset conversation"
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EFEAE2]">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'customer' ? 'items-end' : m.sender === 'system' ? 'items-center' : 'items-start'}`}>
                  {m.sender === 'system' ? (
                    <div className="max-w-[90%] px-3 py-2 rounded-lg bg-white/85 text-[11px] text-slate-600 text-center border border-slate-200/80">
                      {m.text}
                    </div>
                  ) : (
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 shadow-sm text-xs whitespace-pre-line ${
                        m.sender === 'customer'
                          ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-sm'
                          : m.sender === 'agent'
                          ? 'bg-orange-50 border border-orange-200 text-slate-900 rounded-tl-sm'
                          : 'bg-white text-slate-900 rounded-tl-sm'
                      }`}
                    >
                      {m.tag && (
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                          {m.tag}
                        </span>
                      )}
                      <p className="leading-relaxed">{m.text}</p>
                      <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                        {m.time}
                        {m.sender === 'customer' && <CheckCheck className="w-3 h-3 text-sky-500" />}
                      </span>
                    </div>
                  )}

                  {m.buttons && m.buttons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5 max-w-[90%]">
                      {m.buttons.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => handleUserMessage(b)}
                          className="px-3 py-1.5 rounded-full bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF6B00] text-[11px] font-semibold text-slate-800 shadow-xs transition-colors"
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUserMessage(input);
              }}
              className="p-2.5 bg-[#F0F2F5] border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type message in English or Hindi..."
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-full bg-white border border-slate-200 focus:border-[#FF6B00] focus:outline-none"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-[#075E54] hover:bg-[#064c44] text-white flex items-center justify-center shrink-0 transition-colors"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right: Live Control / CRM / Stats Panel */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {mode === 'lead' && (
                <>
                  <h2 className="text-sm font-bold text-slate-900">Live CRM Lead Record</h2>
                  <div className="space-y-2.5 text-xs bg-[#FAFAFA] border border-slate-200 rounded-xl p-4">
                    <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-bold text-[#EA580C]">{leadData.status}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="font-semibold text-slate-900">{leadData.name || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Requirement</span><span className="font-semibold text-slate-900 text-right max-w-[180px] truncate">{leadData.requirement || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Timeline</span><span className="font-semibold text-slate-900">{leadData.timeline || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Source</span><span className="font-semibold text-slate-900">WhatsApp Cloud API</span></div>
                  </div>
                  <p className="text-xs text-slate-500">Reply to the 3 questions in the chat to watch this CRM record populate live.</p>
                </>
              )}

              {mode === 'order' && (
                <>
                  <h2 className="text-sm font-bold text-slate-900">Order Lifecycle Simulator</h2>
                  <div className="space-y-2">
                    {(['Placed', 'Packed', 'Out for Delivery', 'Delivered'] as const).map((step) => {
                      const done = ['Placed', 'Packed', 'Out for Delivery', 'Delivered'].indexOf(orderStatus) >= ['Placed', 'Packed', 'Out for Delivery', 'Delivered'].indexOf(step);
                      return (
                        <div key={step} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-semibold ${done ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                          <Check className="w-4 h-4" /> {step}
                        </div>
                      );
                    })}
                  </div>
                  <Button size="sm" variant="outline" className="w-full" onClick={() => handleUserMessage('Track Status')}>
                    Trigger Next Status Notification
                  </Button>
                </>
              )}

              {mode === 'broadcast' && (
                <>
                  <h2 className="text-sm font-bold text-slate-900">Campaign Broadcast Preview</h2>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Opted-in Audience Segment</label>
                    <select value={campaignSegment} onChange={(e) => setCampaignSegment(e.target.value)} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                      <option>All Opted-in Leads (420)</option>
                      <option>Repeat Customers (185)</option>
                      <option>Recent Enquiries - 7 Days (64)</option>
                    </select>
                  </div>
                  <Button variant="primary" size="sm" className="w-full" onClick={sendBroadcast}>
                    <Send className="w-3.5 h-3.5" /> Send Test Broadcast
                  </Button>
                  {campaignSent && (
                    <div className="grid grid-cols-3 gap-2 text-center pt-2">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200"><p className="text-base font-bold text-slate-900">98%</p><p className="text-[10px] text-slate-500">Delivered</p></div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200"><p className="text-base font-bold text-emerald-700">79%</p><p className="text-[10px] text-slate-500">Read</p></div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200"><p className="text-base font-bold text-[#EA580C]">24%</p><p className="text-[10px] text-slate-500">Replied</p></div>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500">Uses Meta-approved templates &amp; opt-in lists only (simulated metrics).</p>
                </>
              )}

              {mode === 'inbox' && (
                <>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#FF6B00]" /> Assign Team Agent
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {(['AI Bot', 'Rohan', 'Priya', 'Aman'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => {
                          setAssignedAgent(a);
                          pushMsg({ sender: 'system', text: `Chat reassigned to ${a}.` });
                        }}
                        className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                          assignedAgent === a ? 'border-[#FF6B00] bg-orange-50 text-slate-900' : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-semibold text-slate-600">Internal Team Note (Private)</label>
                    <div className="flex gap-1.5">
                      <input
                        value={internalNote}
                        onChange={(e) => setInternalNote(e.target.value)}
                        placeholder="Add note for team..."
                        className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!internalNote.trim()) return;
                          setNotes((n) => [internalNote.trim(), ...n]);
                          setInternalNote('');
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    {notes.map((n, i) => (
                      <div key={i} className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                        {n}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {mode === 'reminders' && (
                <>
                  <h2 className="text-sm font-bold text-slate-900">Trigger Automated Reminders</h2>
                  <div className="space-y-2">
                    {[
                      ['Quote Follow-up', `Hi! Just checking in on the quotation we shared from ${ind.name}. Reply YES if you'd like any revision.`],
                      ['Appointment Reminder', `Reminder: Your scheduled visit with ${ind.name} is tomorrow at 11:00 AM. Reply R to reschedule.`],
                      ['Payment Due Alert', `Friendly reminder from ${ind.name}: Invoice #INV-2041 is due in 2 days. Reply LINK for payment options.`],
                      ['Feedback Request', `Thank you for choosing ${ind.name}! Please rate your experience from 1 to 5.`],
                    ].map(([label, msg]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => triggerReminder(label, msg)}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#FF6B00] hover:bg-orange-50/40 text-xs font-semibold text-slate-800 flex items-center justify-between"
                      >
                        <span>{label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#FF6B00]" />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {(mode === 'ai' || mode === 'booking') && (
                <>
                  <h2 className="text-sm font-bold text-slate-900">Try Quick Actions</h2>
                  <div className="space-y-2">
                    {(mode === 'ai' ? ind.quickPrompts : ind.bookingItems).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleUserMessage(p)}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#FF6B00] hover:bg-orange-50/40 text-xs font-semibold text-slate-800 flex items-center justify-between"
                      >
                        <span>{p}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#FF6B00]" />
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    All responses here are simulated in your browser using sample data for {ind.label}.
                  </p>
                </>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-[11px] text-slate-500">
                Want this connected to your real official Meta WhatsApp Business number &amp; CRM?
              </p>
              <Button to="/services/whatsapp-automation#consultation-form" variant="primary" size="sm" className="w-full">
                Request Free Setup Consultation <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
