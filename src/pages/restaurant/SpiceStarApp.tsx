import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Download,
  FileText,
  Grid2X2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  Settings,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import {
  MENU_CATEGORIES,
  ORDER_TYPE_LABELS,
  SPICE_STAR,
  STARTER_MENU,
  STARTER_TABLES,
  SsBooking,
  SsCustomer,
  SsMenuItem,
  SsOrder,
  SsOrderItem,
  SsTable,
  computeBill,
  loadAllSpiceStarData,
} from '../../lib/spiceStarStore';

type Tab =
  | 'dashboard'
  | 'pos'
  | 'tables'
  | 'kds'
  | 'menu'
  | 'bookings'
  | 'billing'
  | 'customers'
  | 'reports'
  | 'settings';

const NAV: { id: Tab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pos', label: 'POS & Orders', icon: UtensilsCrossed },
  { id: 'tables', label: 'Tables & Floors', icon: Grid2X2 },
  { id: 'kds', label: 'Kitchen (KDS)', icon: ChefHat },
  { id: 'menu', label: 'Food Menu', icon: BookOpen },
  { id: 'bookings', label: 'Party & Event Bookings', icon: CalendarClock },
  { id: 'billing', label: 'Billing & GST', icon: FileText },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const SpiceStarApp: React.FC = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // App state
  const [loading, setLoading] = useState(false);
  const [missingTables, setMissingTables] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [tables, setTables] = useState<SsTable[]>([]);
  const [menu, setMenu] = useState<SsMenuItem[]>([]);
  const [orders, setOrders] = useState<SsOrder[]>([]);
  const [bookings, setBookings] = useState<SsBooking[]>([]);
  const [customers, setCustomers] = useState<SsCustomer[]>([]);

  // POS cart state
  const [orderType, setOrderType] = useState<SsOrder['order_type']>('dine_in');
  const [tableName, setTableName] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [cart, setCart] = useState<SsOrderItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [gstEnabled, setGstEnabled] = useState(true);
  const [gstRate, setGstRate] = useState<number>(SPICE_STAR.gstDefault);
  const [menuFilter, setMenuFilter] = useState('All');

  // Forms
  const [newTable, setNewTable] = useState({ name: '', floor: 'Family AC Hall', capacity: 4 });
  const [newItem, setNewItem] = useState({ name: '', category: MENU_CATEGORIES[0], diet: 'veg' as SsMenuItem['diet'], price: 200 });
  const [newBooking, setNewBooking] = useState({
    guest_name: '',
    phone: '',
    event_type: 'Birthday Party' as SsBooking['event_type'],
    event_date: new Date().toISOString().slice(0, 10),
    event_time: '19:30',
    guests: 15,
    advance_paid: 0,
    notes: '',
  });
  const [printOrder, setPrintOrder] = useState<SsOrder | null>(null);

  useEffect(() => {
    document.title = `${SPICE_STAR.name} — ${SPICE_STAR.tagline}`;
    // Prevent search engine indexing on private route
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';
  }, []);

  const refresh = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    setErr('');
    try {
      const d = await loadAllSpiceStarData();
      setMissingTables(d.missingTables);
      setTables(d.tables);
      setMenu(d.menu);
      setOrders(d.orders);
      setBookings(d.bookings);
      setCustomers(d.customers);
    } catch (e: any) {
      setErr(e?.message || 'Failed to load restaurant data.');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSigningIn(true);
    setLoginErr('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
    } catch (er: any) {
      setLoginErr(er?.message || 'Invalid credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  const bill = useMemo(() => computeBill(cart, discount, gstEnabled, gstRate), [cart, discount, gstEnabled, gstRate]);

  const addToCart = (item: SsMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((x) => x.menu_id === item.id);
      if (existing) return prev.map((x) => (x.menu_id === item.id ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { menu_id: item.id, name: item.name, price: Number(item.price), qty: 1, diet: item.diet }];
    });
  };

  const updateCartQty = (menuId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((x) => (x.menu_id === menuId ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const placeOrder = async () => {
    if (!supabase || cart.length === 0) return;
    setErr('');
    setMsg('');
    const orderNo = `SS-${Date.now().toString().slice(-6)}`;
    const { error } = await supabase.from('ss_orders').insert({
      order_number: orderNo,
      order_type: orderType,
      table_name: orderType === 'dine_in' ? tableName : '',
      customer_name: custName.trim() || 'Walk-in Guest',
      customer_phone: custPhone.trim(),
      items: cart,
      subtotal: bill.subtotal,
      discount: bill.discount,
      gst_amount: bill.gst_amount,
      total: bill.total,
      kot_status: 'pending',
      payment_status: 'unpaid',
    });
    if (error) {
      setErr(error.message);
      return;
    }
    // Upsert customer if phone supplied
    if (custPhone.trim()) {
      const cleanPhone = custPhone.replace(/\D/g, '');
      if (cleanPhone.length >= 10) {
        const existing = customers.find((c) => c.phone === cleanPhone);
        if (existing) {
          await supabase
            .from('ss_customers')
            .update({
              name: custName.trim() || existing.name,
              visits: existing.visits + 1,
              total_spend: Number(existing.total_spend) + bill.total,
              last_visit: new Date().toISOString(),
            })
            .eq('id', existing.id);
        } else {
          await supabase.from('ss_customers').insert({
            name: custName.trim() || 'Guest',
            phone: cleanPhone,
            visits: 1,
            total_spend: bill.total,
          });
        }
      }
    }
    if (orderType === 'dine_in' && tableName) {
      const tbl = tables.find((t) => t.name === tableName);
      if (tbl) await supabase.from('ss_tables').update({ status: 'occupied' }).eq('id', tbl.id);
    }
    setCart([]);
    setDiscount(0);
    setCustName('');
    setCustPhone('');
    setMsg(`Order ${orderNo} sent to Kitchen (KDS)!`);
    await refresh();
  };

  const loadStarterTables = async () => {
    if (!supabase) return;
    await supabase.from('ss_tables').insert(STARTER_TABLES);
    setMsg('Added 6 starter tables for Spice Star Family Dhaba!');
    refresh();
  };

  const loadStarterMenu = async () => {
    if (!supabase) return;
    await supabase.from('ss_menu_items').insert(STARTER_MENU);
    setMsg('Added 12 starter Indian Veg & Non-Veg dishes!');
    refresh();
  };

  const exportSalesCsv = () => {
    const header = 'Order No,Type,Customer,Subtotal,Discount,GST,Total,KOT,Payment,Mode,Date\n';
    const body = orders
      .map((o) =>
        [
          o.order_number,
          ORDER_TYPE_LABELS[o.order_type],
          `"${(o.customer_name || '').replace(/"/g, '""')}"`,
          o.subtotal,
          o.discount,
          o.gst_amount,
          o.total,
          o.kot_status,
          o.payment_status,
          o.payment_mode || '',
          new Date(o.created_at).toLocaleString('en-IN'),
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spice-star-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- PRIVATE AUTH GATE ---
  if (authLoading) {
    return <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center text-white text-sm">Loading...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center p-4">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-[#1E5635] bg-white">
          <div className="md:col-span-5 bg-gradient-to-b from-[#FFF8F0] to-[#FDEBD4] p-7 sm:p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-r border-orange-200/70">
            <div className="space-y-4 text-center">
              <div className="w-36 h-36 mx-auto rounded-full bg-white p-2 shadow-md border-2 border-[#EA580C]/30 overflow-hidden">
                <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#2B1810] leading-tight">{SPICE_STAR.name}</h1>
                <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mt-1">{SPICE_STAR.tagline}</p>
                <p className="text-xs text-[#0F3A22] font-semibold mt-1">{SPICE_STAR.message}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {SPICE_STAR.highlights.map((tag) => (
                  <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-[#0F3A22] border border-[#0F3A22]/15">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-[#2B1810]/85 border-t border-orange-200/70 pt-4">
              <p className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" /><span>{SPICE_STAR.address}</span></p>
              <p className="flex items-center gap-2 font-semibold"><Phone className="w-3.5 h-3.5 text-[#EA580C] shrink-0" /><span>{SPICE_STAR.phone}</span></p>
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">Private Management Portal</p>
              <h2 className="text-2xl font-bold text-[#0F3A22] mt-0.5">Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">Sign in with your authorized admin account to manage tables, POS, KDS, party bookings &amp; GST billing.</p>
            </div>
            {user && !isAdmin && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Signed in as <strong>{user.email}</strong>, which does not have management access. Please sign in with an authorized account.
              </div>
            )}
            {loginErr && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">{loginErr}</div>}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="Authorized Email" className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#EA580C]" />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Password" className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#EA580C]" />
              </div>
              <button type="submit" disabled={signingIn} className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold transition-colors disabled:opacity-60">
                {signingIn ? 'Signing in...' : 'Sign In to Restaurant ERP'}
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

  // Live metrics
  const todayStr = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === todayStr);
  const todayRevenue = todayOrders.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.total), 0);
  const activeKots = orders.filter((o) => o.kot_status !== 'served').length;
  const occupiedTables = tables.filter((t) => t.status === 'occupied').length;
  const paidRevenue = orders.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.total), 0);
  const totalGst = orders.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.gst_amount), 0);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-full bg-white p-0.5 shrink-0 overflow-hidden border border-[#EA580C]/60">
          <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-full h-full object-contain rounded-full" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-white truncate">{SPICE_STAR.name}</p>
          <p className="text-[10px] text-orange-300 truncate">{SPICE_STAR.tagline}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setTab(item.id); setMobileOpen(false); setMsg(''); setErr(''); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-[#EA580C] text-white shadow-sm' : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10 space-y-2">
        <button onClick={() => { supabase?.auth.signOut(); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-orange-200 hover:bg-white/10">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
        <p className="px-3 text-[10px] text-emerald-100/60">Powered by <span className="font-semibold text-emerald-50">Aadvik Solutions</span></p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFF8F0] text-slate-900">
      <aside className="hidden lg:flex w-64 flex-col bg-[#0F3A22] sticky top-0 h-screen shrink-0">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
          <aside className="w-72 bg-[#0F3A22] h-full flex flex-col">
            <div className="flex justify-end p-2"><button onClick={() => setMobileOpen(false)} className="p-2 text-white"><X className="w-5 h-5" /></button></div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </aside>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-orange-200/70 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200"><Menu className="w-5 h-5" /></button>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#2B1810] truncate">{SPICE_STAR.name}</h1>
              <p className="text-[10px] text-slate-500 hidden sm:block">{SPICE_STAR.message} · {SPICE_STAR.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" title="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
            <button onClick={() => setTab('pos')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold">
              <Plus className="w-3.5 h-3.5" /> New Order
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
          {missingTables && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>One-time setup:</strong> Run <code>supabase/migrations/20261231000000_spice_star_restaurant.sql</code> in Supabase SQL Editor, then click Refresh.
            </div>
          )}
          {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}

          {/* 1. DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ['Today Revenue', `₹${todayRevenue.toLocaleString('en-IN')}`],
                  ['Active Kitchen KOTs', activeKots],
                  ['Occupied Tables', `${occupiedTables} / ${tables.length}`],
                  ['Party Bookings', bookings.filter((b) => b.status === 'confirmed').length],
                ].map(([label, val]) => (
                  <div key={String(label)} className="bg-white rounded-2xl border border-orange-200/60 p-5 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500">{label}</div>
                    <div className="text-2xl font-extrabold text-[#0F3A22] mt-1">{val}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {tables.length === 0 && !missingTables && <button onClick={loadStarterTables} className="px-4 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold">+ Load 6 Starter Tables</button>}
                {menu.length === 0 && !missingTables && <button onClick={loadStarterMenu} className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">+ Load 12 Starter Dishes</button>}
              </div>
            </div>
          )}

          {/* 2. POS & ORDERS */}
          {tab === 'pos' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {['All', ...MENU_CATEGORIES].map((cat) => (
                    <button key={cat} onClick={() => setMenuFilter(cat)} className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 border ${menuFilter === cat ? 'bg-[#0F3A22] text-white border-[#0F3A22]' : 'bg-white border-slate-200'}`}>
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {menu.filter((m) => m.available && (menuFilter === 'All' || m.category === menuFilter)).map((item) => (
                    <button key={item.id} onClick={() => addToCart(item)} className="bg-white rounded-xl border border-slate-200 hover:border-[#EA580C] p-3.5 text-left transition-colors shadow-sm">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full mb-1.5 ${item.diet === 'veg' ? 'bg-emerald-600' : item.diet === 'egg' ? 'bg-amber-500' : 'bg-rose-600'}`} />
                      <div className="text-xs font-bold text-slate-900">{item.name}</div>
                      <div className="text-xs font-extrabold text-[#EA580C] mt-1">₹{item.price}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit shadow-sm">
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(ORDER_TYPE_LABELS) as SsOrder['order_type'][]).map((ot) => (
                    <button key={ot} onClick={() => setOrderType(ot)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${orderType === ot ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-slate-50 border-slate-200'}`}>
                      {ORDER_TYPE_LABELS[ot]}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {orderType === 'dine_in' && (
                    <select value={tableName} onChange={(e) => setTableName(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white col-span-2">
                      <option value="">Select Table</option>
                      {tables.map((t) => <option key={t.id} value={t.name}>{t.name} ({t.floor})</option>)}
                    </select>
                  )}
                  <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Guest Name" className="px-3 py-2 rounded-lg border border-slate-300" />
                  <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="Phone" className="px-3 py-2 rounded-lg border border-slate-300" />
                </div>

                <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                  {cart.length === 0 && <p className="py-6 text-center text-slate-400">Tap any dish to add</p>}
                  {cart.map((it) => (
                    <div key={it.menu_id} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-semibold flex-1 truncate">{it.name}</span>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateCartQty(it.menu_id, -1)} className="w-6 h-6 rounded border">-</button>
                        <span className="w-5 text-center font-bold">{it.qty}</span>
                        <button onClick={() => updateCartQty(it.menu_id, 1)} className="w-6 h-6 rounded border">+</button>
                      </div>
                      <span className="w-14 text-right font-bold">₹{it.price * it.qty}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span>Discount (₹)</span>
                    <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} className="w-20 px-2 py-1 rounded border text-right" />
                  </div>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Include GST ({gstRate}%)</span>
                    <input type="checkbox" checked={gstEnabled} onChange={(e) => setGstEnabled(e.target.checked)} />
                  </label>
                  <div className="flex justify-between"><span>Subtotal</span><span>₹{bill.subtotal.toFixed(2)}</span></div>
                  {gstEnabled && <div className="flex justify-between"><span>GST</span><span>₹{bill.gst_amount.toFixed(2)}</span></div>}
                  <div className="flex justify-between text-base font-extrabold text-[#0F3A22] pt-2 border-t"><span>Total</span><span>₹{bill.total.toFixed(2)}</span></div>
                </div>

                <button disabled={cart.length === 0} onClick={placeOrder} className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold disabled:opacity-50">
                  Send to Kitchen (KOT)
                </button>
              </div>
            </div>
          )}

          {/* 3. TABLES */}
          {tab === 'tables' && (
            <div className="space-y-4">
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!supabase) return;
                await supabase.from('ss_tables').insert({ ...newTable, status: 'available' });
                setNewTable({ name: '', floor: 'Family AC Hall', capacity: 4 });
                refresh();
              }} className="bg-white p-4 rounded-2xl border flex flex-wrap gap-2 text-xs">
                <input required value={newTable.name} onChange={(e) => setNewTable({ ...newTable, name: e.target.value })} placeholder="Table Name (e.g. Table 5)" className="px-3 py-2 rounded-lg border flex-1 min-w-[140px]" />
                <input value={newTable.floor} onChange={(e) => setNewTable({ ...newTable, floor: e.target.value })} placeholder="Hall / Zone" className="px-3 py-2 rounded-lg border" />
                <input type="number" min={1} value={newTable.capacity} onChange={(e) => setNewTable({ ...newTable, capacity: Number(e.target.value) })} className="w-20 px-3 py-2 rounded-lg border" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F3A22] text-white font-bold">+ Add Table</button>
              </form>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {tables.map((t) => (
                  <div key={t.id} className="bg-white rounded-2xl border p-4 space-y-2 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div><div className="font-bold text-sm">{t.name}</div><div className="text-[11px] text-slate-500">{t.floor} · {t.capacity} seats</div></div>
                      <button onClick={async () => { if (supabase) { await supabase.from('ss_tables').delete().eq('id', t.id); refresh(); } }} className="text-rose-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <select value={t.status} onChange={async (e) => { if (supabase) { await supabase.from('ss_tables').update({ status: e.target.value }).eq('id', t.id); refresh(); } }} className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold capitalize">
                      <option value="available">Available</option>
                      <option value="occupied">Occupied</option>
                      <option value="reserved">Reserved</option>
                      <option value="billed">Billed</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. KITCHEN (KDS) */}
          {tab === 'kds' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.filter((o) => o.kot_status !== 'served').map((o) => (
                <div key={o.id} className="bg-white rounded-2xl border-2 border-orange-200 p-4 space-y-3 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-extrabold text-sm text-[#0F3A22]">{o.order_number}</span>
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] text-[10px] font-bold uppercase">{ORDER_TYPE_LABELS[o.order_type]} {o.table_name ? `· ${o.table_name}` : ''}</span>
                  </div>
                  <ul className="text-xs space-y-1 border-y py-2">
                    {(o.items || []).map((it, idx) => <li key={idx} className="flex justify-between"><span>{it.name}</span><strong>×{it.qty}</strong></li>)}
                  </ul>
                  <div className="flex gap-1.5">
                    {(['pending', 'preparing', 'ready', 'served'] as SsOrder['kot_status'][]).map((st) => (
                      <button key={st} onClick={async () => { if (supabase) { await supabase.from('ss_orders').update({ kot_status: st }).eq('id', o.id); refresh(); } }} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold capitalize ${o.kot_status === st ? 'bg-[#0F3A22] text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {activeKots === 0 && <div className="col-span-full py-12 text-center text-sm text-slate-500">All caught up! No active kitchen tickets.</div>}
            </div>
          )}

          {/* 5. MENU */}
          {tab === 'menu' && (
            <div className="space-y-4">
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!supabase) return;
                await supabase.from('ss_menu_items').insert({ ...newItem, gst_rate: gstRate, available: true });
                setNewItem({ name: '', category: MENU_CATEGORIES[0], diet: 'veg', price: 200 });
                refresh();
              }} className="bg-white p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <input required value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="Dish Name" className="px-3 py-2 rounded-lg border col-span-2 sm:col-span-1" />
                <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="px-3 py-2 rounded-lg border bg-white">
                  {MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select value={newItem.diet} onChange={(e) => setNewItem({ ...newItem, diet: e.target.value as SsMenuItem['diet'] })} className="px-3 py-2 rounded-lg border bg-white">
                  <option value="veg">Veg</option><option value="non_veg">Non-Veg</option><option value="egg">Egg</option>
                </select>
                <input type="number" required value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })} placeholder="Price ₹" className="px-3 py-2 rounded-lg border" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#EA580C] text-white font-bold">+ Add Dish</button>
              </form>
              <div className="bg-white rounded-2xl border overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Dish</th><th>Category</th><th>Type</th><th>Price</th><th className="p-3 text-right">Action</th></tr></thead>
                  <tbody className="divide-y">
                    {menu.map((m) => (
                      <tr key={m.id}>
                        <td className="p-3 font-bold">{m.name}</td><td>{m.category}</td><td className="uppercase">{m.diet}</td><td className="font-bold">₹{m.price}</td>
                        <td className="p-3 text-right"><button onClick={async () => { if (supabase) { await supabase.from('ss_menu_items').delete().eq('id', m.id); refresh(); } }} className="text-rose-500"><Trash2 className="w-4 h-4 inline" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. PARTY & EVENT BOOKINGS */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!supabase) return;
                await supabase.from('ss_bookings').insert({ ...newBooking, status: 'confirmed' });
                setNewBooking({ ...newBooking, guest_name: '', phone: '', notes: '', advance_paid: 0 });
                setMsg('Party / Event booking saved!');
                refresh();
              }} className="bg-white p-5 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <input required value={newBooking.guest_name} onChange={(e) => setNewBooking({ ...newBooking, guest_name: e.target.value })} placeholder="Guest Name *" className="px-3 py-2 rounded-lg border" />
                <input required value={newBooking.phone} onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })} placeholder="Phone *" className="px-3 py-2 rounded-lg border" />
                <select value={newBooking.event_type} onChange={(e) => setNewBooking({ ...newBooking, event_type: e.target.value as SsBooking['event_type'] })} className="px-3 py-2 rounded-lg border bg-white">
                  <option>Birthday Party</option><option>Kitty Party</option><option>Family Gathering</option><option>Event Reservation</option>
                </select>
                <input type="date" value={newBooking.event_date} onChange={(e) => setNewBooking({ ...newBooking, event_date: e.target.value })} className="px-3 py-2 rounded-lg border" />
                <input type="time" value={newBooking.event_time} onChange={(e) => setNewBooking({ ...newBooking, event_time: e.target.value })} className="px-3 py-2 rounded-lg border" />
                <input type="number" min={1} value={newBooking.guests} onChange={(e) => setNewBooking({ ...newBooking, guests: Number(e.target.value) })} placeholder="Guests" className="px-3 py-2 rounded-lg border" />
                <input type="number" min={0} value={newBooking.advance_paid} onChange={(e) => setNewBooking({ ...newBooking, advance_paid: Number(e.target.value) })} placeholder="Advance ₹" className="px-3 py-2 rounded-lg border" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F3A22] text-white font-bold">+ Save Booking</button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border p-4 text-xs space-y-1.5 shadow-sm">
                    <div className="flex justify-between"><strong className="text-sm text-[#0F3A22]">{b.guest_name}</strong><span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] font-bold">{b.event_type}</span></div>
                    <div>{b.phone} · {b.guests} guests · {b.event_date} at {b.event_time}</div>
                    <div>Advance: <strong>₹{b.advance_paid}</strong> · Status: <strong className="capitalize">{b.status}</strong></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. BILLING & GST */}
          {tab === 'billing' && (
            <div className="bg-white rounded-2xl border overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Bill #</th><th>Type</th><th>Guest</th><th>GST</th><th>Total</th><th>Status</th><th className="p-3 text-right">Actions</th></tr></thead>
                <tbody className="divide-y">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-3 font-mono font-bold">{o.order_number}</td>
                      <td>{ORDER_TYPE_LABELS[o.order_type]}</td>
                      <td>{o.customer_name}</td>
                      <td>₹{Number(o.gst_amount).toFixed(2)}</td>
                      <td className="font-bold">₹{Number(o.total).toFixed(2)}</td>
                      <td>{o.payment_status === 'paid' ? <span className="text-emerald-700 font-bold">Paid ({o.payment_mode})</span> : <span className="text-amber-700 font-bold">Unpaid</span>}</td>
                      <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                        {o.payment_status !== 'paid' && (
                          <button onClick={async () => {
                            if (!supabase) return;
                            await supabase.from('ss_orders').update({ payment_status: 'paid', payment_mode: 'UPI/Cash' }).eq('id', o.id);
                            refresh();
                          }} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold">Mark Paid</button>
                        )}
                        <button onClick={() => setPrintOrder(o)} className="px-2.5 py-1 rounded border text-[10px] font-bold inline-flex items-center gap-1"><Printer className="w-3 h-3" /> Print</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 8. CUSTOMERS */}
          {tab === 'customers' && (
            <div className="bg-white rounded-2xl border overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Name</th><th>Phone</th><th>Visits</th><th>Total Spend</th><th>Last Visit</th></tr></thead>
                <tbody className="divide-y">
                  {customers.map((c) => (
                    <tr key={c.id}><td className="p-3 font-bold">{c.name}</td><td className="font-mono">{c.phone}</td><td>{c.visits}</td><td className="font-bold">₹{Number(c.total_spend).toLocaleString('en-IN')}</td><td>{new Date(c.last_visit).toLocaleDateString('en-IN')}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 9. REPORTS */}
          {tab === 'reports' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border"><div className="text-xs text-slate-500">Total Paid Revenue</div><div className="text-2xl font-extrabold text-[#0F3A22] mt-1">₹{paidRevenue.toLocaleString('en-IN')}</div></div>
                <div className="bg-white p-5 rounded-2xl border"><div className="text-xs text-slate-500">Total GST Collected</div><div className="text-2xl font-extrabold text-[#EA580C] mt-1">₹{totalGst.toFixed(2)}</div></div>
                <div className="bg-white p-5 rounded-2xl border"><div className="text-xs text-slate-500">Total Orders</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{orders.length}</div></div>
              </div>
              <button onClick={exportSalesCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3A22] text-white text-xs font-bold"><Download className="w-4 h-4" /> Export Sales CSV</button>
            </div>
          )}

          {/* 10. SETTINGS */}
          {tab === 'settings' && (
            <div className="bg-white rounded-2xl border p-6 space-y-3 text-xs max-w-xl">
              <div className="flex items-center gap-3 pb-3 border-b">
                <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-14 h-14 rounded-full object-contain border" />
                <div>
                  <h2 className="text-base font-extrabold text-[#2B1810]">{SPICE_STAR.name}</h2>
                  <p className="text-[#EA580C] font-bold">{SPICE_STAR.tagline}</p>
                </div>
              </div>
              <p><strong>Brand Message:</strong> {SPICE_STAR.message}</p>
              <p><strong>Contact:</strong> {SPICE_STAR.phone}</p>
              <p><strong>Address:</strong> {SPICE_STAR.address}</p>
              <div className="pt-2">
                <label className="font-bold block mb-1">Default GST Rate (%)</label>
                <input type="number" min={0} max={28} value={gstRate} onChange={(e) => setGstRate(Number(e.target.value) || 0)} className="w-24 px-3 py-1.5 rounded-lg border" />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Printable Receipt Modal */}
      {printOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-3 text-xs shadow-2xl">
            <div className="text-center border-b pb-3">
              <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-14 h-14 mx-auto rounded-full object-contain" />
              <div className="font-extrabold text-sm mt-1">{SPICE_STAR.name}</div>
              <div className="text-[10px] text-slate-500">{SPICE_STAR.address}</div>
              <div className="text-[10px] font-semibold">Ph: {SPICE_STAR.phone}</div>
            </div>
            <div className="flex justify-between"><span>Bill: <strong>{printOrder.order_number}</strong></span><span>{ORDER_TYPE_LABELS[printOrder.order_type]}</span></div>
            <div className="border-y py-2 space-y-1">
              {(printOrder.items || []).map((it, i) => <div key={i} className="flex justify-between"><span>{it.name} ×{it.qty}</span><span>₹{it.price * it.qty}</span></div>)}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{Number(printOrder.subtotal).toFixed(2)}</span></div>
              {Number(printOrder.discount) > 0 && <div className="flex justify-between"><span>Discount</span><span>-₹{Number(printOrder.discount).toFixed(2)}</span></div>}
              <div className="flex justify-between"><span>GST</span><span>₹{Number(printOrder.gst_amount).toFixed(2)}</span></div>
              <div className="flex justify-between font-extrabold text-sm pt-1 border-t"><span>Total</span><span>₹{Number(printOrder.total).toFixed(2)}</span></div>
            </div>
            <div className="text-center text-[10px] text-slate-500 pt-2">{SPICE_STAR.tagline} · Powered by Aadvik Solutions</div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => window.print()} className="flex-1 py-2 rounded-lg bg-[#0F3A22] text-white font-bold">Print</button>
              <button onClick={() => setPrintOrder(null)} className="flex-1 py-2 rounded-lg border font-bold">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
