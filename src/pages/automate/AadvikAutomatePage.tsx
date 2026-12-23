import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  ShieldCheck,
  Clock,
  Send,
  Layers,
} from 'lucide-react';
import { automateApi, DEFAULT_AUTOMATE_CATALOG } from '../../lib/automateApi';
import { Button } from '../../components/ui/Button';

const DEMO_SCENARIOS: Record<string, { label: string; welcome: string; menu: string[]; reply: Record<string, string> }> = {
  Restaurant: {
    label: 'Restaurant',
    welcome: 'Welcome to Spice Garden! How can we help you today?',
    menu: ['View Menu', 'Book Table', 'Order Status'],
    reply: {
      'View Menu': 'Popular items: Paneer Tikka ₹260, Dal Makhani ₹220, Cold Coffee ₹110. Full PDF sent.',
      'Book Table': 'Saturday 8 PM table slot is open! Reply with your name & guest count to confirm.',
      'Order Status': 'Your latest order #SG-204 is currently being packed and dispatches in 10 minutes.',
    },
  },
  'Real Estate': {
    label: 'Real Estate',
    welcome: 'Welcome to Apex Homes! Explore 2/3 BHK projects or schedule a site visit.',
    menu: ['2/3 BHK Pricing', 'Book Site Visit', 'Get Brochure'],
    reply: {
      '2/3 BHK Pricing': '2 BHK starts at ₹42L and 3 BHK at ₹58L (RERA registered).',
      'Book Site Visit': 'Free weekend site visit available! Share your preferred date & time.',
      'Get Brochure': 'Floor plan & project brochure PDF link shared securely via WhatsApp.',
    },
  },
  Education: {
    label: 'Education',
    welcome: 'Hello from BrightPath Academy! Ask about batches, fees, or demo classes.',
    menu: ['Batch Timings', 'Fee Structure', 'Book Demo Class'],
    reply: {
      'Batch Timings': 'Morning 7–10 AM & Evening 4–7 PM (Offline + Live Online).',
      'Fee Structure': 'Foundation ₹24,000/yr with easy installment options.',
      'Book Demo Class': 'Free demo class reserved! Our counselor will share the link shortly.',
    },
  },
  Healthcare: {
    label: 'Healthcare',
    welcome: 'Welcome to CarePlus Clinic. Book an appointment or check OPD timings.',
    menu: ['OPD Timings', 'Book Doctor', 'Lab Reports'],
    reply: {
      'OPD Timings': 'Mon–Sat: 9:30 AM – 2:00 PM and 5:00 PM – 8:30 PM.',
      'Book Doctor': 'General Physician & Specialist slots are open tomorrow. Share your preferred slot.',
      'Lab Reports': 'Enter your Lab ID and we will share your report status instantly.',
    },
  },
  Retail: {
    label: 'Retail',
    welcome: 'Hi from CityMart! Check product availability, offers, or your e-bill.',
    menu: ['Store Offers', 'Check Stock', 'Get E-Bill'],
    reply: {
      'Store Offers': 'Weekend festive offer is live on groceries & home essentials.',
      'Check Stock': 'Share the item name or photo and we will check live shelf availability.',
      'Get E-Bill': 'Your latest digital GST bill can be fetched using your registered mobile number.',
    },
  },
};

const FAQS = [
  { q: 'How does the 7-day / 1,000-message free trial work?', a: 'Your trial begins after onboarding and WhatsApp activation. You get 7 calendar days or 1,000 eligible messages (whichever comes first), with automatic alerts at 700 and 900 messages.' },
  { q: 'What happens when my trial ends?', a: 'Automated messaging pauses safely. All your contacts, chatbot flows, workflows, and conversation history stay 100% preserved and resume immediately after verified payment.' },
  { q: 'Are Meta conversation charges included in Aadvik Automate plans?', a: 'No. Aadvik subscription charges cover the platform, automation, and AI software. Official Meta WhatsApp conversation charges are separated clearly and billed at Meta’s official rates.' },
  { q: 'Do I need to share my personal Facebook/Meta password?', a: 'Never. Connections use official Meta Embedded Signup and token-based permissions so you keep full ownership of your WhatsApp Business Account.' },
];

