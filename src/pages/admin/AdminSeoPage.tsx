import React, { useMemo, useState } from 'react';
import {
  Search,
  Globe,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  FileText,
  MapPin,
  BarChart3,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import {
  CONTENT_CALENDAR_30,
  GBP_OPTIMIZATION_CHECKLIST,
  SEO_ROUTE_INVENTORY,
  ContentStatus,
} from '../../lib/seoData';

type Tab = 'overview' | 'pages' | 'gsc' | 'content' | 'gbp';

export const AdminSeoPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [selectedPath, setSelectedPath] = useState<string>('/');
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All');
  const [gbpDone, setGbpDone] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('aadvik_gbp_checklist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleGbpItem = (id: string) => {
    setGbpDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('aadvik_gbp_checklist', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const indexableCount = useMemo(
    () => SEO_ROUTE_INVENTORY.filter((r) => r.indexable).length,
    []
  );
  const sitemapCount = useMemo(
    () => SEO_ROUTE_INVENTORY.filter((r) => r.inSitemap).length,
    []
  );
  const publishedCount = useMemo(
    () => CONTENT_CALENDAR_30.filter((c) => c.status === 'Published').length,
    []
  );
  const gbpCompletedCount = useMemo(
    () => GBP_OPTIMIZATION_CHECKLIST.filter((i) => gbpDone[i.id]).length,
    [gbpDone]
  );

  const selectedRoute = useMemo(
    () => SEO_ROUTE_INVENTORY.find((r) => r.path === selectedPath) || SEO_ROUTE_INVENTORY[0],
    [selectedPath]
  );

  const filteredCalendar = useMemo(
    () =>
      statusFilter === 'All'
        ? CONTENT_CALENDAR_30
        : CONTENT_CALENDAR_30.filter((item) => item.status === statusFilter),
    [statusFilter]
  );

  const tabs: { id: Tab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview & Audits', icon: ShieldCheck },
    { id: 'pages', label: 'Pages & SERP Preview', icon: Globe },
    { id: 'gsc', label: 'Search Console', icon: BarChart3 },
    { id: 'content', label: 'Content Calendar (30)', icon: FileText },
    { id: 'gbp', label: 'Google Business Profile', icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display flex items-center gap-2.5">
            <Search className="w-7 h-7 text-[#FF6B00]" />
            <span>SEO &amp; Google Ranking Console</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Monitor technical SEO inventory, SERP metadata previews, 30-topic content pipeline, and Google Business Profile readiness.
          </p>
        </div>
        <a
          href="/sitemap.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-[#FF6B00] hover:text-[#EA580C] transition-colors shadow-sm w-fit"
        >
          <span>View sitemap.xml</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                active
                  ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Indexable Core Pages', value: `${indexableCount}`, sub: 'Excluding noindex aliases & admin' },
              { label: 'XML Sitemap Status', value: `${sitemapCount} tracked`, sub: 'Auto-generated on npm run build' },
              { label: 'Blog Articles Published', value: `${publishedCount} / 30`, sub: `${30 - publishedCount} drafts in queue` },
              { label: 'GBP Checklist Done', value: `${gbpCompletedCount} / ${GBP_OPTIMIZATION_CHECKLIST.length}`, sub: 'Manual owner verification' },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1.5 font-display">
                  {card.value}
                </div>
                <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Technical SEO Health Checks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { ok: true, title: 'HTTPS & www Canonical Redirect', note: 'aadvik.solutions → www.aadvik.solutions (301 permanent)' },
                { ok: true, title: 'robots.txt Private Route Blocking', note: 'Blocks /admin, /api, /dashboard, /spicestar, /my-account' },
                { ok: true, title: 'X-Robots-Tag noindex Headers', note: 'Enforced in vercel.json on all private & builder routes' },
                { ok: true, title: 'Pre-rendered Static Meta + JSON-LD', note: 'scripts/generate-og-pages.mjs writes static dist/<route>/index.html' },
                { ok: true, title: '3-Level BreadcrumbList Schema', note: 'Home → Services/Blog/Portfolio → Current Page' },
                { ok: true, title: 'SPA Route Metadata Sync', note: 'RouteSeoManager covers all services, blog & portfolio pages' },
                { ok: false, title: 'Google Search Console API', note: 'Not Connected — authorize via official OAuth to pull live clicks/impressions' },
                { ok: false, title: 'Unused Legacy Videos in public/', note: '~12.6 MB of unreferenced MP4 files flagged for owner cleanup review' },
              ].map((check) => (
                <div
                  key={check.title}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border ${
                    check.ok
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50/70 border-amber-200 text-amber-900'
                  }`}
                >
                  {check.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">{check.title}</div>
                    <div className="opacity-80 mt-0.5">{check.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pages & SERP Preview Tab */}
      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 font-bold text-sm text-slate-900">
              Page Metadata Inventory ({SEO_ROUTE_INVENTORY.length} routes)
            </div>
            <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-100">
              {SEO_ROUTE_INVENTORY.map((route) => {
                const selected = route.path === selectedPath;
                return (
                  <button
                    key={route.path}
                    type="button"
                    onClick={() => setSelectedPath(route.path)}
                    className={`w-full text-left p-3.5 transition-colors flex items-start justify-between gap-3 ${
                      selected ? 'bg-orange-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-slate-900 truncate">
                        {route.path}
                      </div>
                      <div className="text-[11px] text-slate-600 truncate mt-0.5">
                        KW: {route.focusKeyword}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        route.indexable
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {route.indexable ? 'INDEX' : 'NOINDEX'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Eye className="w-4 h-4 text-[#FF6B00]" />
                <span>Google SERP Preview</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[11px] text-slate-500 truncate">
                  {selectedRoute.canonical}
                </div>
                <div className="text-base font-medium text-[#1a0dab] leading-snug">
                  {selectedRoute.title}
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  {selectedRoute.description}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Title Length</span>
                  <span
                    className={`font-bold ${
                      selectedRoute.title.length >= 30 && selectedRoute.title.length <= 68
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {selectedRoute.title.length} chars
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Description Length</span>
                  <span
                    className={`font-bold ${
                      selectedRoute.description.length >= 110 && selectedRoute.description.length <= 180
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {selectedRoute.description.length} chars
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Sitemap Included</span>
                  <span className="font-bold text-slate-800">
                    {selectedRoute.inSitemap ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">Structured Data</span>
                  <span className="font-bold text-slate-800 text-right">
                    {selectedRoute.schemaType}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Metadata source of truth lives in <code className="bg-slate-100 px-1 rounded">scripts/og-routes.mjs</code> and <code className="bg-slate-100 px-1 rounded">src/components/seo/RouteSeoManager.tsx</code> so static HTML and SPA navigation stay in sync.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search Console Tab (Honest Empty / Not Connected State) */}
      {activeTab === 'gsc' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-900">
              <div className="font-bold">Google Search Console: Not Connected</div>
              <p className="mt-1 opacity-90">
                No live OAuth credentials are configured in this environment. Per reporting policy, zero sample or fabricated traffic/ranking numbers are shown. Connect via official Google Search Console OAuth (server-side only — never store secrets in client code).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              'Total Clicks',
              'Total Impressions',
              'Average CTR',
              'Average Position',
              'Indexed Pages',
              'Non-Indexed Pages',
              'Top Performing Keywords',
              'Technical Errors',
            ].map((metric) => (
              <div
                key={metric}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {metric}
                </div>
                <div className="text-lg font-extrabold text-slate-400 mt-2">
                  Data Unavailable
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Not Connected</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs sm:text-sm text-slate-700">
            <h2 className="text-base font-bold text-slate-900">Official Setup Checklist</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>Open <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-[#EA580C] font-semibold hover:underline">Google Search Console</a> and verify Domain Property <code className="bg-slate-100 px-1 rounded">aadvik.solutions</code> via DNS TXT record.</li>
              <li>Submit sitemap URL: <code className="bg-slate-100 px-1 rounded">https://www.aadvik.solutions/sitemap.xml</code>.</li>
              <li>Inspect and request indexing for priority URLs: <code className="bg-slate-100 px-1 rounded">/</code>, <code className="bg-slate-100 px-1 rounded">/services/website-design-development</code>, <code className="bg-slate-100 px-1 rounded">/services/seo-services-raipur</code>, <code className="bg-slate-100 px-1 rounded">/services/digital-marketing</code>, <code className="bg-slate-100 px-1 rounded">/whatsapp-automation</code>.</li>
              <li>Review Coverage / Indexing exclusions and Core Web Vitals report every 2 weeks.</li>
            </ol>
          </div>
        </div>
      )}

      {/* 30-Topic Content Calendar Tab */}
      {activeTab === 'content' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-slate-900">
              Editorial Content Calendar (30 Topics)
            </div>
            <div className="flex gap-2">
              {(['All', 'Published', 'Review', 'Draft'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Topic</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Target Keyword</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCalendar.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-slate-400">{item.id}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {item.slug ? (
                        <a
                          href={`/blog/${item.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#EA580C] hover:underline"
                        >
                          {item.title}
                        </a>
                      ) : (
                        item.title
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{item.category}</td>
                    <td className="py-3 px-4 text-slate-600">{item.targetKeyword}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'Published'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'Review'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GBP Checklist Tab */}
      {activeTab === 'gbp' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Google Business Profile Optimization Checklist
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Never create duplicate listings. Complete these items directly inside your authorized GBP dashboard.
              </p>
            </div>
            <span className="text-xs font-bold text-[#EA580C] bg-orange-50 px-3 py-1 rounded-full border border-orange-200 whitespace-nowrap">
              {gbpCompletedCount} / {GBP_OPTIMIZATION_CHECKLIST.length} Complete
            </span>
          </div>

          <div className="space-y-3">
            {GBP_OPTIMIZATION_CHECKLIST.map((item) => {
              const checked = !!gbpDone[item.id];
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleGbpItem(item.id)}
                    className="mt-1 rounded border-slate-300 text-[#FF6B00] focus:ring-[#FF6B00]"
                  />
                  <div className="text-xs">
                    <div className="font-bold text-slate-900">
                      <span className="text-[#EA580C] uppercase tracking-wider text-[10px] mr-2">
                        {item.section}
                      </span>
                      {item.item}
                    </div>
                    <p className="text-slate-600 mt-1 leading-relaxed">{item.guidance}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
