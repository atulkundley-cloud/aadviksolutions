import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  MessagesSquare,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  HeartPulse,
  Hotel,
  Inbox,
  Layers,
  Lock,
  MessageSquare,
  MessageSquareWarning,
  Plane,
  Repeat,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
  Workflow,
  Zap,
  Briefcase,
  Database,
  AlertCircle,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitContactEnquiry } from '../lib/supabase';
import { Button } from '../components/ui/Button';

const PROBLEMS = [
  { icon: MessageSquareWarning, title: 'Missed Customer Enquiries', desc: 'Leads messaging after hours or during peak rush slip away before anyone notices.' },
  { icon: Clock, title: 'Delayed Replies', desc: 'Slow responses push high-intent buyers straight to faster competitors.' },
  { icon: Repeat, title: 'Manual Follow-ups', desc: 'Teams forget quotes, bookings, and pending payment reminders stuck in chat history.' },
  { icon: Database, title: 'Unmanaged Customer Data', desc: 'Numbers, orders, and preferences stay scattered across personal phones and diaries.' },
  { icon: Inbox, title: 'Repetitive Support Queries', desc: 'Staff spend hours answering the same price, location, timing, and status questions.' },
  { icon: TrendingUp, title: 'Lost Sales Opportunities', desc: 'Without structured tracking and timely nudges, warm enquiries never convert.' },
];

const FEATURES = [
  { icon: ShieldCheck, title: 'Official WhatsApp Business API Integration', desc: 'Verified Meta WhatsApp Cloud API setup owned directly by your business account.' },
  { icon: MessagesSquare, title: 'AI-Powered WhatsApp Chatbots', desc: 'Natural conversations trained on your services, pricing, policies, and FAQs.' },
  { icon: Clock, title: 'Automated Customer Support', desc: 'Instant 24/7 answers to common questions with seamless human escalation.' },
  { icon: Users, title: 'Lead Generation & Management', desc: 'Capture name, requirement, and intent automatically from ads, QR codes, and websites.' },
  { icon: Repeat, title: 'Automated Follow-ups & Reminders', desc: 'Timely nudges for quotes, abandoned enquiries, renewals, and due payments.' },
  { icon: Send, title: 'WhatsApp Marketing Campaigns', desc: 'Policy-compliant, template-based broadcasts to opted-in customer segments.' },
  { icon: Layers, title: 'CRM Integration', desc: 'Two-way sync with HubSpot, Zoho, Google Sheets, or your custom business CRM.' },
  { icon: CalendarCheck, title: 'Appointment & Booking Automation', desc: 'Let customers pick slots, confirm visits, and receive instant reminders on chat.' },
  { icon: ShoppingBag, title: 'Order Management Automation', desc: 'Automated order confirmations, dispatch alerts, invoices, and delivery tracking.' },
  { icon: Inbox, title: 'Multi-Agent Shared Team Inbox', desc: 'One official number handled smoothly by sales and support executives together.' },
  { icon: Bell, title: 'Customer Notifications', desc: 'Transactional alerts for bookings, tickets, bills, receipts, and service updates.' },
  { icon: Workflow, title: 'Custom Business Workflow Automation', desc: 'Trigger webhooks, ERP actions, and internal team alerts tailored to your operations.' },
];

