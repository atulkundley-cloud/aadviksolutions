import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle2, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitContactEnquiry } from '../lib/supabase';
import { Button } from '../components/ui/Button';

export const ContactPage: React.FC = () => {
  const { settings, services } = useSite();
  const location = useLocation();

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');

  // Anti-Spam & Rate Limiting
  const [honeypot, setHoneypot] = useState(''); // Hidden trap field
  const [formRenderTime, setFormRenderTime] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  useEffect(() => {
    document.title = `Contact & Inquiries — ${settings.company_name}`;
    setFormRenderTime(Date.now());

    // Check URL search params for pre-selected service
    const params = new URLSearchParams(location.search);
    const preService = params.get('service');
    if (preService) {
      setService(preService);
    }
  }, [location, settings.company_name]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Anti-Spam Check 1: Honeypot trap
    if (honeypot) {
      console.warn('Bot submission blocked via honeypot');
      setSuccess(true);
      return;
    }

    // Anti-Spam Check 2: Minimum human interaction duration (at least 2.5 seconds)
    const interactionDuration = (Date.now() - formRenderTime) / 1000;
    if (interactionDuration < 2.5) {
      setErrorMsg('Submission was received unusually fast. Please verify you are human and try again.');
      return;
    }

    // Rate Limiting Check: 45s cooldown
    const now = Date.now();
    if (lastSubmitTime && now - lastSubmitTime < 45000) {
      const waitRemaining = Math.ceil((45000 - (now - lastSubmitTime)) / 1000);
      setErrorMsg(`Rate limit: Please wait ${waitRemaining} seconds before sending another message.`);
      return;
    }

    // Validation
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await submitContactEnquiry({
        name,
        email,
        phone,
        service: service || 'General Inquiry',
        message,
      });

      if (res.success) {
        setSuccess(true);
        setLastSubmitTime(Date.now());
        setName('');
        setEmail('');
        setPhone('');
        setService('');
        setMessage('');
      } else {
        setErrorMsg(res.error || 'Failed to transmit message. Please contact us directly via WhatsApp or phone.');
      }
    } catch (err: any) {
      setErrorMsg('A network error occurred. Please reach out via WhatsApp or phone.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-24 relative bg-[#FAFAFA] bg-grid-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>Initiate Direct Contact</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-display mb-6">
            Let's build <span className="gradient-text">greatness together.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Ready to scale your brand? Drop us a signal below or reach out directly to our leadership team via WhatsApp or phone.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.06)] relative">
              <h2 className="text-2xl font-bold text-slate-900 mb-2 font-display">
                Send Project Brief
              </h2>
              <p className="text-sm text-slate-500 mb-8">
                Fill out the parameters below. Our studio responds within 24 business hours.
              </p>

              {success ? (
                <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Signal Transmitted Successfully</h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out to Aadvik Solutions. Our strategy team has received your brief and will review your requirements.
                  </p>
                  <div className="pt-4 flex justify-center gap-4">
                    <Button onClick={() => setSuccess(false)} variant="outline" size="sm">
                      Submit Another Inquiry
                    </Button>
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hi%20Aadvik%20Solutions,%20I%20just%20submitted%20an%20inquiry%20via%20your%20website.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] text-white text-xs font-bold shadow-md"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Expedite via WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" id="contact-form">
                  {/* Anti-spam honeypot (invisible to humans) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website_url">Leave this empty</label>
                    <input
                      type="text"
                      id="website_url"
                      name="website_url"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Full Name <span className="text-[#FF6B00]">*</span>
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Vikram Sharma"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:bg-white transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Email Address <span className="text-[#FF6B00]">*</span>
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="vikram@company.com"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        id="contact-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98260 00000"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:bg-white transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-service" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Primary Service
                      </label>
                      <select
                        id="contact-service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00] focus:bg-white transition-colors"
                      >
                        <option value="">Select Service (Optional)</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Project Details & Goals <span className="text-[#FF6B00]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your brand, current challenges, timelines, and expected deliverables..."
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#FF6B00] focus:bg-white transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={submitting}
                      id="submit-enquiry-btn"
                    >
                      <span>Transmit Signal</span>
                      <Send className="w-4 h-4 ml-2" />
                    </Button>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Encrypted & Rate-Protected</span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Direct Channels & Studio HQ (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Connect Box */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.06)] space-y-6">
              <h3 className="text-xl font-bold text-slate-900 font-display">
                Immediate Channels
              </h3>

              <div className="space-y-4">
                {/* WhatsApp */}
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions,%20I'd%20like%20to%20consult%20with%20your%20team.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-sm">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider font-bold text-emerald-700">
                        Instant Chat
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        WhatsApp Consultation
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-emerald-700 font-bold group-hover:translate-x-1 transition-transform">
                    Chat →
                  </span>
                </a>

                {/* Phone */}
                <a
                  href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#FF6B00] border border-orange-200 flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-500">
                        Direct Phone
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {settings.primary_phone}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors font-medium">
                    Call
                  </span>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${settings.email}`}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider font-bold text-slate-500">
                        Official Inquiries
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 break-all">
                        {settings.email}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors font-medium">
                    Email
                  </span>
                </a>
              </div>
            </div>

            {/* Studio HQ Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-orange-50 text-[#FF6B00] border border-orange-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Studio Headquarters</h4>
                  <p className="text-xs text-slate-500">Central India</p>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {settings.address}
              </p>

              <div className="pt-2 text-xs text-slate-500 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FF6B00]" />
                <span>Monday – Saturday: 10:00 AM – 7:30 PM IST</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
