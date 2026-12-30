import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Link2,
  MessageSquare,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Unplug,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { SsMenuItem } from '../../lib/spiceStarStore';

type Platform = 'swiggy' | 'zomato';
type SubTab = 'integrations' | 'orders' | 'menu' | 'reconciliation' | 'logs';

interface AggIntegration {
  id: string;
  platform: Platform;
  partner_type: 'direct' | 'urbanpiper' | 'other';
  mode: 'sandbox' | 'production';
  status: 'disconnected' | 'pending_approval' | 'connected' | 'error';
  last_sync_at: string | null;
  last_order_sync_at: string | null;
  last_error: string;
}

interface AggOutlet {
  integration_id: string;
  restaurant_name: string;
  restaurant_id: string;
  outlet_id: string;
  contact_phone: string;
  contact_email: string;
  address: string;
}

interface AggCreds {
  integration_id: string;
  client_id_masked: string;
  api_key_masked: string;
  webhook_url: string;
  has_secrets: boolean;
}

interface AggSettings {
  integration_id: string;
  sync_orders: boolean;
  sync_menu: boolean;
  sync_prices: boolean;
  sync_inventory: boolean;
  auto_mark_out_of_stock: boolean;
  sync_order_status: boolean;
  auto_accept_orders: boolean;
  enable_reconciliation: boolean;
}

interface AggOrder {
  id: string;
  platform: Platform;
  platform_order_id: string;
  order_number: string;
  is_sandbox: boolean;
  customer_name: string;
  subtotal: number;
  taxes: number;
  discounts: number;
  platform_charges: number;
  total_amount: number;
  order_status: 'new' | 'accepted' | 'preparing' | 'ready' | 'dispatched' | 'completed' | 'cancelled';
  ordered_at: string;
}

interface AggLog {
  id: string;
  platform: Platform;
  event_type: string;
  order_id: string;
  request_status: string;
  response_status: number | null;
  error_message: string;
  retry_status: string;
  created_at: string;
}

interface AggMapping {
  id: string;
  integration_id: string;
  internal_menu_id: string | null;
  internal_item_name: string;
  internal_price: number;
  internal_available: boolean;
  platform_item_id: string;
  platform_item_name: string;
  platform_price: number | null;
  platform_available: boolean | null;
  sync_state: string;
}

const DEFAULT_PREFS = (integration_id: string): AggSettings => ({
  integration_id,
  sync_orders: true,
  sync_menu: false,
  sync_prices: false,
  sync_inventory: false,
  auto_mark_out_of_stock: false,
  sync_order_status: true,
  auto_accept_orders: false,
  enable_reconciliation: true,
});

const STATUS_BADGES: Record<string, string> = {
  connected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending_approval: 'bg-amber-50 text-amber-800 border-amber-200',
  disconnected: 'bg-slate-100 text-slate-600 border-slate-200',
  error: 'bg-rose-50 text-rose-700 border-rose-200',
};

const ORDER_STATUSES: AggOrder['order_status'][] = [
  'new', 'accepted', 'preparing', 'ready', 'dispatched', 'completed', 'cancelled',
];

