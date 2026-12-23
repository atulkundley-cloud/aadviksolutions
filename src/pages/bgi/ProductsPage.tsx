import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Layers, Send, X } from 'lucide-react';
import { bgiApi } from '../../lib/bgiApi';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { Button } from '../../components/ui/Button';

export const ProductsPage: React.FC = () => {
  const [params] = useSearchParams();
  const { user } = useBgiAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [activeProduct, setActiveProduct] = useState<any | null>(null);
  const [form, setForm] = useState({
    contact_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    business_name: '',
    enquiry_type: 'demo',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'SaaS & Software Solutions — Aadvik Solutions';
    bgiApi.getCatalog().then((data) => {
      setProducts(data.products || []);
      const slug = params.get('product');
      if (slug) {
        const found = (data.products || []).find((p: any) => p.slug === slug);
        if (found) setActiveProduct(found);
      }
    }).catch(() => {});
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
    setError('');
    try {
      await bgiApi.submitSaasEnquiry({
        ...form,
        product_id: activeProduct.id,
        product_name: activeProduct.name,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Could not submit enquiry.');
    }
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/business-consulting" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#FF6B00] mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Business Consulting
        </Link>

        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-[#EA580C] mb-3">
            <Layers className="w-3.5 h-3.5" /> Aadvik Software &amp; SaaS Ecosystem
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
            Practical Software Built for Operational Control
          </h1>
          <p className="text-slate-600 mt-3">
            Explore Aadvik&apos;s software products designed to solve billing, inventory, site management, fleet operations, coaching workflows, and sales pipelines—without duplicating your existing data infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{p.name}</h2>
                  <p className="text-xs font-semibold text-[#EA580C] mt-0.5">{p.tagline}</p>
                </div>
                <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full shrink-0">
                  {p.price_label}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{p.description}</p>
              <ul className="space-y-2 mt-5 mb-6 flex-1">
                {(p.features || []).map((f: string) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    setSubmitted(false);
                    setError('');
                    setForm({ ...form, enquiry_type: 'demo' });
                    setActiveProduct(p);
                  }}
                >
                  Request Demo
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setError('');
                    setForm({ ...form, enquiry_type: 'purchase' });
                    setActiveProduct(p);
                  }}
                >
                  Enquire
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Demo / Enquiry Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl relative">
            <button
              onClick={() => setActiveProduct(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900">{activeProduct.name}</h3>
            <p className="text-xs text-slate-500 mt-1">
              {form.enquiry_type === 'demo' ? 'Request a live product walkthrough (stored locally).' : 'Submit a purchase / implementation enquiry.'}
            </p>

            {submitted ? (
              <div className="mt-6 p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-bold text-emerald-900">Enquiry Recorded</p>
                <p className="text-xs text-emerald-700 mt-1">
                  Your request for {activeProduct.name} has been saved in the local development database.
                </p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setActiveProduct(null)}>
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                {error && <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">{error}</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Your Name"
                    value={form.contact_name}
                    onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Mobile Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                  <input
                    placeholder="Business Name"
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Tell us about your current workflow or team size..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                />
                <Button type="submit" variant="primary" className="w-full">
                  <Send className="w-4 h-4" /> Submit Request
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
