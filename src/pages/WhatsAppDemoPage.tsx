import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  MessageSquareText,
  CheckCheck,
  Code2,
  Copy,
  FileText,
  Inbox,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Users,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Button } from '../components/ui/Button';

type ConsoleTab =
  | 'dashboard'
  | 'chat'
  | 'campaigns'
  | 'templates'
  | 'contacts'
  | 'bots'
  | 'team'
  | 'api'
  | 'settings';

interface Contact {
  id: string;
  name: string;
  phone: string;
  group: string;
  tags: string[];
  optIn: boolean;
  lastSeen: string;
}

interface Message {
  id: string;
  sender: 'customer' | 'agent' | 'bot';
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  contactId: string;
  name: string;
  phone: string;
  tag: string;
  agent: string;
  botActive: boolean;
  unread: number;
  messages: Message[];
  notes: string[];
}

interface Campaign {
  id: string;
  name: string;
  template: string;
  group: string;
  status: 'Completed' | 'Scheduled' | 'Sending';
  sent: number;
  delivered: number;
  read: number;
  replied: number;
  date: string;
}

interface Template {
  id: string;
  name: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  language: string;
  status: 'APPROVED' | 'PENDING';
  body: string;
}

interface BotRule {
  id: string;
  trigger: string;
  matchType: 'Contains' | 'Exact';
  reply: string;
  hits: number;
  active: boolean;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Sales' | 'Support';
  status: 'Online' | 'Away';
  assignedChats: number;
}

const CHART_DATA = [
  { day: 'Mon', sent: 420, delivered: 412, read: 325 },
  { day: 'Tue', sent: 580, delivered: 568, read: 446 },
  { day: 'Wed', sent: 510, delivered: 498, read: 392 },
  { day: 'Thu', sent: 690, delivered: 679, read: 540 },
  { day: 'Fri', sent: 760, delivered: 748, read: 615 },
  { day: 'Sat', sent: 640, delivered: 632, read: 510 },
  { day: 'Sun', sent: 480, delivered: 472, read: 378 },
];