const INDUSTRIES = [
  {
    id: 'restaurants',
    label: 'Restaurants & Hotels',
    icon: Hotel,
    headline: 'Faster reservations, digital menus & instant feedback',
    points: [
      'Share digital menus, room availability, and instant table booking confirmations.',
      'Automate check-in instructions, order status alerts, and review requests.',
      'Run opted-in festival specials and repeat-guest offers with Meta-approved templates.',
    ],
  },
  {
    id: 'realestate',
    label: 'Real Estate',
    icon: Building2,
    headline: 'Qualify property leads and schedule site visits automatically',
    points: [
      'Instant brochure, floor-plan, and location pin delivery the second an ad lead messages.',
      'Auto-qualify budget, BHK preference, and timeline before routing to sales agents.',
      'Automated site-visit confirmations and follow-up reminders.',
    ],
  },
  {
    id: 'healthcare',
    label: 'Hospitals & Clinics',
    icon: HeartPulse,
    headline: 'Reduce no-shows and streamline patient communication',
    points: [
      '24/7 doctor timing, department info, and appointment booking flows.',
      'Automated visit reminders, prescription follow-ups, and lab report notifications.',
      'Handover sensitive medical queries directly to trained front-desk staff.',
    ],
  },
  {
    id: 'education',
    label: 'Educational Institutions',
    icon: GraduationCap,
    headline: 'Convert admission enquiries and keep parents informed',
    points: [
      'Share course brochures, fee structures, and demo-class schedules automatically.',
      'Send fee due reminders, attendance updates, and exam notices to opted-in parents.',
      'Route counseling requests directly to the right admission advisor.',
    ],
  },
  {
    id: 'travel',
    label: 'Travel Agencies',
    icon: Plane,
    headline: 'Instant itinerary sharing & trip support',
    points: [
      'Capture destination, dates, and traveler count directly inside WhatsApp.',
      'Deliver PDF itineraries, voucher confirmations, and departure reminders.',
      'Centralize team replies for active travelers across destinations.',
    ],
  },
  {
    id: 'retail',
    label: 'Retail Businesses',
    icon: ShoppingBag,
    headline: 'Turn walk-in buyers into repeat customers',
    points: [
      'Digital e-bills, warranty details, and loyalty point updates on WhatsApp.',
      'Catalog sharing and instant product-availability checks.',
      'Compliant seasonal campaign alerts to opted-in shoppers.',
    ],
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    icon: ShoppingCart,
    headline: 'Automate order updates and recover missed purchases',
    points: [
      'Order placed, packed, shipped, and delivered notifications via Cloud API.',
      'COD confirmation flows to reduce return-to-origin (RTO) losses.',
      'Instant return/exchange status checks and customer support routing.',
    ],
  },
  {
    id: 'services',
    label: 'Service Providers',
    icon: Briefcase,
    headline: 'Never miss a quote request or scheduled visit',
    points: [
      'Capture service requirements, photos, and preferred visit time automatically.',
      'Send technician dispatch alerts, invoices, and payment follow-ups.',
      'Sync every chat directly into your CRM or Google Sheet tracker.',
    ],
  },
];

const STEPS = [
  { num: '01', title: 'Customer Sends a Message', desc: 'A buyer messages from your website, QR code, Meta ad, or existing number.' },
  { num: '02', title: 'System Receives Enquiry', desc: 'Official Meta WhatsApp Cloud API delivers the message securely in real time.' },
  { num: '03', title: 'AI Understands Requirement', desc: 'Your chatbot interprets Hindi or English intent using your business knowledge base.' },
  { num: '04', title: 'Replies or Captures Lead', desc: 'Instant answers, brochures, bookings, or structured lead details saved to your CRM.' },
  { num: '05', title: 'Human Takes Over Smoothly', desc: 'Whenever complex judgment is needed, the chat routes to your team inbox with full context.' },
];

const AUTOMATION_OPTIONS = [
  'Official WhatsApp API Setup',
  'AI Chatbot (Hindi & English)',
  'Lead Capture & Follow-ups',
  'CRM / ERP Integration',
  'Appointment / Booking Flow',
  'Order Notifications & Campaigns',
];