export const AggregatorHubViews: React.FC<{
  menu: SsMenuItem[];
  businessName: string;
  businessPhone: string;
  businessAddress: string;
  onNotify: (msg: string) => void;
}> = ({ menu, businessName, businessPhone, businessAddress, onNotify }) => {
  const [subTab, setSubTab] = useState<SubTab>('integrations');
  const [loading, setLoading] = useState(false);
  const [missingMigration, setMissingMigration] = useState(false);

  const [integrations, setIntegrations] = useState<AggIntegration[]>([]);
  const [outlets, setOutlets] = useState<Record<string, AggOutlet>>({});
  const [creds, setCreds] = useState<Record<string, AggCreds>>({});
  const [prefs, setPrefs] = useState<Record<string, AggSettings>>({});
  const [orders, setOrders] = useState<AggOrder[]>([]);
  const [logs, setLogs] = useState<AggLog[]>([]);
  const [mappings, setMappings] = useState<AggMapping[]>([]);

  // Order filters
  const [platformFilter, setPlatformFilter] = useState<'all' | Platform>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AggOrder['order_status']>('all');

  // 5-Step Setup Wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizPlatform, setWizPlatform] = useState<Platform>('swiggy');
  const [wizPartner, setWizPartner] = useState<'direct' | 'urbanpiper' | 'other'>('urbanpiper');
  const [wizMode, setWizMode] = useState<'sandbox' | 'production'>('sandbox');
  const [wizOutlet, setWizOutlet] = useState({
    restaurant_name: businessName,
    restaurant_id: '',
    outlet_id: '',
    contact_phone: businessPhone,
    contact_email: '',
    address: businessAddress,
  });
  const [wizSecrets, setWizSecrets] = useState({
    client_id: '',
    client_secret: '',
    api_key: '',
    access_token: '',
    refresh_token: '',
    webhook_secret: '',
  });
  const [wizTestResult, setWizTestResult] = useState<{ ok: boolean; status: string; message: string } | null>(null);
  const [wizPrefs, setWizPrefs] = useState<Omit<AggSettings, 'integration_id'>>({
    sync_orders: true,
    sync_menu: false,
    sync_prices: false,
    sync_inventory: false,
    auto_mark_out_of_stock: false,
    sync_order_status: true,
    auto_accept_orders: false,
    enable_reconciliation: true,
  });
  const [savingWiz, setSavingWiz] = useState(false);

  // Reconciliation filters
  const [reconPlatform, setReconPlatform] = useState<'all' | Platform>('all');
  const [reconMonth, setReconMonth] = useState(new Date().toISOString().slice(0, 7));

  const loadAll = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const [intR, outR, crR, stR, ordR, logR, mapR] = await Promise.all([
        supabase.from('aggregator_integrations').select('*').order('platform'),
        supabase.from('aggregator_outlets').select('*'),
        supabase.from('aggregator_credentials').select('integration_id,client_id_masked,api_key_masked,webhook_url,has_secrets'),
        supabase.from('aggregator_settings').select('*'),
        supabase.from('aggregator_orders').select('*').order('ordered_at', { ascending: false }).limit(200),
        supabase.from('aggregator_sync_logs').select('*').order('created_at', { ascending: false }).limit(150),
        supabase.from('aggregator_menu_mappings').select('*'),
      ]);

      if (intR.error?.message?.includes('aggregator_integrations')) {
        setMissingMigration(true);
        return;
      }
      setMissingMigration(false);
      setIntegrations((intR.data || []) as AggIntegration[]);

      const oMap: Record<string, AggOutlet> = {};
      (outR.data || []).forEach((o: any) => { oMap[o.integration_id] = o; });
      setOutlets(oMap);

      const cMap: Record<string, AggCreds> = {};
      (crR.data || []).forEach((c: any) => { cMap[c.integration_id] = c; });
      setCreds(cMap);

      const sMap: Record<string, AggSettings> = {};
      (stR.data || []).forEach((s: any) => { sMap[s.integration_id] = s; });
      setPrefs(sMap);

      setOrders((ordR.data || []) as AggOrder[]);
      setLogs((logR.data || []) as AggLog[]);
      setMappings((mapR.data || []) as AggMapping[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openWizard = (plat: Platform) => {
    const existing = integrations.find((i) => i.platform === plat);
    const out = existing ? outlets[existing.id] : undefined;
    const pr = existing ? prefs[existing.id] : undefined;
    setWizPlatform(plat);
    setWizPartner(existing?.partner_type || 'urbanpiper');
    setWizMode(existing?.mode || 'sandbox');
    setWizOutlet({
      restaurant_name: out?.restaurant_name || businessName,
      restaurant_id: out?.restaurant_id || '',
      outlet_id: out?.outlet_id || '',
      contact_phone: out?.contact_phone || businessPhone,
      contact_email: out?.contact_email || '',
      address: out?.address || businessAddress,
    });
    setWizSecrets({ client_id: '', client_secret: '', api_key: '', access_token: '', refresh_token: '', webhook_secret: '' });
    if (pr) {
      setWizPrefs({
        sync_orders: pr.sync_orders,
        sync_menu: pr.sync_menu,
        sync_prices: pr.sync_prices,
        sync_inventory: pr.sync_inventory,
        auto_mark_out_of_stock: pr.auto_mark_out_of_stock,
        sync_order_status: pr.sync_order_status,
        auto_accept_orders: pr.auto_accept_orders,
        enable_reconciliation: pr.enable_reconciliation,
      });
    }
    setWizTestResult(null);
    setWizardStep(1);
    setWizardOpen(true);
  };

  const runTestConnection = async (plat: Platform, mode: 'sandbox' | 'production', rId: string, oId: string, key = '', cid = '') => {
    const resp = await fetch(`/api/aggregators?action=test-connection&platform=${plat}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: plat, mode, restaurant_id: rId, outlet_id: oId, api_key: key, client_id: cid }),
    });
    return resp.json();
  };

  const saveWizard = async () => {
    if (!supabase) return;
    setSavingWiz(true);
    try {
      const target = integrations.find((i) => i.platform === wizPlatform);
      if (!target) return;

      const testStatus = wizTestResult?.status || 'pending_approval';
      await supabase
        .from('aggregator_integrations')
        .update({
          partner_type: wizPartner,
          mode: wizMode,
          status: testStatus === 'error' ? 'error' : 'pending_approval',
          last_sync_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', target.id);

      await supabase.from('aggregator_outlets').upsert({
        integration_id: target.id,
        ...wizOutlet,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'integration_id' });

      await supabase.from('aggregator_settings').upsert({
        integration_id: target.id,
        ...wizPrefs,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'integration_id' });

      // Save encrypted secrets server-side only!
      await fetch(`/api/aggregators?action=save-config&platform=${wizPlatform}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ integration_id: target.id, ...wizSecrets }),
      });

      onNotify(`${wizPlatform.toUpperCase()} configuration saved (${wizMode === 'sandbox' ? 'Sandbox' : 'Pending Approval'}).`);
      setWizardOpen(false);
      loadAll();
    } finally {
      setSavingWiz(false);
    }
  };

  const disconnectPlatform = async (it: AggIntegration) => {
    if (!supabase) return;
    if (!window.confirm(`Disconnect ${it.platform.toUpperCase()}? Historical orders will be preserved.`)) return;
    await supabase.from('aggregator_integrations').update({ status: 'disconnected', updated_at: new Date().toISOString() }).eq('id', it.id);
    onNotify(`${it.platform.toUpperCase()} disconnected.`);
    loadAll();
  };

  const sendSandboxOrder = async (plat: Platform) => {
    const sampleItems = menu.slice(0, 2).map((m) => ({ name: m.name, qty: 1, price: Number(m.price) }));
    const fallbackItems = sampleItems.length > 0 ? sampleItems : [{ name: 'Paneer Butter Masala', qty: 1, price: 260 }, { name: 'Butter Naan', qty: 2, price: 45 }];
    const sub = fallbackItems.reduce((s, x) => s + x.qty * x.price, 0);
    const taxes = Number((sub * 0.05).toFixed(2));
    const resp = await fetch(`/api/aggregators?action=webhook&platform=${plat}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform_order_id: `SBX-${Date.now()}`,
        event_type: 'order.created',
        is_sandbox: true,
        customer_name: 'Sandbox Test Customer',
        subtotal: sub,
        taxes,
        discounts: 0,
        platform_charges: 0,
        total_amount: Number((sub + taxes).toFixed(2)),
        items: fallbackItems,
      }),
    });
    const json = await resp.json();
    if (json.ok) {
      onNotify(`Created clearly-labeled SANDBOX ${plat.toUpperCase()} order!`);
      loadAll();
    } else {
      onNotify(json.error || 'Could not create sandbox order (ensure SQL migration is run).');
    }
  };

  const updateOrderStatus = async (ord: AggOrder, status: AggOrder['order_status']) => {
    if (!supabase) return;
    await supabase.from('aggregator_orders').update({ order_status: status, updated_at: new Date().toISOString() }).eq('id', ord.id);
    await fetch(`/api/aggregators?action=update-status&platform=${ord.platform}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: ord.platform_order_id, status }),
    });
    onNotify(`Updated ${ord.order_number} → ${status.toUpperCase()}.`);
    loadAll();
  };

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          (platformFilter === 'all' || o.platform === platformFilter) &&
          (statusFilter === 'all' || o.order_status === statusFilter)
      ),
    [orders, platformFilter, statusFilter]
  );

  // Reconciliation summary (computed honestly as ESTIMATED unless confirmed settlement rows exist)
  const reconOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          (reconPlatform === 'all' || o.platform === reconPlatform) &&
          (o.ordered_at || '').slice(0, 7) === reconMonth
      ),
    [orders, reconPlatform, reconMonth]
  );
  const reconGross = reconOrders.reduce((s, o) => s + Number(o.subtotal || 0), 0);
  const reconTax = reconOrders.reduce((s, o) => s + Number(o.taxes || 0), 0);
  const reconDisc = reconOrders.reduce((s, o) => s + Number(o.discounts || 0), 0);
  const reconCharges = reconOrders.reduce((s, o) => s + Number(o.platform_charges || 0), 0);
  const reconCancelled = reconOrders.filter((o) => o.order_status === 'cancelled').length;
  const reconNet = reconOrders.filter((o) => o.order_status !== 'cancelled').reduce((s, o) => s + Number(o.total_amount || 0), 0) - reconCharges;

  const exportReconCsv = () => {
    const hdr = 'Platform,OrderID,Date,Gross,Taxes,Discounts,PlatformCharges,Total,Status,SettlementType\n';
    const body = reconOrders.map((o) => [o.platform, o.platform_order_id, o.ordered_at.slice(0, 10), o.subtotal, o.taxes, o.discounts, o.platform_charges, o.total_amount, o.order_status, 'estimated'].join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([hdr + body], { type: 'text/csv;charset=utf-8;' }));
    a.download = `aggregator-reconciliation-${reconMonth}.csv`;
    a.click();
  };

  const webhookUrlBase = `${typeof window !== 'undefined' ? window.location.origin : 'https://www.aadvik.solutions'}/api/aggregators?action=webhook&platform=${wizPlatform}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F3A22]">Swiggy &amp; Zomato Integration Hub</h2>
          <p className="text-xs text-slate-500">
            Official Partner / Certified Middleware architecture · Honest Sandbox &amp; Pending Approval status
          </p>
        </div>
        <button onClick={loadAll} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-white text-xs font-bold">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {missingMigration && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <strong>One-time Supabase SQL setup required:</strong>
          <div>Run <code>supabase/migrations/20261231040000_aggregator_integrations.sql</code> in Supabase SQL Editor to enable all 11 aggregator tables.</div>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        {([
          ['integrations', 'Food Aggregators'],
          ['orders', `Unified Orders (${orders.length})`],
          ['menu', 'Menu Mapping'],
          ['reconciliation', 'Reconciliation Report'],
          ['logs', `Integration Logs (${logs.length})`],
        ] as [SubTab, string][]).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setSubTab(id)}
            className={`px-3.5 py-2 rounded-xl font-bold border ${
              subTab === id ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1) FOOD AGGREGATORS CARDS */}
      {subTab === 'integrations' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
            <div>
              <strong>Official Onboarding Notice:</strong> Swiggy &amp; Zomato do not offer public self-serve POS APIs. Live two-way orders require either a <strong>Direct Enterprise Partnership</strong> or a <strong>Certified Middleware Partner (e.g., UrbanPiper)</strong>. Until authorized credentials are issued, integrations safely operate in <strong>Sandbox / Pending Approval</strong> mode.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['swiggy', 'zomato'] as Platform[]).map((plat) => {
              const row = integrations.find((i) => i.platform === plat);
              const out = row ? outlets[row.id] : undefined;
              const cr = row ? creds[row.id] : undefined;
              const status = row?.status || 'disconnected';
              const brandColor = plat === 'swiggy' ? 'bg-[#FC8019]' : 'bg-[#E23744]';

              return (
                <div key={plat} className="bg-white rounded-2xl border p-5 space-y-4 shadow-sm">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl ${brandColor} text-white font-black text-lg flex items-center justify-center uppercase`}>
                        {plat[0]}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold capitalize text-slate-900">{plat}</h3>
                        <p className="text-[11px] text-slate-500 uppercase font-semibold">
                          {row?.partner_type || 'direct'} · {row?.mode || 'sandbox'} mode
                        </p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase ${STATUS_BADGES[status]}`}>
                      {status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border">
                    <div><span className="text-slate-400 block text-[10px]">Restaurant</span><strong>{out?.restaurant_name || businessName}</strong></div>
                    <div><span className="text-slate-400 block text-[10px]">Outlet ID</span><strong className="font-mono">{out?.outlet_id || 'Not set'}</strong></div>
                    <div><span className="text-slate-400 block text-[10px]">API Credentials</span><strong>{cr?.has_secrets ? `Encrypted (${cr.api_key_masked || cr.client_id_masked || 'Saved'})` : 'Not configured'}</strong></div>
                    <div><span className="text-slate-400 block text-[10px]">Last Sync</span><strong>{row?.last_sync_at ? new Date(row.last_sync_at).toLocaleString('en-IN') : 'Never'}</strong></div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <button onClick={() => openWizard(plat)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white font-bold">
                      <Link2 className="w-3.5 h-3.5" /> {status === 'disconnected' ? 'Connect / Setup Wizard' : 'Configure'}
                    </button>
                    <button
                      onClick={async () => {
                        const r = await runTestConnection(plat, row?.mode || 'sandbox', out?.restaurant_id || '', out?.outlet_id || '');
                        onNotify(r.message || 'Connection test logged.');
                        loadAll();
                      }}
                      className="px-3 py-2 rounded-xl border bg-white font-bold"
                    >
                      Test Connection
                    </button>
                    <button onClick={() => sendSandboxOrder(plat)} className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-[#EA580C] font-bold">
                      + Sandbox Test Order
                    </button>
                    {row && status !== 'disconnected' && (
                      <button onClick={() => disconnectPlatform(row)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 font-bold">
                        <Unplug className="w-3.5 h-3.5" /> Disconnect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2) CENTRALIZED UNIFIED ORDERS */}
      {subTab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border p-3 flex flex-wrap gap-1.5 text-xs items-center">
            {(['all', 'swiggy', 'zomato'] as const).map((p) => (
              <button key={p} onClick={() => setPlatformFilter(p)} className={`px-3 py-1.5 rounded-lg font-bold capitalize border ${platformFilter === p ? 'bg-[#0F3A22] text-white border-[#0F3A22]' : 'bg-slate-50'}`}>
                {p}
              </button>
            ))}
            <span className="mx-1 text-slate-300">|</span>
            {(['all', ...ORDER_STATUSES] as const).map((st) => (
              <button key={st} onClick={() => setStatusFilter(st)} className={`px-2.5 py-1 rounded-lg font-semibold capitalize border text-[11px] ${statusFilter === st ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white'}`}>
                {st}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr><th className="p-3">Order #</th><th>Platform</th><th>Customer</th><th>Total</th><th>Status</th><th className="p-3 text-right">Update Status</th></tr>
              </thead>
              <tbody className="divide-y">
                {filteredOrders.length === 0 && (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">No aggregator orders yet. Try <strong>+ Sandbox Test Order</strong> in the Food Aggregators tab.</td></tr>
                )}
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3 font-mono font-bold">
                      {o.order_number}
                      {o.is_sandbox && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">SANDBOX</span>}
                    </td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-full text-white font-bold uppercase text-[10px] ${o.platform === 'swiggy' ? 'bg-[#FC8019]' : 'bg-[#E23744]'}`}>
                        {o.platform}
                      </span>
                    </td>
                    <td>{o.customer_name}</td>
                    <td className="font-bold">₹{Number(o.total_amount).toFixed(2)}</td>
                    <td className="uppercase font-bold text-[10px]">{o.order_status}</td>
                    <td className="p-3 text-right">
                      <select value={o.order_status} onChange={(e) => updateOrderStatus(o, e.target.value as AggOrder['order_status'])} className="px-2 py-1 rounded border text-[11px] font-semibold bg-white">
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3) MENU MAPPING */}
      {subTab === 'menu' && (
        <div className="bg-white rounded-2xl border p-5 space-y-4 text-xs">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F3A22]">Internal Menu ↔ Swiggy / Zomato Mapping</h3>
              <p className="text-slate-500">Detects unmapped items, price mismatches, and availability mismatches. Master menu is never overwritten automatically.</p>
            </div>
            <button
              onClick={async () => {
                await fetch('/api/aggregators?action=sync-menu&platform=swiggy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
                onNotify('Menu sync queued (Pending Approval / Sandbox mode). Check Integration Logs.');
                loadAll();
              }}
              className="px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white font-bold"
            >
              Preview &amp; Queue Sync
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr><th className="p-2.5">Internal Dish</th><th>Price</th><th>Mapped ID</th><th>State</th></tr>
              </thead>
              <tbody className="divide-y">
                {menu.map((m) => {
                  const mp = mappings.find((x) => x.internal_menu_id === m.id);
                  const state = mp?.sync_state || 'unmapped';
                  return (
                    <tr key={m.id}>
                      <td className="p-2.5 font-bold">{m.name}</td>
                      <td>₹{m.price}</td>
                      <td className="font-mono text-slate-500">{mp?.platform_item_id || '—'}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${state === 'mapped' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {state.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4) RECONCILIATION REPORT */}
      {subTab === 'reconciliation' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div className="flex gap-2 items-center text-xs">
              <input type="month" value={reconMonth} onChange={(e) => setReconMonth(e.target.value)} className="px-3 py-2 rounded-xl border bg-white" />
              <select value={reconPlatform} onChange={(e) => setReconPlatform(e.target.value as any)} className="px-3 py-2 rounded-xl border bg-white font-bold">
                <option value="all">All Platforms</option>
                <option value="swiggy">Swiggy</option>
                <option value="zomato">Zomato</option>
              </select>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold text-[10px]">
                ESTIMATED (Awaiting Platform Payout Feed)
              </span>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={exportReconCsv} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0F3A22] text-white font-bold"><Download className="w-3.5 h-3.5" /> CSV</button>
              <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border bg-white font-bold"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button
                onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Aggregator Reconciliation (${reconMonth})\nOrders: ${reconOrders.length}\nGross: ₹${reconGross.toFixed(2)}\nTaxes: ₹${reconTax.toFixed(2)}\nEst. Net: ₹${reconNet.toFixed(2)}`)}`, '_blank')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#25D366] text-white font-bold"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Share
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            {[
              ['Total Orders', reconOrders.length],
              ['Gross Value', `₹${reconGross.toFixed(0)}`],
              ['Discounts', `₹${reconDisc.toFixed(0)}`],
              ['Taxes', `₹${reconTax.toFixed(0)}`],
              ['Cancelled', reconCancelled],
              ['Est. Net Settlement', `₹${reconNet.toFixed(0)}`],
            ].map(([label, val]) => (
              <div key={String(label)} className="bg-white p-4 rounded-2xl border shadow-sm">
                <div className="text-[11px] text-slate-500">{label}</div>
                <div className="text-xl font-extrabold text-[#0F3A22] mt-1">{val}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5) INTEGRATION LOGS */}
      {subTab === 'logs' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr><th className="p-3">Time</th><th>Platform</th><th>Event</th><th>Order ID</th><th>Status</th><th>Message (Secrets Redacted)</th><th className="p-3 text-right">Retry</th></tr>
            </thead>
            <tbody className="divide-y">
              {logs.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-400">No sync logs yet.</td></tr>}
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString('en-IN')}</td>
                  <td className="uppercase font-bold">{l.platform}</td>
                  <td className="font-mono">{l.event_type}</td>
                  <td className="font-mono">{l.order_id || '—'}</td>
                  <td><span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold uppercase text-[10px]">{l.request_status}</span></td>
                  <td className="text-slate-600 max-w-xs truncate">{l.error_message || 'OK'}</td>
                  <td className="p-3 text-right">
                    {(l.request_status === 'failed' || l.retry_status === 'pending') && (
                      <button
                        onClick={async () => {
                          await fetch('/api/aggregators?action=retry-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ log_id: l.id }) });
                          onNotify('Retry queued.');
                          loadAll();
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border text-[10px] font-bold"
                      >
                        <RotateCcw className="w-3 h-3" /> Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5-STEP ADMIN SETUP WIZARD MODAL */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-[#FFF8F0]">
              <div>
                <h3 className="text-base font-extrabold text-[#0F3A22] capitalize">{wizPlatform} Setup Wizard — Step {wizardStep} of 5</h3>
                <p className="text-[11px] text-slate-500">Zero code required · Secrets encrypted server-side (AES-256-GCM)</p>
              </div>
              <button onClick={() => setWizardOpen(false)} className="p-1.5 rounded-lg border bg-white"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              {wizardStep === 1 && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold block mb-1">Platform</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['swiggy', 'zomato'] as Platform[]).map((p) => (
                        <button key={p} type="button" onClick={() => setWizPlatform(p)} className={`p-3 rounded-xl border-2 font-bold capitalize ${wizPlatform === p ? 'border-[#EA580C] bg-orange-50' : 'border-slate-200'}`}>{p}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Integration Route</label>
                    <select value={wizPartner} onChange={(e) => setWizPartner(e.target.value as any)} className="w-full px-3 py-2.5 rounded-xl border bg-white font-semibold">
                      <option value="urbanpiper">Certified Middleware Hub (e.g., UrbanPiper — Recommended)</option>
                      <option value="direct">Direct Official {wizPlatform.toUpperCase()} Partner API</option>
                      <option value="other">Other Approved Integration Partner</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Environment Mode</label>
                    <select value={wizMode} onChange={(e) => setWizMode(e.target.value as any)} className="w-full px-3 py-2.5 rounded-xl border bg-white font-semibold">
                      <option value="sandbox">Sandbox / Test Mode (Safe before approval)</option>
                      <option value="production">Production (Requires approved API credentials)</option>
                    </select>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="font-bold block mb-1">Restaurant Name</label><input value={wizOutlet.restaurant_name} onChange={(e) => setWizOutlet({ ...wizOutlet, restaurant_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
                  <div><label className="font-bold block mb-1">Restaurant ID *</label><input value={wizOutlet.restaurant_id} onChange={(e) => setWizOutlet({ ...wizOutlet, restaurant_id: e.target.value })} placeholder="e.g. SWG-R-1024" className="w-full px-3 py-2 rounded-lg border" /></div>
                  <div><label className="font-bold block mb-1">Outlet ID *</label><input value={wizOutlet.outlet_id} onChange={(e) => setWizOutlet({ ...wizOutlet, outlet_id: e.target.value })} placeholder="e.g. OUT-01" className="w-full px-3 py-2 rounded-lg border" /></div>
                  <div><label className="font-bold block mb-1">Registered Contact</label><input value={wizOutlet.contact_phone} onChange={(e) => setWizOutlet({ ...wizOutlet, contact_phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
                  <div className="sm:col-span-2"><label className="font-bold block mb-1">Registered Email</label><input value={wizOutlet.contact_email} onChange={(e) => setWizOutlet({ ...wizOutlet, contact_email: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
                  <div className="sm:col-span-2"><label className="font-bold block mb-1">Address</label><input value={wizOutlet.address} onChange={(e) => setWizOutlet({ ...wizOutlet, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border">
                    <div className="font-bold text-[10px] uppercase text-slate-500">Generated Webhook URL (Copy to Partner Portal)</div>
                    <div className="font-mono text-[11px] break-all mt-1 flex items-center gap-1">{webhookUrlBase} <ExternalLink className="w-3 h-3 shrink-0" /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label className="font-bold block mb-1">Client ID</label><input value={wizSecrets.client_id} onChange={(e) => setWizSecrets({ ...wizSecrets, client_id: e.target.value })} placeholder="Optional for Sandbox" className="w-full px-3 py-2 rounded-lg border" /></div>
                    <div><label className="font-bold block mb-1">Client Secret</label><input type="password" value={wizSecrets.client_secret} onChange={(e) => setWizSecrets({ ...wizSecrets, client_secret: e.target.value })} placeholder="••••••••" className="w-full px-3 py-2 rounded-lg border" /></div>
                    <div><label className="font-bold block mb-1">API Key</label><input type="password" value={wizSecrets.api_key} onChange={(e) => setWizSecrets({ ...wizSecrets, api_key: e.target.value })} placeholder="••••••••" className="w-full px-3 py-2 rounded-lg border" /></div>
                    <div><label className="font-bold block mb-1">Webhook Signing Secret</label><input type="password" value={wizSecrets.webhook_secret} onChange={(e) => setWizSecrets({ ...wizSecrets, webhook_secret: e.target.value })} placeholder="HMAC SHA-256 secret" className="w-full px-3 py-2 rounded-lg border" /></div>
                  </div>
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-3 text-center py-4">
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await runTestConnection(wizPlatform, wizMode, wizOutlet.restaurant_id, wizOutlet.outlet_id, wizSecrets.api_key, wizSecrets.client_id);
                      setWizTestResult(r);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0F3A22] text-white font-bold"
                  >
                    Run Connection Verification
                  </button>
                  {wizTestResult && (
                    <div className={`p-3.5 rounded-xl border text-left flex items-start gap-2 ${wizTestResult.ok ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
                      {wizTestResult.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                      <div>{wizTestResult.message}</div>
                    </div>
                  )}
                </div>
              )}

              {wizardStep === 5 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {([
                    ['sync_orders', 'Enable Order Synchronization'],
                    ['sync_menu', 'Enable Menu Synchronization'],
                    ['sync_prices', 'Enable Price Synchronization'],
                    ['sync_inventory', 'Enable Inventory Availability Sync'],
                    ['auto_mark_out_of_stock', 'Auto Mark Out of Stock'],
                    ['sync_order_status', 'Enable Order Status Sync'],
                    ['auto_accept_orders', 'Auto-Accept Orders (if supported)'],
                    ['enable_reconciliation', 'Enable Sales Reconciliation'],
                  ] as [keyof Omit<AggSettings, 'integration_id'>, string][]).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 p-2.5 rounded-xl border bg-slate-50 font-semibold">
                      <input type="checkbox" checked={wizPrefs[key]} onChange={(e) => setWizPrefs({ ...wizPrefs, [key]: e.target.checked })} />
                      {label}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t flex justify-between bg-slate-50">
              <button disabled={wizardStep === 1} onClick={() => setWizardStep((s) => Math.max(1, s - 1))} className="px-4 py-2 rounded-xl border bg-white text-xs font-bold disabled:opacity-40">Back</button>
              {wizardStep < 5 ? (
                <button onClick={() => setWizardStep((s) => Math.min(5, s + 1))} className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button disabled={savingWiz} onClick={saveWizard} className="px-5 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold">
                  {savingWiz ? 'Saving...' : 'Save & Finish'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
