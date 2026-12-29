import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { saasApi } from '../../lib/saasApi';
import { Button } from '../../components/ui/Button';

const STEPS = [
  { num: 1, label: 'Account', icon: User },
  { num: 2, label: 'Business Profile', icon: Building2 },
  { num: 3, label: 'Subscription', icon: CreditCard },
  { num: 4, label: 'Connect WhatsApp', icon: Smartphone },
];

export const AutomateOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [price, setPrice] = useState(2499);
  const [metaNote, setMetaNote] = useState(
    '₹2,499/month is Aadvik Solutions platform subscription fee. Meta WhatsApp Business API & template messaging charges are billed separately by Meta.'
  );
  const [upiId, setUpiId] = useState('');

  // Step 1: Account signup / login
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [ownerName, setOwnerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Business profile
  const [industry, setIndustry] = useState('Retail');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  // Step 3: Manual payment ref
  const [paymentRef, setPaymentRef] = useState('');

  // Step 4: Meta WhatsApp Cloud API credentials (encrypted server-side)
  const [metaBusinessId, setMetaBusinessId] = useState('');
  const [wabaId, setWabaId] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [accessToken, setAccessToken] = useState('');

  useEffect(() => {
    document.title = 'Onboarding — WhatsApp Business Automation | Aadvik Solutions';
    saasApi
      .publicSettings()
      .then((d) => {
        if (d.settings?.default_monthly_price) setPrice(Number(d.settings.default_monthly_price));
        if (d.settings?.meta_charges_note) setMetaNote(d.settings.meta_charges_note);
        if (d.settings?.manual_upi_id) setUpiId(d.settings.manual_upi_id);
      })
      .catch(() => {});

    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setSessionUser(session.user);
        setEmail(session.user.email || '');
        setStep(2);
      }
      setLoading(false);
    })();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErr('Authentication service is unavailable.');
      return;
    }
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: ownerName.trim(), business_name: businessName.trim(), phone: phone.trim() },
          },
        });
        if (error) throw error;
        if (data.session?.user) {
          setSessionUser(data.session.user);
          await saasApi.saveOnboarding({
            business_name: businessName.trim(),
            owner_name: ownerName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            onboarding_step: 2,
          });
          setStep(2);
          setMsg('Workspace created! Now add your business details.');
        } else {
          setMsg('Account created! Please confirm your email link, then sign in here.');
          setAuthMode('login');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setSessionUser(data.user);
        setStep(2);
        setMsg('Signed in! Complete your workspace setup below.');
      }
    } catch (e: any) {
      setErr(e?.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await saasApi.saveOnboarding({
        business_name: businessName.trim() || undefined,
        owner_name: ownerName.trim() || undefined,
        industry,
        phone: phone.trim() || undefined,
        website: website.trim(),
        description: description.trim(),
        onboarding_step: 3,
      });
      setStep(3);
      setMsg('Business profile saved!');
    } catch (e: any) {
      setErr(e?.message || 'Failed to save profile.');
    } finally {
      setBusy(false);
    }
  };

  const handlePaymentSubmit = async () => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await saasApi.submitManualPayment(paymentRef.trim() || 'Onboarding subscription request');
      await saasApi.saveOnboarding({ onboarding_step: 4 });
      setStep(4);
      setMsg('Subscription request submitted! Super Admin will verify & activate your plan. You can connect WhatsApp now.');
    } catch (e: any) {
      setErr(e?.message || 'Could not submit payment request.');
    } finally {
      setBusy(false);
    }
  };

  const handleConnectWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await saasApi.connectWhatsApp({
        meta_business_id: metaBusinessId.trim(),
        waba_id: wabaId.trim(),
        phone_number_id: phoneNumberId.trim(),
        access_token: accessToken.trim(),
        connection_method: 'manual_api',
      });
      await saasApi.saveOnboarding({ onboarding_completed: true, onboarding_step: 4 });
      setAccessToken(''); // Clear plaintext from browser memory immediately
      setMsg('WhatsApp Business Account verified and securely encrypted! Redirecting to your dashboard...');
      window.setTimeout(() => navigate('/aadvik-automate/dashboard'), 1200);
    } catch (e: any) {
      setErr(e?.message || 'Connection verification failed.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading onboarding...</div>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-20 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
            Self-Service Onboarding
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
            Launch Your WhatsApp Automation
          </h1>
          <p className="text-sm text-slate-600">
            ₹{price.toLocaleString('en-IN')}/month platform subscription · Meta charges billed separately
          </p>
        </div>

        {/* Progress Stepper */}
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div
                key={s.num}
                className={`rounded-2xl border p-3 text-center transition-colors ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : done
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 mx-auto mb-1" />
                <div className="text-[11px] font-bold">{s.label}</div>
              </div>
            );
          })}
        </div>

        {/* Separate Meta Charges Disclosure */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{metaNote}</span>
        </div>

        {msg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}
        {err && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{err}</span>
          </div>
        )}

        {/* Step Panels */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {/* STEP 1: Account Creation */}
          {step === 1 && (
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="flex gap-2 p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold ${authMode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold ${authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                >
                  Sign In
                </button>
              </div>

              {authMode === 'signup' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Your Full Name *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                  <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Business Name *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number (+91...) *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:col-span-2" />
                </div>
              )}

              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Business Email *" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars) *" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy}>
                {busy ? 'Please wait...' : authMode === 'signup' ? 'Create My Workspace' : 'Sign In & Continue'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          )}

          {/* STEP 2: Business Profile */}
          {step === 2 && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <h2 className="font-bold text-lg text-slate-950">Step 2: Business Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Business Name" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white">
                  {['Retail', 'Restaurant & Cafe', 'Real Estate', 'Healthcare', 'Education & Coaching', 'Travel & Tourism', 'Salon & Beauty', 'Agency / Consulting', 'Manufacturing', 'Other'].map((ind) => (
                    <option key={ind}>{ind}</option>
                  ))}
                </select>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Business Phone" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website (optional)" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
              </div>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Briefly describe what your business sells or offers..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy}>
                Save &amp; Continue to Subscription <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>
          )}

          {/* STEP 3: Subscription Checkout (₹2,499/month, Meta separate) */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-bold text-lg text-slate-950">Step 3: Platform Subscription</h2>
              <div className="p-5 rounded-2xl border-2 border-[#FF6B00] bg-orange-50/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-extrabold text-slate-950">WhatsApp Business Automation</div>
                  <div className="text-xs text-slate-600">Full isolated multi-tenant dashboard · Meta charges separate</div>
                </div>
                <div className="font-display text-3xl font-extrabold text-slate-950">
                  ₹{price.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span>
                </div>
              </div>

              {upiId && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong>UPI ID:</strong> <code className="font-mono font-bold text-slate-900">{upiId}</code> — After paying ₹{price.toLocaleString('en-IN')}, enter your UTR / Transaction Reference below for instant Super Admin verification.
                </div>
              )}

              <input
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="UPI / Bank UTR Reference (optional — can complete later)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" size="md" onClick={() => setStep(2)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button variant="primary" size="lg" className="flex-1" onClick={handlePaymentSubmit} disabled={busy}>
                  {busy ? 'Submitting...' : 'Submit & Connect WhatsApp'}
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
                <button type="button" onClick={() => setStep(4)} className="text-xs font-bold text-slate-500 hover:text-slate-900 underline px-2">
                  Skip for now
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Connect Own WhatsApp Business Account */}
          {step === 4 && (
            <form onSubmit={handleConnectWhatsApp} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-lg text-slate-950">Step 4: Connect Your WhatsApp Business Account</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Credentials are verified directly with Meta Cloud API and stored encrypted (AES-256-GCM). We never share or reuse Aadvik&apos;s own credentials.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <p><strong>Meta Webhook URL:</strong> <code className="font-mono text-slate-900">https://www.aadvik.solutions/api/webhooks/whatsapp</code></p>
                <p>Once Meta Tech Provider review completes, 1-click Meta Embedded Signup will appear here automatically.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <input value={metaBusinessId} onChange={(e) => setMetaBusinessId(e.target.value)} placeholder="Meta Business ID (optional)" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                <input required value={wabaId} onChange={(e) => setWabaId(e.target.value)} placeholder="WhatsApp Business Account (WABA) ID *" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                <input required value={phoneNumberId} onChange={(e) => setPhoneNumberId(e.target.value)} placeholder="Phone Number ID *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 sm:col-span-2" />
                <input required type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} placeholder="Permanent Meta System User Access Token *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 sm:col-span-2" />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="primary" size="lg" className="flex-1" type="submit" disabled={busy}>
                  {busy ? 'Verifying with Meta...' : 'Verify & Connect WhatsApp'}
                </Button>
                <Link
                  to="/aadvik-automate/dashboard"
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Open Dashboard First
                </Link>
              </div>
            </form>
          )}
        </div>

        {sessionUser && (
          <p className="text-center text-xs text-slate-500">
            Signed in as <strong>{sessionUser.email}</strong> ·{' '}
            <Link to="/aadvik-automate/dashboard" className="text-[#EA580C] font-bold hover:underline">
              Go to Client Dashboard →
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};
