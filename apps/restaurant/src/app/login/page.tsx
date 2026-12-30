'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, ArrowRight, KeyRound, MapPin, Phone } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { RESTAURANT_BRAND } from '@/lib/brand';

function RestaurantLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const [mode, setMode] = useState<'password' | 'pin'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'pin' ? '/api/auth/pin' : '/api/auth/login';
      const payload = mode === 'pin' ? { email, pin } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid login credentials.');
      }

      await refreshSession();
      const redirect = searchParams.get('redirect');
      const target =
        redirect && redirect.startsWith('/') && !redirect.startsWith('/login') ? redirect : '/';
      router.replace(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-[#1E5635] bg-white">
        {/* Left Brand Showcase Panel */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#FFF8F0] to-[#FDEBD4] p-7 sm:p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-r border-orange-200/70">
          <div className="space-y-4 text-center">
            <div className="w-36 h-36 mx-auto rounded-full bg-white p-2 shadow-md border-2 border-[#EA580C]/30 overflow-hidden">
              <img
                src={RESTAURANT_BRAND.logoUrl}
                alt={RESTAURANT_BRAND.name}
                className="w-full h-full object-contain rounded-full"
              />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-[#2B1810] leading-tight">
                {RESTAURANT_BRAND.name}
              </h1>
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mt-1">
                {RESTAURANT_BRAND.tagline}
              </p>
              <p className="text-xs text-[#0F3A22] font-semibold mt-1">
                {RESTAURANT_BRAND.message}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 pt-2">
              {RESTAURANT_BRAND.highlights.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-[#0F3A22] border border-[#0F3A22]/15"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-[11px] text-[#2B1810]/85 border-t border-orange-200/70 pt-4">
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
              <span>{RESTAURANT_BRAND.address}</span>
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <Phone className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              <span>{RESTAURANT_BRAND.phone}</span>
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
              Staff &amp; Management Portal
            </p>
            <h2 className="text-2xl font-bold text-[#0F3A22] mt-0.5">Sign In</h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage dine-in tables, birthday/kitty party bookings, menu, KDS, Swiggy/Zomato orders &amp; GST billing.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                mode === 'password' ? 'bg-white text-[#0F3A22] shadow-sm' : 'text-slate-600'
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => setMode('pin')}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                mode === 'pin' ? 'bg-white text-[#0F3A22] shadow-sm' : 'text-slate-600'
              }`}
            >
              Staff 6-Digit PIN
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@spicestardhaba.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                />
              </div>
            </div>

            {mode === 'password' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">6-Digit Staff PIN</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-sm tracking-widest border border-slate-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400">
            Powered by <span className="font-semibold text-slate-600">Aadvik Solutions</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RestaurantLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0F3A22]" />}>
      <RestaurantLoginForm />
    </Suspense>
  );
}