const FAQS = [
  {
    q: 'Do you use the official Meta WhatsApp Business API?',
    a: 'Yes. Aadvik Solutions exclusively implements the official Meta WhatsApp Business Platform (Cloud API). We never use unofficial WhatsApp Web scripts, browser extensions, or risky bulk-sending tools.',
  },
  {
    q: 'Can we keep our existing business phone number?',
    a: 'In most cases, yes. A clean number not currently active on the standard WhatsApp App (or migrated properly following Meta’s official migration process) can be connected to the WhatsApp Business API. We guide you through the entire process.',
  },
  {
    q: 'Will the AI chatbot understand both Hindi and English?',
    a: 'Yes. We configure AI assistants to reply naturally in English, Hindi, or mixed conversational Hinglish based on how your customer writes—grounded strictly in your approved business knowledge base.',
  },
  {
    q: 'How long does WhatsApp API verification and setup take?',
    a: 'Meta Business Verification and template approvals depend on your documentation readiness. Technical Cloud API setup, flows, and CRM integration are typically configured quickly once Meta approves the business account.',
  },
  {
    q: 'How does pricing work?',
    a: 'Implementation fees depend on the complexity of your workflows, AI knowledge base, and CRM integrations. Meta conversation charges are billed directly at Meta’s official rates. Request a custom quote below for an exact proposal.',
  },
  {
    q: 'Is customer consent required for WhatsApp broadcasts?',
    a: 'Yes. Official WhatsApp policy requires explicit customer opt-in for promotional/outbound templates. We design compliant opt-in capture and approved message templates so your number stays healthy.',
  },
  {
    q: 'Can you integrate WhatsApp with our website, CRM, or billing software?',
    a: 'Yes. Using official webhooks and APIs, we connect WhatsApp to websites, Zoho, HubSpot, Google Sheets, PakkaChittha, custom ERPs, and internal team notification channels.',
  },
];