const INITIAL_CONTACTS: Contact[] = [
  { id: 'c1', name: 'Rahul Verma', phone: '+91 98261 44120', group: 'Hot Leads', tags: ['Cafe', 'Booking'], optIn: true, lastSeen: '2 mins ago' },
  { id: 'c2', name: 'Priya Sharma', phone: '+91 94252 33198', group: 'VIP Customers', tags: ['Repeat', 'Raipur'], optIn: true, lastSeen: '18 mins ago' },
  { id: 'c3', name: 'Ankit Agrawal', phone: '+91 98930 77612', group: 'Hot Leads', tags: ['Bulk Order'], optIn: true, lastSeen: '1 hr ago' },
  { id: 'c4', name: 'Sneha Patel', phone: '+91 93001 55210', group: 'Recent Enquiries', tags: ['Demo'], optIn: true, lastSeen: '3 hrs ago' },
  { id: 'c5', name: 'Vikram Singh', phone: '+91 97550 88234', group: 'VIP Customers', tags: ['Wholesale'], optIn: true, lastSeen: 'Yesterday' },
];

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'cv1',
    contactId: 'c1',
    name: 'Rahul Verma',
    phone: '+91 98261 44120',
    tag: 'Booking',
    agent: 'Rohan Mehta',
    botActive: true,
    unread: 2,
    messages: [
      { id: 'm1', sender: 'customer', text: 'Hi, Saturday 8 PM ke liye table available hai kya? 6 log.', time: '11:40 AM' },
      { id: 'm2', sender: 'bot', text: 'Ji bilkul! Saturday 8:00 PM par 6 guests ke liye table available hai. Confirm karne ke liye apna naam share karein.', time: '11:40 AM' },
      { id: 'm3', sender: 'customer', text: 'Rahul Verma. Confirm kar dijiye.', time: '11:41 AM' },
    ],
    notes: ['Prefers rooftop seating.'],
  },
  {
    id: 'cv2',
    contactId: 'c2',
    name: 'Priya Sharma',
    phone: '+91 94252 33198',
    tag: 'Support',
    agent: 'Priya Nair',
    botActive: false,
    unread: 0,
    messages: [
      { id: 'p1', sender: 'customer', text: 'Please share the invoice PDF for order #ORD-4821.', time: '10:15 AM' },
      { id: 'p2', sender: 'agent', text: 'Shared! Please let us know if you need GST number updated.', time: '10:17 AM' },
    ],
    notes: ['VIP repeat buyer.'],
  },
  {
    id: 'cv3',
    contactId: 'c3',
    name: 'Ankit Agrawal',
    phone: '+91 98930 77612',
    tag: 'Hot Lead',
    agent: 'AI Bot',
    botActive: true,
    unread: 1,
    messages: [
      { id: 'a1', sender: 'customer', text: 'Bulk corporate catering quote chahiye 120 guests ke liye.', time: '09:50 AM' },
      { id: 'a2', sender: 'bot', text: 'Thanks Ankit! I have notified our sales executive to send you a custom corporate proposal.', time: '09:50 AM' },
    ],
    notes: [],
  },
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  { id: 'cmp1', name: 'Weekend Table Offer', template: 'weekend_offer_hi', group: 'VIP Customers', status: 'Completed', sent: 420, delivered: 412, read: 334, replied: 92, date: '20 Dec 2026' },
  { id: 'cmp2', name: 'New Enquiry Follow-up', template: 'enquiry_followup', group: 'Hot Leads', status: 'Completed', sent: 185, delivered: 181, read: 149, replied: 48, date: '18 Dec 2026' },
  { id: 'cmp3', name: 'Order Feedback Survey', template: 'feedback_request', group: 'Recent Enquiries', status: 'Scheduled', sent: 260, delivered: 0, read: 0, replied: 0, date: '25 Dec 2026' },
];

const INITIAL_TEMPLATES: Template[] = [
  { id: 'tpl1', name: 'weekend_offer_hi', category: 'MARKETING', language: 'en_IN', status: 'APPROVED', body: 'Namaste {{1}}! This weekend enjoy priority booking and special combo menus. Reply BOOK to reserve your slot. Reply STOP to opt out.' },
  { id: 'tpl2', name: 'order_confirmation', category: 'UTILITY', language: 'en', status: 'APPROVED', body: 'Hi {{1}}, your order {{2}} for {{3}} is confirmed. We will notify you once it is dispatched.' },
  { id: 'tpl3', name: 'appointment_reminder', category: 'UTILITY', language: 'en_IN', status: 'APPROVED', body: 'Reminder: Your appointment with {{1}} is scheduled for {{2}} at {{3}}. Reply R to reschedule.' },
  { id: 'tpl4', name: 'enquiry_followup', category: 'MARKETING', language: 'en', status: 'PENDING', body: 'Hello {{1}}, checking in on your recent enquiry. Would you like a quick call or brochure?' },
];

const INITIAL_BOTS: BotRule[] = [
  { id: 'b1', trigger: 'price, rate, menu, fee', matchType: 'Contains', reply: 'Here is our latest catalog & pricing link: catalog.example.com. Reply HUMAN to chat with an executive.', hits: 318, active: true },
  { id: 'b2', trigger: 'timing, open, kab', matchType: 'Contains', reply: 'We are open Mon–Sun, 10:00 AM to 10:30 PM. Let us know when you plan to visit!', hits: 204, active: true },
  { id: 'b3', trigger: 'location, address, map', matchType: 'Contains', reply: 'Find us at Main Road, Raipur. Google Maps pin: maps.example.com/aadvik', hits: 147, active: true },
  { id: 'b4', trigger: 'book, appointment', matchType: 'Contains', reply: 'Great! Share your preferred date & number of guests/members to reserve instantly.', hits: 289, active: true },
];

