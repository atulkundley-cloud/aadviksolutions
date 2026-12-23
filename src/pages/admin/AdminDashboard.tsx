import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Briefcase,
  Star,
  Mail,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Database,
  ExternalLink,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { getContactEnquiries } from '../../lib/supabase';
import { ContactEnquiry } from '../../types/database';

export const AdminDashboard: React.FC = () => {
  const { settings, services, projects, testimonials } = useSite();
  const { isConfigured } = useAuth();
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard Overview — Aadvik Admin';
    loadEnquiries();
  }, []);

  const loadEnquiries = async () => {
    try {
      const data = await getContactEnquiries();
      setEnquiries(data);
    } catch (e) {
      console.warn('Failed loading enquiries:', e);
    } finally {
      setLoadingEnquiries(false);
    }
  };

  const newEnquiriesCount = enquiries.filter(e => e.status === 'new').length;
  const publishedServicesCount = services.filter(s => s.published).length;
  const publishedProjectsCount = projects.filter(p => p.published).length;
  const publishedTestimonialsCount = testimonials.filter(t => t.published).length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time management for {settings.company_name} digital assets and incoming leads.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/settings"
            className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-xs font-semibold text-white border border-white/10 transition-colors"
          >
            Site Settings & SEO
          </Link>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#FF8533] text-xs font-bold text-white shadow-lg shadow-[#FF6B00]/25 transition-all"
          >
            <span>Live Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Backend Status Alert */}
      {!isConfigured && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-white">Local Sandbox Persistence Active</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Supabase credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not yet configured in <code className="text-[#FFA066]">.env</code>. Edits are currently persisted in your browser sandbox. To connect Supabase, see the instructions in <code className="text-[#FFA066]">README.md</code>.
              </p>
            </div>
          </div>
          <a
            href="https://supabase.com"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 text-center"
          >
            Supabase Dashboard →
          </a>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Enquiries */}
        <Link
          to="/admin/enquiries"
          className="glass-card rounded-2xl p-6 border border-white/10 hover:border-[#FF6B00]/40 transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#FF6B00] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            {newEnquiriesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-bold">
                {newEnquiriesCount} New
              </span>
            )}
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-display">
              {enquiries.length}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
              <span>Contact Enquiries</span>
              <span className="text-[#FF6B00] group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </Link>

        {/* Metric 2: Services */}
        <Link
          to="/admin/services"
          className="glass-card rounded-2xl p-6 border border-white/10 hover:border-[#FF6B00]/40 transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
              {publishedServicesCount} Published
            </span>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-display">
              {services.length}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
              <span>Core Disciplines</span>
              <span className="text-[#FF6B00] group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </Link>

        {/* Metric 3: Projects */}
        <Link
          to="/admin/projects"
          className="glass-card rounded-2xl p-6 border border-white/10 hover:border-[#FF6B00]/40 transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
              {publishedProjectsCount} Live
            </span>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-display">
              {projects.length}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
              <span>Portfolio Case Studies</span>
              <span className="text-[#FF6B00] group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </Link>

        {/* Metric 4: Testimonials */}
        <Link
          to="/admin/testimonials"
          className="glass-card rounded-2xl p-6 border border-white/10 hover:border-[#FF6B00]/40 transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Star className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
              {publishedTestimonialsCount} Active
            </span>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-display">
              {testimonials.length}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
              <span>Client Endorsements</span>
              <span className="text-[#FF6B00] group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Enquiries Inbox Preview */}
      <div className="glass-card rounded-2xl border border-white/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Inquiries</h2>
            <p className="text-xs text-slate-400">Incoming inquiries from prospective clients</p>
          </div>
          <Link
            to="/admin/enquiries"
            className="text-xs font-semibold text-[#FFA066] hover:underline flex items-center gap-1"
          >
            <span>View All Enquiries ({enquiries.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingEnquiries ? (
          <div className="py-8 text-center text-xs text-slate-500">Loading inquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">No inquiries received yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-white/10">
                <tr>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Prospect</th>
                  <th className="py-3 px-3">Service</th>
                  <th className="py-3 px-3">Message Snippet</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {enquiries.slice(0, 5).map((enq) => (
                  <tr key={enq.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {new Date(enq.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 font-semibold text-white">
                      <div>{enq.name}</div>
                      <div className="text-[10px] text-slate-400">{enq.email}</div>
                    </td>
                    <td className="py-3 px-3 text-[#FFA066]">
                      {enq.service || 'General'}
                    </td>
                    <td className="py-3 px-3 text-slate-300 max-w-xs truncate">
                      {enq.message}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          enq.status === 'new'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : enq.status === 'contacted'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {enq.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to="/admin/enquiries"
                        className="text-xs text-slate-300 hover:text-white font-semibold"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
