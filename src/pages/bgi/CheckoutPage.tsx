import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldAlert, XCircle, Tag, ArrowLeft } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { submitContactEnquiry } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';

export const CheckoutPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useBgiAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(params.get('plan') || 'business-growth');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [order, setOrder] = useState<any | null>(null);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Checkout (Test Mode) — Aadvik Solutions';
    bgiApi.getCatalog().then((d) => setPlans((d.plans || []).filter((p: any) => p.price > 0))).catch(() => {});
  }, []);

  if (authLoading) return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading...</div>;
  if (!user) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center max-w-md mx-auto">
        <h1 className="font-display text-2xl font-bold text-slate-900">Sign in to continue</h1>
        <p className="text-sm text-slate-600 mt-2">Please sign in or register your business before purchasing a consulting package.</p>
        <Button to="/business-consulting/login" variant="primary" className="mt-5">Sign In</Button>
      </div>
    );
  }

  const plan = plans.find((p) => p.slug === selectedSlug) || plans[0];
  const discount = appliedCoupon && plan
    ? appliedCoupon.discount_type === 'percent'
      ? Math.round((plan.price * appliedCoupon.discount_value) / 100)
      : Math.min(plan.price, appliedCoupon.discount_value)
    : 0;
  const finalAmount = plan ? Math.max(0, plan.price - discount) : 0;

  const applyCoupon = async () => {
    setError('');
    try {
      const res = await bgiApi.validateCoupon(couponCode);
      setAppliedCoupon(res.coupon);
    } catch (e: any) {
      setAppliedCoupon(null);
      setError(e.message || 'Invalid coupon.');
    }
  };

  const startCheckout = async () => {
    if (!plan) return;
    setError('');
    setBusy(true);
    try {
      const ord = await bgiApi.createOrder(plan.id, appliedCoupon?.code);
      setOrder(ord);
    } catch (e: any) {
      setError(e.message || 'Could not create order.');
    } finally {
      setBusy(false);
    }
  };

  const completeSimulatedPayment = async (outcome: 'success' | 'failed') => {
    if (!order) return;
    setBusy(true);
    setError('');
    try {
      const res = await bgiApi.verifyPayment({
        order_id: order.order_id,
        mock_signature: order.mock_signature,
        simulate: outcome,
      });
      if (outcome === 'success' && plan) {
        await submitContactEnquiry({
          name: user.full_name || user.email || 'Business Owner',
          email: user.email || 'no-email@aadvik.solutions',
          phone: user.phone || undefined,
          service: `Full Strategy PDF Order — ${plan.name} (₹${finalAmount})`,
          message: [
            `Plan: ${plan.name}`,
            `Amount: ₹${finalAmount}`,
            `Coupon: ${appliedCoupon?.code || 'None'}`,
            `Order ID: ${order.order_id}`,
            `Invoice: ${res.invoice_number || '—'}`,
            `Action Required: Verify payment & email the full detailed Strategy PDF to ${user.email}.`,
          ].join('\n'),
        }).catch(() => {});
      }
      setResult(res);
    } catch (e: any) {
      setError(e.message || 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/business-consulting#consulting-plans" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#FF6B00] mb-5">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Plans
        </Link>

        {/* Clear Full Strategy PDF Email Delivery Notice */}
        <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-800">
          <ShieldAlert className="w-5 h-5 text-[#FF6B00] shrink-0" />
          <div>
            <p className="font-bold text-slate-900">Full Detailed Strategy PDF — Delivered via Email</p>
            <p className="mt-0.5">
              Once your ₹{finalAmount || 499} order is submitted, our Admin team is notified instantly in <strong>/admin/enquiries</strong> with your assessment details and sends your complete Strategy PDF to <strong>{user.email}</strong>.
            </p>
          </div>
        </div>

        {result ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            {result.status === 'paid' ? (
              <>
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h1 className="font-display text-2xl font-bold text-slate-950">Simulated Payment Successful</h1>
                <p className="text-sm text-slate-600 mt-2">
                  Invoice <strong>{result.invoice_number}</strong> · Payment ID <strong>{result.payment_id}</strong> (TEST MODE)
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Button variant="primary" onClick={() => navigate('/dashboard?tab=payments')}>View in Dashboard</Button>
                  <Button variant="outline" onClick={() => navigate('/dashboard?tab=bookings')}>Book Consultation</Button>
                </div>
              </>
            ) : (
              <>
                <XCircle className="w-12 h-12 text-rose-600 mx-auto mb-3" />
                <h1 className="font-display text-2xl font-bold text-slate-950">Simulated Payment Failed</h1>
                <p className="text-sm text-slate-600 mt-2">{result.message}</p>
                <Button variant="outline" className="mt-6" onClick={() => { setResult(null); setOrder(null); }}>
                  Try Again
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-slate-950">Select Consulting Plan</h1>
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={Boolean(order)}
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    selectedSlug === p.slug ? 'border-[#FF6B00] bg-orange-50/40' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">{p.name}</span>
                    <span className="font-bold text-slate-950">{p.price_prefix}₹{Number(p.price).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{p.short_description}</p>
                </button>
              ))}

              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-1.5">
                  <Tag className="w-3.5 h-3.5" /> Have a coupon? (Try: AADVIK10 or GROWTH200)
                </label>
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    disabled={Boolean(order)}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                  <Button variant="outline" size="sm" disabled={Boolean(order)} onClick={applyCoupon}>Apply</Button>
                </div>
              </div>
              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            </div>

            <div className="md:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#FF6B00]" /> Order Summary
              </h2>
              {plan && (
                <div className="space-y-2 text-sm border-b border-slate-100 pb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-600">{plan.name}</span>
                    <span className="font-semibold">₹{Number(plan.price).toLocaleString('en-IN')}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({appliedCoupon?.code})</span>
                      <span>-₹{discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-slate-950 pt-2 border-t border-slate-100">
                    <span>Total Payable</span>
                    <span>₹{finalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              {!order ? (
                <Button variant="primary" size="lg" className="w-full" loading={busy} onClick={startCheckout}>
                  Proceed to Mock Checkout
                </Button>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    Order Created: <strong>{order.order_id}</strong><br />
                    Choose a simulated outcome below:
                  </p>
                  <Button variant="primary" className="w-full" loading={busy} onClick={() => completeSimulatedPayment('success')}>
                    Simulate Successful Payment
                  </Button>
                  <Button variant="danger" className="w-full" loading={busy} onClick={() => completeSimulatedPayment('failed')}>
                    Simulate Failed Payment
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