const INITIAL_AGENTS: Agent[] = [
  { id: 'ag1', name: 'Rohan Mehta', email: 'rohan@aadvik.solutions', role: 'Admin', status: 'Online', assignedChats: 6 },
  { id: 'ag2', name: 'Priya Nair', email: 'priya@aadvik.solutions', role: 'Support', status: 'Online', assignedChats: 4 },
  { id: 'ag3', name: 'Aman Verma', email: 'aman@aadvik.solutions', role: 'Sales', status: 'Away', assignedChats: 2 },
];

const nowTime = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

export const WhatsAppDemoPage: React.FC = () => {
  const [tab, setTab] = useState<ConsoleTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>('cv1');
  const [chatInput, setChatInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [newCamp, setNewCamp] = useState({ name: '', template: 'weekend_offer_hi', group: 'VIP Customers' });
  const [showCampForm, setShowCampForm] = useState(false);

  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [newTpl, setNewTpl] = useState({ name: '', category: 'UTILITY' as Template['category'], body: '' });
  const [showTplForm, setShowTplForm] = useState(false);

  const [newContact, setNewContact] = useState({ name: '', phone: '', group: 'Hot Leads' });
  const [contactSearch, setContactSearch] = useState('');

  const [bots, setBots] = useState<BotRule[]>(INITIAL_BOTS);
  const [newBot, setNewBot] = useState({ trigger: '', reply: '' });

  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', role: 'Support' as Agent['role'] });

  const [copied, setCopied] = useState('');
  const [showToken, setShowToken] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'WhatsApp Business API Vendor Console Demo — Aadvik Solutions';
  }, []);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  useEffect(() => {
    if (tab === 'chat') chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, tab]);

  const sendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeConv) return;
    const text = chatInput.trim();
    setChatInput('');
    setConversations((prev) =>
      prev.map((cv) =>
        cv.id === activeConv.id
          ? {
              ...cv,
              unread: 0,
              messages: [...cv.messages, { id: `m-${Date.now()}`, sender: 'agent', text, time: nowTime() }],
            }
          : cv
      )
    );
  };

  const simulateCustomerMsg = (text: string) => {
    if (!activeConv) return;
    setConversations((prev) =>
      prev.map((cv) => {
        if (cv.id !== activeConv.id) return cv;
        const nextMsgs: Message[] = [
          ...cv.messages,
          { id: `mc-${Date.now()}`, sender: 'customer', text, time: nowTime() },
        ];
        if (cv.botActive) {
          const hit = bots.find((b) =>
            b.active && b.trigger.split(',').some((kw) => text.toLowerCase().includes(kw.trim().toLowerCase()))
          );
          nextMsgs.push({
            id: `mb-${Date.now() + 1}`,
            sender: 'bot',
            text: hit ? hit.reply : 'Thanks for messaging! Our team has received your enquiry and will respond shortly.',
            time: nowTime(),
          });
        }
        return { ...cv, messages: nextMsgs };
      })
    );
  };

  const copyText = (label: string, val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(label);
    setTimeout(() => setCopied(''), 1800);
  };

  const totalSent = campaigns.reduce((a, c) => a + c.sent, 0) + 3400;
  const totalDelivered = campaigns.reduce((a, c) => a + c.delivered, 0) + 3320;
  const totalBotHits = bots.reduce((a, b) => a + b.hits, 0);

  const navItems: { id: ConsoleTab; label: string; icon: any; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'WhatsApp Chat', icon: MessageSquare, badge: conversations.reduce((a, c) => a + c.unread, 0) },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'bots', label: 'Bot Replies & AI', icon: MessageSquareText },
    { id: 'team', label: 'Team Members', icon: UserPlus },
    { id: 'api', label: 'API & Webhooks', icon: Code2 },
    { id: 'settings', label: 'Cloud API Setup', icon: Settings },
  ];

  const SidebarBody = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-extrabold text-slate-950 tracking-tight">
            Aadvik <span className="text-[#FF6B00]">WA Console</span>
          </p>
          <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Cloud API Demo
          </p>
        </div>
        <button className="lg:hidden p-1 text-slate-500" onClick={() => setMobileNavOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? 'bg-orange-50 text-[#EA580C] border border-orange-200/80'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className={`w-4 h-4 ${active ? 'text-[#FF6B00]' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {item.badge ? (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B00] text-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-2">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-600">
          <p className="font-bold text-slate-800">Interactive Sandbox</p>
          <p className="mt-0.5">All changes update live in your browser (no live messages sent).</p>
        </div>
        <Button to="/services/whatsapp-automation#consultation-form" variant="primary" size="sm" className="w-full text-xs">
          Get This Setup
        </Button>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F4F6F9] min-h-screen pt-20">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Open console menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Link to="/services/whatsapp-automation" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#FF6B00]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-xs sm:text-sm font-bold text-slate-900">Vendor Console Demo</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Official Meta Cloud API Preview
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto flex min-h-[calc(100vh-128px)]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 bg-white border-r border-slate-200">
          <SidebarBody />
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-64 bg-white h-full shadow-2xl border-r border-slate-200">
              <SidebarBody />
            </div>
            <div className="flex-1 bg-slate-900/40" onClick={() => setMobileNavOpen(false)} />
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 min-w-0">
          {/* 1. DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-950">Vendor Dashboard</h1>
                  <p className="text-xs text-slate-500">Live overview of your simulated WhatsApp Business Cloud API workspace.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setTab('chat')}>Open Live Chat</Button>
                  <Button size="sm" variant="primary" onClick={() => { setTab('campaigns'); setShowCampForm(true); }}>
                    <Plus className="w-3.5 h-3.5" /> New Campaign
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {[
                  ['Total Contacts', contacts.length, 'Opted-in'],
                  ['Campaigns', campaigns.length, 'Active/Done'],
                  ['Messages Sent', totalSent.toLocaleString('en-IN'), 'Demo stats'],
                  ['Delivered', totalDelivered.toLocaleString('en-IN'), '98% rate'],
                  ['Bot Replies', totalBotHits.toLocaleString('en-IN'), 'Automated'],
                  ['Team Agents', agents.length, `${agents.filter(a => a.status === 'Online').length} online`],
                ].map(([label, val, sub]) => (
                  <div key={label as string} className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                    <p className="font-display text-2xl font-bold text-slate-950 mt-1">{val}</p>
                    <p className="text-[10px] font-medium text-emerald-700 mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5">
                  <h2 className="text-sm font-bold text-slate-900 mb-4">Weekly Message Analytics (Demo Data)</h2>
                  <div className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={CHART_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                        <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="sent" name="Sent" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="delivered" name="Delivered" fill="#10B981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="read" name="Read" fill="#FF6B00" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-slate-900">WhatsApp API Health</h2>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between"><span className="text-slate-500">Connection</span><span className="font-bold text-emerald-700">Connected (Demo)</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Quality Rating</span><span className="font-bold text-emerald-700">HIGH (Green)</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Number</span><span className="font-semibold text-slate-800">+91 75664 45566</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Templates</span><span className="font-semibold text-slate-800">{templates.filter(t => t.status === 'APPROVED').length} Approved</span></div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
                    {[
                      ['Open Shared Team Inbox', 'chat'],
                      ['Create Broadcast Campaign', 'campaigns'],
                      ['Configure AI Bot Replies', 'bots'],
                      ['View API & Webhooks', 'api'],
                    ].map(([label, target]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setTab(target as ConsoleTab)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-[#FF6B00]/40 text-xs font-semibold text-slate-800 transition-colors"
                      >
                        {label} →
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. WHATSAPP LIVE CHAT */}
          {tab === 'chat' && activeConv && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[600px]">
              {/* Left: Conversations */}
              <div className="lg:col-span-3 border-r border-slate-200 flex flex-col">
                <div className="p-3 border-b border-slate-200">
                  <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Inbox className="w-4 h-4 text-[#FF6B00]" /> Live Chats ({conversations.length})
                  </p>
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {conversations.map((cv) => (
                    <button
                      key={cv.id}
                      type="button"
                      onClick={() => {
                        setActiveConvId(cv.id);
                        setConversations((prev) => prev.map((x) => (x.id === cv.id ? { ...x, unread: 0 } : x)));
                      }}
                      className={`w-full text-left p-3.5 transition-colors ${cv.id === activeConv.id ? 'bg-orange-50/70' : 'hover:bg-slate-50'}`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-900">{cv.name}</span>
                        {cv.unread > 0 && <span className="px-1.5 py-0.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-bold">{cv.unread}</span>}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{cv.messages[cv.messages.length - 1]?.text}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">{cv.tag}</span>
                        <span className="text-[10px] text-slate-400">{cv.agent}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Center: Thread */}
              <div className="lg:col-span-6 flex flex-col bg-[#EFEAE2] min-w-0">
                <div className="px-4 py-3 bg-[#075E54] text-white flex items-center justify-between shrink-0">
                  <div>
                    <p className="text-sm font-bold">{activeConv.name}</p>
                    <p className="text-[10px] text-emerald-100">{activeConv.phone} · {activeConv.botActive ? 'AI Bot Active' : `Manual: ${activeConv.agent}`}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConversations((prev) =>
                        prev.map((x) => (x.id === activeConv.id ? { ...x, botActive: !x.botActive } : x))
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      activeConv.botActive ? 'bg-emerald-400 text-slate-950' : 'bg-white/20 text-white'
                    }`}
                  >
                    {activeConv.botActive ? 'Bot: ON' : 'Bot: PAUSED'}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                  {activeConv.messages.map((m) => (
                    <div key={m.id} className={`flex flex-col ${m.sender === 'customer' ? 'items-start' : 'items-end'}`}>
                      <div className={`max-w-[82%] px-3.5 py-2 rounded-xl text-xs shadow-xs ${m.sender === 'customer' ? 'bg-white text-slate-900 rounded-tl-sm' : m.sender === 'bot' ? 'bg-orange-50 border border-orange-200 text-slate-900 rounded-tr-sm' : 'bg-[#D9FDD3] text-slate-900 rounded-tr-sm'}`}>
                        {m.sender === 'bot' && <span className="block text-[9px] font-bold uppercase text-[#EA580C] mb-0.5">AI Auto-Reply</span>}
                        <p>{m.text}</p>
                        <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                          {m.time} {m.sender !== 'customer' && <CheckCheck className="w-3 h-3 text-sky-500" />}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="px-3 py-1.5 bg-[#F0F2F5] border-t border-slate-200 flex gap-1.5 overflow-x-auto">
                  <span className="text-[10px] text-slate-500 font-semibold self-center shrink-0">Simulate buyer:</span>
                  {['What is your price?', 'Timing kya hai?', 'Book appointment'].map((t) => (
                    <button key={t} type="button" onClick={() => simulateCustomerMsg(t)} className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-700 hover:border-[#FF6B00] shrink-0">
                      {t}
                    </button>
                  ))}
                </div>

                <form onSubmit={sendChatMessage} className="p-2.5 bg-[#F0F2F5] border-t border-slate-200 flex gap-2">
                  <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Reply as agent..." className="flex-1 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#FF6B00]" />
                  <button type="submit" className="w-9 h-9 rounded-full bg-[#075E54] text-white flex items-center justify-center shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Right: Contact & Agent Panel */}
              <div className="lg:col-span-3 border-l border-slate-200 p-4 space-y-4 overflow-y-auto">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400">Assign Agent</p>
                  <select
                    value={activeConv.agent}
                    onChange={(e) => setConversations((prev) => prev.map((x) => (x.id === activeConv.id ? { ...x, agent: e.target.value } : x)))}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="AI Bot">AI Bot</option>
                    {agents.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Internal Notes</p>
                  <div className="flex gap-1.5">
                    <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add private note..." className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300" />
                    <Button size="sm" variant="outline" onClick={() => {
                      if (!noteInput.trim()) return;
                      setConversations((prev) => prev.map((x) => (x.id === activeConv.id ? { ...x, notes: [noteInput.trim(), ...x.notes] } : x)));
                      setNoteInput('');
                    }}>Add</Button>
                  </div>
                  {activeConv.notes.map((n, i) => (
                    <div key={i} className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">{n}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. CAMPAIGNS */}
          {tab === 'campaigns' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold text-slate-950">Broadcast Campaigns</h1>
                <Button size="sm" variant="primary" onClick={() => setShowCampForm(!showCampForm)}>
                  <Plus className="w-3.5 h-3.5" /> New Campaign
                </Button>
              </div>
              {showCampForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCamp.name.trim()) return;
                    const count = Math.floor(Math.random() * 180 + 80);
                    setCampaigns((prev) => [
                      {
                        id: `cmp-${Date.now()}`,
                        name: newCamp.name.trim(),
                        template: newCamp.template,
                        group: newCamp.group,
                        status: 'Completed',
                        sent: count,
                        delivered: Math.round(count * 0.98),
                        read: Math.round(count * 0.78),
                        replied: Math.round(count * 0.21),
                        date: 'Today (Demo)',
                      },
                      ...prev,
                    ]);
                    setNewCamp({ name: '', template: 'weekend_offer_hi', group: 'VIP Customers' });
                    setShowCampForm(false);
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input required placeholder="Campaign name" value={newCamp.name} onChange={(e) => setNewCamp({ ...newCamp, name: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                  <select value={newCamp.template} onChange={(e) => setNewCamp({ ...newCamp, template: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                    {templates.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                  <select value={newCamp.group} onChange={(e) => setNewCamp({ ...newCamp, group: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                    <option>VIP Customers</option>
                    <option>Hot Leads</option>
                    <option>Recent Enquiries</option>
                  </select>
                  <Button type="submit" size="sm" variant="primary">Launch Test Broadcast</Button>
                </form>
              )}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr><th className="p-3.5">Campaign</th><th className="p-3.5">Template</th><th className="p-3.5">Group</th><th className="p-3.5">Sent</th><th className="p-3.5">Delivered</th><th className="p-3.5">Read</th><th className="p-3.5">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {campaigns.map((c) => (
                      <tr key={c.id}>
                        <td className="p-3.5 font-bold text-slate-900">{c.name}<span className="block text-[10px] font-normal text-slate-400">{c.date}</span></td>
                        <td className="p-3.5 font-mono text-[11px]">{c.template}</td>
                        <td className="p-3.5">{c.group}</td>
                        <td className="p-3.5 font-semibold">{c.sent}</td>
                        <td className="p-3.5 text-emerald-700 font-semibold">{c.delivered}</td>
                        <td className="p-3.5 text-[#EA580C] font-semibold">{c.read}</td>
                        <td className="p-3.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. TEMPLATES */}
          {tab === 'templates' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold text-slate-950">Meta Message Templates</h1>
                <Button size="sm" variant="primary" onClick={() => setShowTplForm(!showTplForm)}>
                  <Plus className="w-3.5 h-3.5" /> Create Template
                </Button>
              </div>
              {showTplForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newTpl.name.trim() || !newTpl.body.trim()) return;
                    setTemplates((prev) => [{ id: `tpl-${Date.now()}`, name: newTpl.name.toLowerCase().replace(/\s+/g, '_'), category: newTpl.category, language: 'en', status: 'PENDING', body: newTpl.body }, ...prev]);
                    setNewTpl({ name: '', category: 'UTILITY', body: '' });
                    setShowTplForm(false);
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input required placeholder="template_name" value={newTpl.name} onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                    <select value={newTpl.category} onChange={(e) => setNewTpl({ ...newTpl, category: e.target.value as Template['category'] })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                      <option value="UTILITY">UTILITY</option>
                      <option value="MARKETING">MARKETING</option>
                      <option value="AUTHENTICATION">AUTHENTICATION</option>
                    </select>
                  </div>
                  <textarea required rows={2} placeholder="Message body with {{1}} variables..." value={newTpl.body} onChange={(e) => setNewTpl({ ...newTpl, body: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300" />
                  <Button type="submit" size="sm" variant="primary">Submit Template (Simulated)</Button>
                </form>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((t) => (
                  <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-xs font-bold text-slate-900">{t.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{t.status}</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400">{t.category} · {t.language}</p>
                    <div className="p-3 rounded-lg bg-[#EFEAE2] text-xs text-slate-800 leading-relaxed">{t.body}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. CONTACTS */}
          {tab === 'contacts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold text-slate-950">Contacts &amp; Phonebook</h1>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input value={contactSearch} onChange={(e) => setContactSearch(e.target.value)} placeholder="Search contacts..." className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white" />
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newContact.name.trim() || !newContact.phone.trim()) return;
                  setContacts((prev) => [{ id: `c-${Date.now()}`, name: newContact.name.trim(), phone: newContact.phone.trim(), group: newContact.group, tags: ['New'], optIn: true, lastSeen: 'Just now' }, ...prev]);
                  setNewContact({ name: '', phone: '', group: 'Hot Leads' });
                }}
                className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input required placeholder="Full name" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <input required placeholder="+91 98XXXXXXXX" value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <select value={newContact.group} onChange={(e) => setNewContact({ ...newContact, group: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                  <option>Hot Leads</option>
                  <option>VIP Customers</option>
                  <option>Recent Enquiries</option>
                </select>
                <Button type="submit" size="sm" variant="primary">Add Contact</Button>
              </form>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase">
                    <tr><th className="p-3.5">Name</th><th className="p-3.5">Phone</th><th className="p-3.5">Group</th><th className="p-3.5">Opt-in</th><th className="p-3.5">Last Active</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {contacts.filter((c) => c.name.toLowerCase().includes(contactSearch.toLowerCase()) || c.phone.includes(contactSearch)).map((c) => (
                      <tr key={c.id}>
                        <td className="p-3.5 font-bold text-slate-900">{c.name}</td>
                        <td className="p-3.5 font-mono text-[11px]">{c.phone}</td>
                        <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{c.group}</span></td>
                        <td className="p-3.5 text-emerald-700 font-bold">{c.optIn ? 'Yes' : 'No'}</td>
                        <td className="p-3.5 text-slate-500">{c.lastSeen}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. BOT REPLIES & AI */}
          {tab === 'bots' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-slate-950">Bot Replies &amp; AI Automation</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBot.trigger.trim() || !newBot.reply.trim()) return;
                  setBots((prev) => [{ id: `b-${Date.now()}`, trigger: newBot.trigger.trim(), matchType: 'Contains', reply: newBot.reply.trim(), hits: 0, active: true }, ...prev]);
                  setNewBot({ trigger: '', reply: '' });
                }}
                className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input required placeholder="Keywords (e.g. refund, warranty)" value={newBot.trigger} onChange={(e) => setNewBot({ ...newBot, trigger: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <input required placeholder="Automated reply message..." value={newBot.reply} onChange={(e) => setNewBot({ ...newBot, reply: e.target.value })} className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <Button type="submit" size="sm" variant="primary">Add Bot Rule</Button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bots.map((b) => (
                  <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#EA580C]">Triggers: {b.trigger}</span>
                      <button
                        type="button"
                        onClick={() => setBots((prev) => prev.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x)))}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${b.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                      >
                        {b.active ? 'ACTIVE' : 'PAUSED'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">{b.reply}</p>
                    <p className="text-[10px] text-slate-400">Match: {b.matchType} · {b.hits} automated replies</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. TEAM MEMBERS */}
          {tab === 'team' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-slate-950">Team Members &amp; Agents</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAgent.name.trim() || !newAgent.email.trim()) return;
                  setAgents((prev) => [...prev, { id: `ag-${Date.now()}`, name: newAgent.name.trim(), email: newAgent.email.trim(), role: newAgent.role, status: 'Online', assignedChats: 0 }]);
                  setNewAgent({ name: '', email: '', role: 'Support' });
                }}
                className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input required placeholder="Agent name" value={newAgent.name} onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <input required type="email" placeholder="agent@company.com" value={newAgent.email} onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
                <select value={newAgent.role} onChange={(e) => setNewAgent({ ...newAgent, role: e.target.value as Agent['role'] })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                  <option>Support</option>
                  <option>Sales</option>
                  <option>Admin</option>
                </select>
                <Button type="submit" size="sm" variant="primary">Invite Agent</Button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {agents.map((a) => (
                  <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex justify-between items-center">
                      <p className="font-bold text-slate-900 text-sm">{a.name}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${a.status === 'Online' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{a.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{a.email}</p>
                    <p className="text-[11px] font-semibold text-[#EA580C] mt-3">{a.role} · {a.assignedChats} active chats</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. API & WEBHOOKS */}
          {tab === 'api' && (
            <div className="space-y-4 max-w-3xl">
              <h1 className="font-display text-2xl font-bold text-slate-950">API &amp; Webhooks (Demo Credentials)</h1>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
                {[
                  ['Phone Number ID', '104928172635490'],
                  ['WhatsApp Business Account ID', '209834712309481'],
                  ['Webhook Callback URL', 'https://api.aadvik.solutions/webhooks/whatsapp-demo'],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase text-slate-400">{label}</p>
                      <p className="font-mono text-slate-900 truncate mt-0.5">{val}</p>
                    </div>
                    <button type="button" onClick={() => copyText(label, val)} className="px-2.5 py-1 rounded border border-slate-300 bg-white font-semibold flex items-center gap-1 shrink-0">
                      <Copy className="w-3 h-3" /> {copied === label ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Permanent Access Token (Placeholder)</p>
                    <p className="font-mono text-slate-900 truncate mt-0.5">{showToken ? 'DEMO_ONLY_META_CLOUD_API_TOKEN_NOT_LIVE' : '••••••••••••••••••••••••••••••••••••'}</p>
                  </div>
                  <button type="button" onClick={() => setShowToken(!showToken)} className="px-2.5 py-1 rounded border border-slate-300 bg-white font-semibold shrink-0">
                    {showToken ? 'Hide' : 'Reveal'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 9. CLOUD API SETUP */}
          {tab === 'settings' && (
            <div className="space-y-4 max-w-3xl">
              <h1 className="font-display text-2xl font-bold text-slate-950">Cloud API Setup &amp; Compliance</h1>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
                {[
                  ['Official Meta Embedded Signup', 'Ready for business-owned WABA connection'],
                  ['Meta Business Verification', 'Required for higher daily messaging limits'],
                  ['Approved Message Templates', 'Used for outbound notifications & opted-in broadcasts'],
                  ['Customer Opt-In Policy', 'Strict compliance — no unofficial WhatsApp Web automation'],
                ].map(([title, desc]) => (
                  <div key={title} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">{title}</p>
                      <p className="text-slate-600 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
                <Button to="/services/whatsapp-automation#consultation-form" variant="primary" size="sm">
                  Connect My Real WhatsApp Business Number
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