export const AadvikAutomatePage: React.FC = () => {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<any>(DEFAULT_AUTOMATE_CATALOG);
  const [demoIndustry, setDemoIndustry] = useState('Restaurant');
  const [demoChat, setDemoChat] = useState<{ from: 'bot' | 'user'; text: string }[]>([]);

  const [selectionMode, setSelectionMode] = useState<'bundle' | 'custom'>('bundle');
  const [selectedBundle, setSelectedBundle] = useState<string>('ai-sales-engine');
  const [selectedServices, setSelectedServices] = useState<string[]>(['official-cloud-api', 'ai-chatbot', 'lead-generation']);
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const [quote, setQuote] = useState<any | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Aadvik Automate — Self-Service WhatsApp Automation Platform';
    automateApi.getCatalog().then(setCatalog).catch(() => {});
  }, []);

  useEffect(() => {
    const sc = DEMO_SCENARIOS[demoIndustry];
    setDemoChat([{ from: 'bot', text: sc.welcome }]);
  }, [demoIndustry]);

  useEffect(() => {
    automateApi
      .getQuote({
        bundle_slug: selectionMode === 'bundle' ? selectedBundle : null,
        service_slugs: selectionMode === 'custom' ? selectedServices : [],
        billing_cycle: cycle,
      })
      .then(setQuote)
      .catch(() => {});
  }, [selectionMode, selectedBundle, selectedServices, cycle]);

  const toggleSvc = (slug: string) => {
    setSelectionMode('custom');
    setSelectedServices((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleStartTrial = () => {
    const qs = new URLSearchParams({
      cycle,
      mode: selectionMode,
      bundle: selectionMode === 'bundle' ? selectedBundle : '',
      services: selectedServices.join(','),
    });
    navigate(`/aadvik-automate/onboarding?${qs.toString()}`);
  };

  const sc = DEMO_SCENARIOS[demoIndustry];

  return (
    <div className="bg-[#FAFAFA] text-slate-900 pt-20">
      {/* 1. HERO */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#EA580C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Aadvik Automate · Self-Service WhatsApp SaaS</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-slate-950 leading-[1.08]">
              Automate Conversations. <span className="text-[#FF6B00]">Capture Leads.</span> Grow Your Business.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Launch official Meta WhatsApp Business API, Hindi &amp; English AI chatbots, follow-ups, campaigns, and team inbox yourself — start with a <strong>7-day / 1,000-message free trial</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button variant="primary" size="lg" onClick={handleStartTrial}>
                Start 7-Day Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
              <a href="#live-demo" className="px-6 py-3.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-[#FF6B00] hover:text-[#EA580C] transition-colors">
                Try Interactive Demo
              </a>
              <Link to="/services/whatsapp-automation/demo" className="text-sm font-semibold text-slate-600 hover:text-[#EA580C] px-2">
                Open Full Vendor Console →
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 pt-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Official Meta Cloud API</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#FF6B00]" /> 7-Day or 1,000-Msg Trial</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Self-Service Onboarding</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT INTRO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { num: '01', title: 'Test & Choose Services', desc: 'Try the live demo without signing up. Pick a ready bundle or only the exact features your business needs.' },
            { num: '02', title: 'Onboard & Connect API', desc: 'Complete the 8-step guided wizard, add FAQs, and connect your business-owned Meta WhatsApp account.' },
            { num: '03', title: 'Trial, Track & Upgrade', desc: 'Use up to 1,000 messages or 7 days free with real-time usage alerts, then upgrade online anytime.' },
          ].map((s) => (
            <div key={s.num} className="bg-white border border-slate-200 rounded-2xl p-6">
              <span className="font-mono text-xs font-bold text-[#EA580C]">{s.num}</span>
              <h2 className="font-bold text-lg text-slate-900 mt-2">{s.title}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. INTERACTIVE DEMO (No Registration Required) */}
      <section id="live-demo" className="bg-white border-y border-slate-200 py-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Try Without Signing Up</p>
              <h2 className="font-display text-3xl font-bold text-slate-950 mt-1">Interactive Live Demo</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              Simulated Browser Demo (No real WhatsApp messages sent)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-bold text-slate-900">1. Pick a sample business:</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(DEMO_SCENARIOS).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDemoIndustry(key)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      demoIndustry === key ? 'bg-slate-900 text-white border-slate-900' : 'bg-[#FAFAFA] text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
              <p className="text-sm font-bold text-slate-900 pt-2">2. Tap an interactive option:</p>
              <div className="flex flex-wrap gap-2">
                {sc.menu.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setDemoChat((prev) => [
                        ...prev,
                        { from: 'user', text: item },
                        { from: 'bot', text: sc.reply[item] },
                      ]);
                    }}
                    className="px-3.5 py-2 rounded-lg border border-[#FF6B00]/50 bg-orange-50 hover:bg-orange-100 text-xs font-bold text-[#EA580C] transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 space-y-2">
                <p><strong>Option B — Real Demo WhatsApp Number:</strong> Dedicated sandbox number activates once Meta Cloud API credentials are configured in Super Admin.</p>
                <Link to="/services/whatsapp-automation/demo" className="inline-flex items-center gap-1 font-bold text-[#EA580C] hover:underline">
                  Launch Full 9-Module Vendor Console Demo <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#EFEAE2] border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-[#075E54] text-white flex items-center justify-between text-sm font-bold">
                <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> {demoIndustry} Bot Preview</span>
                <span className="text-[10px] font-semibold bg-white/15 px-2 py-0.5 rounded">Simulator</span>
              </div>
              <div className="p-4 space-y-2.5 min-h-[260px] max-h-[320px] overflow-y-auto">
                {demoChat.map((m, i) => (
                  <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[82%] px-3.5 py-2 rounded-xl text-xs shadow-xs ${m.from === 'user' ? 'bg-[#D9FDD3] text-slate-900' : 'bg-white text-slate-900'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span>Tap any menu option on the left to test the reply</span>
                <Send className="w-3.5 h-3.5 text-[#075E54]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICE SELECTION & LIVE PRICING (Dynamic from Backend / Admin Config) */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Configurable Pricing</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
              Build Your Automation Plan
            </h2>
            <p className="text-sm text-slate-600 mt-1">Prices are managed live in Super Admin. Meta conversation charges are billed separately.</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200">
            <button onClick={() => setCycle('monthly')} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${cycle === 'monthly' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Monthly</button>
            <button onClick={() => setCycle('annual')} className={`px-4 py-1.5 rounded-lg text-xs font-bold ${cycle === 'annual' ? 'bg-[#FF6B00] text-white' : 'text-slate-600'}`}>Annual (Save 16%)</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Bundles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {catalog.bundles.map((b: any) => {
                const active = selectionMode === 'bundle' && selectedBundle === b.slug;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => { setSelectionMode('bundle'); setSelectedBundle(b.slug); }}
                    className={`text-left rounded-2xl p-5 border transition-colors ${active ? 'border-[#FF6B00] bg-orange-50/40 ring-1 ring-[#FF6B00]/25' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-slate-950">{b.name}</span>
                      {b.is_popular ? <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6B00] text-white">Popular</span> : null}
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">{b.description}</p>
                    <p className="font-display text-xl font-bold text-slate-950 mt-3">
                      ₹{Number(cycle === 'annual' ? b.annual_price : b.monthly_price).toLocaleString('en-IN')}
                      <span className="text-xs text-slate-500 font-normal"> / {cycle === 'annual' ? 'yr' : 'mo'}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">+ ₹{Number(b.setup_price).toLocaleString('en-IN')} one-time setup</p>
                  </button>
                );
              })}
            </div>

            {/* Individual Services */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                  <Layers className="w-4 h-4 text-[#FF6B00]" /> Or Pick Individual Services
                </h3>
                <span className="text-xs text-slate-500">{selectionMode === 'custom' ? `${selectedServices.length} selected` : 'Bundle mode active'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {catalog.services.map((s: any) => {
                  const checked = selectionMode === 'custom' && selectedServices.includes(s.slug);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSvc(s.slug)}
                      className={`text-left p-3 rounded-xl border text-xs transition-colors flex items-start gap-2.5 ${checked ? 'border-[#FF6B00] bg-orange-50/50' : 'border-slate-200 hover:border-slate-300'}`}
                    >
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${checked ? 'text-[#FF6B00]' : 'text-slate-300'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900">{s.name}</p>
                        <p className="text-slate-500 mt-0.5">₹{cycle === 'annual' ? s.annual_price : s.monthly_price}/{cycle === 'annual' ? 'yr' : 'mo'} · Setup ₹{s.setup_price}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Quote Summary */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 sticky top-24 space-y-4">
            <h3 className="font-bold text-lg text-slate-950">Live Pricing Summary</h3>
            {quote && (
              <div className="space-y-2.5 text-xs border-b border-slate-100 pb-4">
                <div className="flex justify-between"><span className="text-slate-600">One-time Setup Charge</span><span className="font-bold">₹{Number(quote.setup_charge).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Recurring ({cycle})</span><span className="font-bold">₹{Number(quote.recurring_charge).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Included Messages</span><span className="font-bold text-emerald-700">{Number(quote.included_messages).toLocaleString('en-IN')} / mo</span></div>
                <div className="flex justify-between"><span className="text-slate-600">GST (18%)</span><span className="font-bold">₹{Number(quote.gst_amount).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-base font-bold text-slate-950 pt-2 border-t border-slate-100">
                  <span>After Trial Payable</span>
                  <span>₹{Number(quote.total_payable).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}
            <p className="text-[11px] text-slate-500 leading-relaxed">
              <strong>Today: ₹0</strong> — Start your 7-day or 1,000-message free trial first. Meta WhatsApp conversation charges are billed separately at official Meta rates.
            </p>
            <Button variant="primary" size="lg" className="w-full" onClick={handleStartTrial}>
              Start 7-Day Free Trial <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 5. FREE TRIAL EXPLANATION */}
      <section className="bg-slate-950 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-400">Free Trial Policy</p>
            <h2 className="font-display text-2xl font-bold mt-1">7 Days or 1,000 Messages</h2>
            <p className="text-xs text-slate-300 mt-2">Whichever comes first. Starts only after you complete onboarding and activate WhatsApp.</p>
          </div>
          <div className="text-xs text-slate-300 space-y-1.5">
            <p className="font-bold text-white">Real-Time Alerts</p>
            <p>• Warning at <strong>700 messages</strong></p>
            <p>• Urgent warning at <strong>900 messages</strong></p>
            <p>• Auto-pause at <strong>1,000 messages</strong> or day 7</p>
          </div>
          <div className="text-xs text-slate-300 space-y-1.5">
            <p className="font-bold text-white">Zero Data Loss Guarantee</p>
            <p>When your trial expires, all contacts, chatbot setups, workflows, and chat history remain preserved and resume immediately after payment.</p>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-display text-3xl font-bold text-slate-950 text-center mb-8">Frequently Asked Questions</h2>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {FAQS.map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex justify-between items-center px-6 py-4 text-left hover:bg-slate-50">
                <span className="font-semibold text-sm text-slate-900">{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && <div className="px-6 pb-4 text-sm text-slate-600">{f.a}</div>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