export const WhatsAppAutomationPage: React.FC = () => {
  const { settings } = useSite();
  const [activeIndustry, setActiveIndustry] = useState(INDUSTRIES[0].id);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [form, setForm] = useState({
    name: '',
    business_name: '',
    phone: '',
    email: '',
    industry: 'Restaurants & Hotels',
    services_needed: ['Official WhatsApp API Setup', 'AI Chatbot (Hindi & English)'] as string[],
    requirement: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const title = 'WhatsApp Business API Integration & AI Automation | Aadvik Solutions';
    const description =
      'Official Meta WhatsApp Business API integration, AI WhatsApp chatbots in Hindi & English, CRM integration, automated follow-ups, and multi-agent support in India by Aadvik Solutions.';
    document.title = title;

    const setMeta = (selector: string, attr: string, content: string) => {
      let el = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          el.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
        } else {
          el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, content);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta(
      'meta[name="keywords"]',
      'content',
      'WhatsApp Business API Integration, WhatsApp Automation Services, WhatsApp Chatbot Development, AI WhatsApp Chatbot, WhatsApp Business Automation India, WhatsApp CRM Integration, WhatsApp Marketing Automation'
    );
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);

    const scriptId = 'whatsapp-automation-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();
    const ld = document.createElement('script');
    ld.id = scriptId;
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'WhatsApp API Integration & Business Automation',
      provider: {
        '@type': 'Organization',
        name: settings.company_name || 'Aadvik Solutions',
        url: 'https://www.aadvik.solutions',
      },
      areaServed: 'India',
      serviceType: 'WhatsApp Business API Integration & AI Automation',
      description,
    });
    document.head.appendChild(ld);

    return () => {
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };
  }, [settings.company_name]);

  const toggleService = (label: string) => {
    setForm((prev) => ({
      ...prev,
      services_needed: prev.services_needed.includes(label)
        ? prev.services_needed.filter((x) => x !== label)
        : [...prev.services_needed, label],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.business_name.trim() || !form.phone.trim()) {
      setFormError('Please enter your name, business name, and mobile number.');
      return;
    }
    if (!/^\+?[\d\s-]{8,15}$/.test(form.phone.trim())) {
      setFormError('Please enter a valid mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const emailVal = form.email.trim() || `wa-lead-${Date.now()}@enquiry.local`;
      const message = [
        `Business: ${form.business_name.trim()}`,
        `Industry: ${form.industry}`,
        `Required Services: ${form.services_needed.join(', ') || 'General Consultation'}`,
        `Requirement: ${form.requirement.trim() || 'Requested WhatsApp automation consultation.'}`,
      ].join('\n');

      const res = await submitContactEnquiry({
        name: form.name.trim(),
        email: emailVal,
        phone: form.phone.trim(),
        service: 'WhatsApp API & Business Automation',
        message,
      });
      if (!res.success) {
        throw new Error(res.error || 'Could not submit your enquiry.');
      }
      setSubmitted(true);
    } catch (err: any) {
      setFormError(err.message || 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedInd = INDUSTRIES.find((i) => i.id === activeIndustry) || INDUSTRIES[0];

  return (
    <div className="bg-[#FAFAFA] text-slate-900 pt-20 overflow-x-hidden">
      {/* A. HERO SECTION */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-[#EA580C]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                <span>Official Meta WhatsApp Business Platform</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-slate-950 leading-[1.08]">
                Turn WhatsApp Into Your <span className="text-[#FF6B00]">Business Growth Engine</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Automate customer conversations, capture leads, manage enquiries, and deliver intelligent customer support using Official WhatsApp Business API and AI-powered automation.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#consultation-form"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold rounded-lg bg-[#FF6B00] hover:bg-[#EA580C] text-white shadow-md shadow-orange-500/20 transition-colors"
                >
                  Get Free Consultation
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Button
                  to="/services/whatsapp-automation/demo"
                  variant="outline"
                  size="lg"
                >
                  Try Live Demo
                </Button>
                <a
                  href="#key-features"
                  className="text-sm font-semibold text-slate-600 hover:text-[#EA580C] px-2 py-2 transition-colors"
                >
                  Explore Features
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Official Cloud API Only</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Hindi &amp; English AI</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> CRM &amp; ERP Connected</span>
              </div>
            </div>

            {/* Clean WhatsApp Automation Preview UI */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-tight">Business Automation Desk</p>
                      <p className="text-[10px] text-emerald-400">Official Cloud API · Active 24/7</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/10 text-slate-200">Live Flow</span>
                </div>

                <div className="p-4 space-y-3 bg-[#F4F6F8] text-xs">
                  <div className="max-w-[85%] bg-white border border-slate-200 rounded-xl rounded-tl-sm px-3.5 py-2.5 text-slate-800 shadow-xs">
                    <p>Hi, mujhe Saturday 8 PM ke liye table book karni hai — 6 log.</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">Customer · 11:42 PM</span>
                  </div>

                  <div className="max-w-[88%] ml-auto bg-orange-50 border border-orange-200 rounded-xl rounded-tr-sm px-3.5 py-2.5 text-slate-900">
                    <p className="font-semibold text-[#EA580C] text-[10px] uppercase tracking-wider mb-1">AI Assistant · Hindi + English</p>
                    <p>Ji bilkul! Saturday 8:00 PM par 6 guests ke liye table available hai. Confirm karne ke liye apna naam share karein.</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">Instant auto-reply</span>
                  </div>

                  <div className="max-w-[80%] bg-white border border-slate-200 rounded-xl rounded-tl-sm px-3.5 py-2 text-slate-800">
                    <p>Rahul Verma</p>
                  </div>

                  <div className="bg-white border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="font-bold text-slate-900">Lead Captured &amp; Synced to CRM</p>
                        <p className="text-[10px] text-slate-500">Confirmation + reminder scheduled automatically</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Multi-agent handover ready</span>
                  <span className="font-semibold text-slate-800">Zero manual copy-paste</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. BUSINESS PROBLEMS WE SOLVE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Common Bottlenecks</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-2">
            Business Problems We Solve
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2.5">
            Growing teams outgrow personal WhatsApp quickly. Manual chatting creates hidden revenue leaks every single day.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {PROBLEMS.map((item) => (
            <div key={item.title} className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* C. OUR SOLUTIONS + OFFICIAL COMPLIANCE */}
      <section className="bg-white border-y border-slate-200 py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Our Solution</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
                One structured automation layer for your customer communication
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Aadvik Solutions connects the official Meta WhatsApp Business Platform directly with AI conversation flows, your CRM, booking calendars, billing software, and shared team inbox—turning every incoming message into tracked business momentum.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-slate-700">
                {[
                  'Official API setup & number onboarding',
                  'Custom conversation & qualification flows',
                  'CRM, sheet & ERP webhook sync',
                  'Ongoing optimization & team training',
                ].map((pt) => (
                  <div key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#FAFAFA] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900">
                <Lock className="w-5 h-5 text-[#FF6B00]" />
                <h3 className="text-lg font-bold">Official Meta Platform &amp; Policy Compliance</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                We build strictly on the official <strong>Meta WhatsApp Business Platform / Cloud API</strong>. We never use unofficial WhatsApp Web hacks or risky bulk messaging software.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Business-owned Meta Business Manager &amp; WhatsApp API account.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Pre-approved message templates for outbound alerts &amp; campaigns.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Explicit customer consent (opt-in) &amp; WhatsApp policy compliance.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Secure API integration with existing websites, CRMs, and business tools.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* D. KEY FEATURES (All 12) */}
      <section id="key-features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 scroll-mt-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Capabilities</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-2">
            12 Core Features Built for Business Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white border border-slate-200 hover:border-[#FF6B00]/40 transition-colors rounded-xl p-6">
              <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#FF6B00] flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">{f.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* E. INDUSTRY SOLUTIONS */}
      <section className="bg-white border-y border-slate-200 py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Industry Use Cases</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-2">
              Tailored Automation for Your Industry
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2">
              {INDUSTRIES.map((ind) => {
                const active = ind.id === activeIndustry;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setActiveIndustry(ind.id)}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-orange-50 border-[#FF6B00] text-slate-950'
                        : 'bg-[#FAFAFA] border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <ind.icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#FF6B00]' : 'text-slate-400'}`} />
                    <span className="truncate">{ind.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-[#FAFAFA] border border-slate-200 rounded-2xl p-7 sm:p-9">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-2">
                <selectedInd.icon className="w-4 h-4" />
                <span>{selectedInd.label}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-950">{selectedInd.headline}</h3>
              <ul className="space-y-3 mt-5">
                {selectedInd.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-1" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-500">Custom workflows designed around your exact team process.</span>
                <a
                  href="#consultation-form"
                  onClick={() => setForm((f) => ({ ...f, industry: selectedInd.label }))}
                  className="text-sm font-bold text-[#EA580C] hover:underline flex items-center gap-1"
                >
                  Request {selectedInd.label} Demo <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Workflow</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-2">
            How It Works in 5 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mt-10">
          {STEPS.map((s) => (
            <div key={s.num} className="border-t-2 border-[#FF6B00] pt-5">
              <span className="font-mono text-xs font-bold text-[#EA580C]">{s.num}</span>
              <h3 className="font-bold text-slate-900 mt-2 text-base">{s.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* G. AI AUTOMATION */}
      <section className="bg-slate-950 text-white py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-400">AI Automation Layer</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Smart Conversations That Speak Your Customer&apos;s Language
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed">
                Combine structured buttons with practical AI trained strictly on your business details—so routine questions get instant, accurate answers while complex deals move smoothly to your team.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Hindi & English AI Responses', desc: 'Understands English, Hindi, and natural Hinglish queries seamlessly.' },
                { title: 'Business Knowledge Base', desc: 'Grounded in your services, FAQs, pricing guidelines, and policies.' },
                { title: 'Intelligent Query Handling', desc: 'Resolves multi-step product, location, timing, and status enquiries.' },
                { title: 'Automated Lead Qualification', desc: 'Asks the right discovery questions and tags high-intent leads.' },
                { title: 'Human Handover', desc: 'Instantly pauses automation and alerts staff when a buyer needs personal help.' },
                { title: 'Custom AI Workflows', desc: 'Connect conversations to booking forms, CRM records, and follow-up rules.' },
              ].map((item) => (
                <div key={item.title} className="bg-white/5 border border-white/10 rounded-xl p-5">
                  <h3 className="font-bold text-white text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* H. BUSINESS BENEFITS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Measurable Impact</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 mt-2">
            Business Benefits
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {[
            { icon: Zap, title: 'Faster Response Times', desc: 'Engage customers within seconds rather than making them wait hours.' },
            { icon: TrendingUp, title: 'Better Lead Conversion', desc: 'Structured follow-ups prevent warm enquiries from slipping away.' },
            { icon: Repeat, title: 'Reduced Repetitive Work', desc: 'Free your team from answering the same basic questions all day.' },
            { icon: Clock, title: '24/7 Automated Responses', desc: 'Capture bookings and enquiries even on nights, Sundays, and holidays.' },
            { icon: Inbox, title: 'Centralized Communication', desc: 'Every conversation, agent note, and customer detail lives in one place.' },
            { icon: UserCheck, title: 'Improved Customer Experience', desc: 'Give buyers instant, clear updates without chasing phone calls.' },
          ].map((b) => (
            <div key={b.title} className="flex items-start gap-4 bg-white border border-slate-200 rounded-xl p-5">
              <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#FF6B00] flex items-center justify-center shrink-0">
                <b.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{b.title}</h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* I. PRICING / CUSTOM QUOTE */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Pricing &amp; Packages</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
              Tailored to Your Conversation Volume &amp; Workflows
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Every business needs a different mix of API setup, AI automation, CRM integrations, and campaign volume. Share your requirement and we&apos;ll send a transparent custom proposal.
            </p>
          </div>
          <a
            href="#consultation-form"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold rounded-lg bg-[#FF6B00] hover:bg-[#EA580C] text-white shrink-0 transition-colors"
          >
            Get Custom Quote <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* J. FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">FAQ</p>
          <h2 className="font-display text-3xl font-bold text-slate-950 mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {FAQS.map((item, idx) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <span className="font-semibold text-slate-900 text-sm">{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* K. FINAL CTA + LEAD GENERATION FORM */}
      <section id="consultation-form" className="bg-white border-t border-slate-200 py-18 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Start Your Automation</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
              Ready to Automate Your Business Communication?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Share your business details and our automation specialist will walk you through the right official WhatsApp API setup, AI workflow, and custom quote.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions,%20I%20want%20to%20discuss%20WhatsApp%20API%20%26%20Business%20Automation.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold hover:bg-emerald-100 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                Chat Directly on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FAFAFA] border border-slate-200 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="font-display text-2xl font-bold text-slate-950">Thank You! Enquiry Received</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Your WhatsApp automation consultation request has been saved. Our team will reach out to <strong>{form.phone}</strong> shortly.
                </p>
                <Button variant="outline" size="sm" onClick={() => setSubmitted(false)} className="mt-2">
                  Submit Another Enquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-bold text-lg text-slate-900">Talk to Our Automation Expert</h3>

                {formError && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name *</label>
                    <input
                      required
                      value={form.business_name}
                      onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                      placeholder="Your company name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Industry *</label>
                    <select
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    >
                      {INDUSTRIES.map((i) => (
                        <option key={i.id} value={i.label}>{i.label}</option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Required Automation Services</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {AUTOMATION_OPTIONS.map((opt) => {
                      const checked = form.services_needed.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleService(opt)}
                          className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-2 ${
                            checked
                              ? 'border-[#FF6B00] bg-orange-50 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${checked ? 'text-[#FF6B00]' : 'text-slate-300'}`} />
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brief Requirement</label>
                  <textarea
                    rows={3}
                    value={form.requirement}
                    onChange={(e) => setForm({ ...form, requirement: e.target.value })}
                    placeholder="Tell us about your daily enquiry volume, team size, or CRM tools..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
                  Talk to Our Automation Expert <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
