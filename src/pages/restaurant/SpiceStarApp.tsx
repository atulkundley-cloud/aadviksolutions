import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Download,
  FileText,
  Grid2X2,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  UserCog,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  ALL_ROLES,
  DEFAULT_SETTINGS,
  MENU_CATEGORIES,
  ORDER_TYPE_LABELS,
  SPICE_STAR,
  STARTER_MENU,
  STARTER_TABLES,
  SsBooking,
  SsCustomer,
  SsExpense,
  SsInventoryItem,
  SsMenuItem,
  SsModule,
  SsOrder,
  SsOrderItem,
  SsRole,
  SsSettings,
  SsStaffMember,
  SsTable,
  computeBill,
  deductInventoryForOrder,
  loadAllSpiceStarData,
  openDirectPrintWindow,
} from '../../lib/spiceStarStore';
import {
  AdminPasswordPanel,
  AdminResetPanel,
  ExpensesView,
  InventoryView,
  MenuWithRecipeView,
  PrinterInvoiceStudio,
  ReportsView,
  StaffRightsView,
} from '../../components/restaurant/SpiceStarErpViews';
import { AggregatorHubViews } from '../../components/restaurant/AggregatorHubViews';

const NAV: { id: SsModule; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pos', label: 'POS & Orders', icon: UtensilsCrossed },
  { id: 'tables', label: 'Tables & Floors', icon: Grid2X2 },
  { id: 'kds', label: 'Kitchen (KDS)', icon: ChefHat },
  { id: 'menu', label: 'Food Menu', icon: BookOpen },
  { id: 'bookings', label: 'Party & Events', icon: CalendarClock },
  { id: 'billing', label: 'Billing & GST', icon: FileText },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
  { id: 'aggregators', label: 'Swiggy & Zomato', icon: Link2 },
  { id: 'staff', label: 'Staff & Rights', icon: UserCog },
  { id: 'settings', label: 'Printer & Invoice', icon: Settings },
];

export const SpiceStarApp: React.FC = () => {
  const [ssUser, setSsUser] = useState<{ id: string; email: string } | null>(null);
  const [isSsAuthorized, setIsSsAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [accessDeniedMsg, setAccessDeniedMsg] = useState('');
  const [tab, setTab] = useState<SsModule>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Isolated Spice Star Auth check (ZERO connection to Aadvik Solutions admin_profiles)
  const checkSsAccess = useCallback(async (sessionUser: { id: string; email?: string | null } | null) => {
    if (!supabase || !sessionUser) {
      setSsUser(null);
      setIsSsAuthorized(false);
      setAccessDeniedMsg('');
      setAuthLoading(false);
      return;
    }

    const email = (sessionUser.email || '').toLowerCase();
    setSsUser({ id: sessionUser.id, email });

    const { data, error } = await supabase
      .from('ss_admins')
      .select('id, role, active')
      .or(`user_id.eq.${sessionUser.id},email.eq.${email}`)
      .maybeSingle();

    if (error) {
      // Migration 20261231020000_spice_star_isolated_auth.sql not run yet or table unavailable
      setIsSsAuthorized(false);
      setAccessDeniedMsg(
        'Spice Star isolated auth table (ss_admins) is not configured yet. Please run the SQL migration in Supabase.'
      );
      setAuthLoading(false);
      return;
    }

    if (!data || !data.active) {
      setIsSsAuthorized(false);
      setAccessDeniedMsg(
        `Account "${email}" is not authorized for Spice Star Family Dhaba ERP. Please sign in with your dedicated Spice Star account.`
      );
      setAuthLoading(false);
      return;
    }

    setIsSsAuthorized(true);
    setAccessDeniedMsg('');
    setAuthLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      checkSsAccess(data.session?.user ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      checkSsAccess(session?.user ?? null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [checkSsAccess]);

  // Login + Role selection state
  const [loginRole, setLoginRole] = useState<SsRole>('Admin');
  const [activeRole, setActiveRole] = useState<SsRole>(() => {
    try {
      const saved = sessionStorage.getItem('ss_active_role') as SsRole | null;
      return saved && ALL_ROLES.includes(saved) ? saved : 'Admin';
    } catch {
      return 'Admin';
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // 10-minute inactivity PIN lock state
  const [isLocked, setIsLocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinErr, setPinErr] = useState('');
  const idleTimerRef = useRef<number | null>(null);

  // Standalone Desktop / Mobile PWA Install Prompt
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dashRange, setDashRange] = useState<'today' | '7d' | 'month'>('today');

  // App state
  const [loading, setLoading] = useState(false);
  const [missingTables, setMissingTables] = useState(false);
  const [missingErpTables, setMissingErpTables] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [tables, setTables] = useState<SsTable[]>([]);
  const [menu, setMenu] = useState<SsMenuItem[]>([]);
  const [orders, setOrders] = useState<SsOrder[]>([]);
  const [bookings, setBookings] = useState<SsBooking[]>([]);
  const [customers, setCustomers] = useState<SsCustomer[]>([]);
  const [inventory, setInventory] = useState<SsInventoryItem[]>([]);
  const [expenses, setExpenses] = useState<SsExpense[]>([]);
  const [staff, setStaff] = useState<SsStaffMember[]>([]);
  const [settings, setSettings] = useState<SsSettings>(DEFAULT_SETTINGS);

  // POS state (supports creating NEW or EDITING existing open order!)
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<SsOrder['order_type']>('dine_in');
  const [tableName, setTableName] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [cart, setCart] = useState<SsOrderItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [gstEnabled, setGstEnabled] = useState(true);
  const [payMode, setPayMode] = useState('UPI');
  const [menuFilter, setMenuFilter] = useState('All');
  const [menuSearch, setMenuSearch] = useState('');

  // Simple creation forms
  const [newTable, setNewTable] = useState({ name: '', floor: 'Family AC Hall', capacity: 4 });
  const [newBooking, setNewBooking] = useState({
    guest_name: '',
    phone: '',
    event_type: 'Birthday Party' as SsBooking['event_type'],
    event_date: new Date().toISOString().slice(0, 10),
    event_time: '19:30',
    guests: '' as string | number,
    advance_paid: '' as string | number,
    notes: '',
  });

  useEffect(() => {
    document.title = `${SPICE_STAR.name} — ${SPICE_STAR.tagline}`;
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    // Attach Spice Star's dedicated standalone PWA manifest & icon (ONLY for /spicestar!)
    let manifestLink = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    const prevManifest = manifestLink?.getAttribute('href') || null;
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    manifestLink.href = '/restaurant/manifest.webmanifest';

    let appleIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement | null;
    if (!appleIcon) {
      appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      document.head.appendChild(appleIcon);
    }
    appleIcon.href = SPICE_STAR.logoUrl;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/spicestar-sw.js', { scope: '/spicestar' }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    if (window.matchMedia?.('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      if (manifestLink && prevManifest) manifestLink.href = prevManifest;
    };
  }, []);

  const handleInstallApp = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === 'accepted') setIsInstalled(true);
      setInstallPrompt(null);
    } else {
      setMsg('To install: Open browser menu (⋮ / Share) → "Install app" or "Add to Home Screen".');
    }
  };

  const refresh = useCallback(async () => {
    if (!ssUser || !isSsAuthorized) return;
    setLoading(true);
    setErr('');
    try {
      const d = await loadAllSpiceStarData();
      setMissingTables(d.missingTables);
      setMissingErpTables(d.missingErpTables);
      setTables(d.tables);
      setMenu(d.menu);
      setOrders(d.orders);
      setBookings(d.bookings);
      setCustomers(d.customers);
      setInventory(d.inventory);
      setExpenses(d.expenses);
      setStaff(d.staff);
      setSettings(d.settings);
    } catch (e: any) {
      setErr(e?.message || 'Failed to load restaurant data.');
    } finally {
      setLoading(false);
    }
  }, [ssUser, isSsAuthorized]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // 10-minute inactivity auto-lock timer
  useEffect(() => {
    if (!ssUser || !isSsAuthorized || isLocked) return;
    const lockMs = Math.max(1, Number(settings.lock_minutes || 10)) * 60 * 1000;
    const resetTimer = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => setIsLocked(true), lockMs);
    };
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [ssUser, isSsAuthorized, isLocked, settings.lock_minutes]);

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
      setActiveRole(loginRole);
      try {
        sessionStorage.setItem('ss_active_role', loginRole);
      } catch {}
      setIsLocked(false);
    } catch (er: any) {
      setLoginErr(er?.message || 'Invalid credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinErr('Enter your 6-digit PIN.');
      return;
    }
    const matchingStaff = staff.find((s) => s.active && String(s.pin) === cleaned);
    // Allow configured staff PINs, or default 123456 if no staff PINs created yet
    if (matchingStaff || (staff.length === 0 && cleaned === '123456')) {
      if (matchingStaff) setActiveRole(matchingStaff.role);
      setIsLocked(false);
      setPinInput('');
      setPinErr('');
    } else {
      setPinErr('Invalid PIN. Forgot PIN? Use Logout & Login Again below.');
    }
  };

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem('ss_active_role');
    } catch {}
    setIsLocked(false);
    setPinInput('');
    await supabase?.auth.signOut();
  };

  const saveSettings = async (next: SsSettings) => {
    setSettings(next);
    if (!supabase) return;
    const { error } = await supabase.from('ss_settings').upsert({
      ...next,
      id: 'global',
      updated_at: new Date().toISOString(),
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setMsg('Settings & invoice layout saved!');
  };

  const allowedModules = useMemo<SsModule[]>(
    () => settings.role_permissions[activeRole] || ['dashboard'],
    [settings.role_permissions, activeRole]
  );

  const visibleNav = useMemo(() => NAV.filter((n) => allowedModules.includes(n.id)), [allowedModules]);

  const bill = useMemo(
    () => computeBill(cart, discount, gstEnabled, settings.gst_rate || 5),
    [cart, discount, gstEnabled, settings.gst_rate]
  );

  const addToCart = (item: SsMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((x) => x.menu_id === item.id);
      if (existing) return prev.map((x) => (x.menu_id === item.id ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { menu_id: item.id, name: item.name, price: Number(item.price), qty: 1, diet: item.diet }];
    });
  };

  const decFromCart = (menuId: string) => {
    setCart((prev) =>
      prev.map((x) => (x.menu_id === menuId ? { ...x, qty: x.qty - 1 } : x)).filter((x) => x.qty > 0)
    );
  };

  const topSellingItems = useMemo(() => {
    const qtyByMenuId = new Map<string, number>();
    const qtyByName = new Map<string, number>();
    orders.forEach((o) => {
      (o.items || []).forEach((it) => {
        if (it.menu_id) qtyByMenuId.set(it.menu_id, (qtyByMenuId.get(it.menu_id) || 0) + Number(it.qty || 0));
        if (it.name) qtyByName.set(it.name.toLowerCase(), (qtyByName.get(it.name.toLowerCase()) || 0) + Number(it.qty || 0));
      });
    });
    return menu
      .filter((m) => m.available)
      .map((m) => ({
        item: m,
        sold: qtyByMenuId.get(m.id) || qtyByName.get(m.name.toLowerCase()) || 0,
      }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 6);
  }, [menu, orders]);

  const loadOrderIntoPos = (order: SsOrder) => {
    setEditingOrderId(order.id);
    setOrderType(order.order_type);
    setTableName(order.table_name || '');
    setCustName(order.customer_name || '');
    setCustPhone(order.customer_phone || '');
    setCart(Array.isArray(order.items) ? order.items : []);
    setDiscount(Number(order.discount) || 0);
    setGstEnabled(Number(order.gst_amount) > 0);
    setTab('pos');
    setMsg(`Editing open order ${order.order_number} — add/remove items and Save/KOT or Invoice.`);
  };

  const resetPos = () => {
    setEditingOrderId(null);
    setCart([]);
    setDiscount(0);
    setCustName('');
    setCustPhone('');
    setTableName('');
  };

  const saveOrder = async (mode: 'kot' | 'invoice') => {
    if (!supabase || cart.length === 0) return;
    setErr('');
    setMsg('');

    let savedOrder: SsOrder | null = null;
    if (editingOrderId) {
      const { data, error } = await supabase
        .from('ss_orders')
        .update({
          order_type: orderType,
          table_name: orderType === 'dine_in' ? tableName : '',
          customer_name: custName.trim() || 'Walk-in Guest',
          customer_phone: custPhone.trim(),
          items: cart,
          subtotal: bill.subtotal,
          discount: bill.discount,
          gst_amount: bill.gst_amount,
          total: bill.total,
          ...(mode === 'invoice' ? { payment_status: 'paid', payment_mode: payMode } : {}),
        })
        .eq('id', editingOrderId)
        .select()
        .single();
      if (error) {
        setErr(error.message);
        return;
      }
      savedOrder = data as SsOrder;
      setMsg(`Updated order ${savedOrder.order_number}${mode === 'invoice' ? ' & marked Paid!' : ' (KOT sent)!'}`);
    } else {
      const orderNo = `SS-${Date.now().toString().slice(-6)}`;
      const { data, error } = await supabase
        .from('ss_orders')
        .insert({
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
          payment_status: mode === 'invoice' ? 'paid' : 'unpaid',
          payment_mode: mode === 'invoice' ? payMode : '',
        })
        .select()
        .single();
      if (error) {
        setErr(error.message);
        return;
      }
      savedOrder = data as SsOrder;
      setMsg(`Saved ${orderNo}${mode === 'invoice' ? ' & marked Paid!' : ' & sent to Kitchen (KOT)!'}`);
    }

    // Track customer name & mobile
    const cleanPhone = custPhone.replace(/\D/g, '');
    if (cleanPhone.length >= 10) {
      const existing = customers.find((c) => c.phone === cleanPhone);
      if (existing) {
        await supabase
          .from('ss_customers')
          .update({
            name: custName.trim() || existing.name,
            visits: editingOrderId ? existing.visits : existing.visits + 1,
            total_spend: Number(existing.total_spend) + (mode === 'invoice' ? bill.total : 0),
            last_visit: new Date().toISOString(),
          })
          .eq('id', existing.id);
      } else {
        await supabase.from('ss_customers').insert({
          name: custName.trim() || 'Guest',
          phone: cleanPhone,
          visits: 1,
          total_spend: mode === 'invoice' ? bill.total : 0,
        });
      }
    }

    // Update table status
    if (orderType === 'dine_in' && tableName) {
      const tbl = tables.find((t) => t.name === tableName);
      if (tbl) {
        await supabase
          .from('ss_tables')
          .update({ status: mode === 'invoice' ? 'available' : 'occupied' })
          .eq('id', tbl.id);
      }
    }

    // Real-time inventory deduction when billing / generating invoice
    if (mode === 'invoice' && savedOrder) {
      const deductedCount = await deductInventoryForOrder(
        cart.map((it) => ({ menu_id: it.menu_id, qty: it.qty })),
        menu,
        inventory
      );
      if (deductedCount > 0) {
        setMsg(`Saved ${savedOrder.order_number} & Paid! Auto-deducted ${deductedCount} inventory item(s).`);
      }
    }

    // Direct thermal auto-print!
    if (savedOrder) {
      if (mode === 'kot' && settings.auto_print_kot) {
        openDirectPrintWindow('kot', savedOrder, settings);
      } else if (mode === 'invoice' && settings.auto_print_invoice) {
        openDirectPrintWindow('invoice', savedOrder, settings);
      }
    }

    resetPos();
    await refresh();
  };

  const settleOrder = async (order: SsOrder, mode: string = 'UPI') => {
    if (!supabase) return;
    setErr('');
    const { data, error } = await supabase
      .from('ss_orders')
      .update({ payment_status: 'paid', payment_mode: mode })
      .eq('id', order.id)
      .select()
      .single();
    if (error) {
      setErr(error.message);
      return;
    }
    const settled = data as SsOrder;

    // Free table immediately from Live Tables!
    if (settled.order_type === 'dine_in' && settled.table_name) {
      const tbl = tables.find((t) => t.name === settled.table_name);
      if (tbl) {
        await supabase.from('ss_tables').update({ status: 'available' }).eq('id', tbl.id);
      }
    }

    // Auto-deduct inventory based on saved recipes
    const deductedCount = await deductInventoryForOrder(
      (settled.items || []).map((it) => ({ menu_id: it.menu_id, qty: it.qty })),
      menu,
      inventory
    );

    if (settings.auto_print_invoice) {
      openDirectPrintWindow('invoice', settled, settings);
    }

    setMsg(
      `Bill ${settled.order_number} settled (${mode})! Table cleared${deductedCount > 0 ? ` · ${deductedCount} stock item(s) deducted` : ''}.`
    );
    await refresh();
  };

  // --- AUTH GATE (Role dropdown + Login) ---
  if (authLoading) {
    return <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center text-white text-sm">Loading...</div>;
  }

  if (!ssUser || !isSsAuthorized) {
    return (
      <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center p-4">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-[#1E5635] bg-white">
          <div className="md:col-span-5 bg-gradient-to-b from-[#FFF8F0] to-[#FDEBD4] p-7 sm:p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-r border-orange-200/70">
            <div className="space-y-4 text-center">
              <div className="w-36 h-36 mx-auto rounded-full bg-white p-2 shadow-md border-2 border-[#EA580C]/30 overflow-hidden">
                <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#2B1810]">{SPICE_STAR.name}</h1>
                <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mt-1">{SPICE_STAR.tagline}</p>
                <p className="text-xs text-[#0F3A22] font-semibold mt-1">{SPICE_STAR.message}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {SPICE_STAR.highlights.map((tag) => (
                  <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-[#0F3A22] border border-[#0F3A22]/15">{tag}</span>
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
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">Private Restaurant ERP</p>
              <h2 className="text-2xl font-bold text-[#0F3A22] mt-0.5">Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">Select your role and sign in with your authorized credentials.</p>
            </div>
            {loginErr && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">{loginErr}</div>}
            {accessDeniedMsg && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900 space-y-2">
                <p>{accessDeniedMsg}</p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-bold text-[#EA580C] underline"
                >
                  Sign out &amp; switch account
                </button>
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Who is logging in? (Role)</label>
                <select value={loginRole} onChange={(e) => setLoginRole(e.target.value as SsRole)} className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-200 rounded-xl bg-white focus:border-[#EA580C] focus:outline-none">
                  {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="Authorized Email" className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-[#EA580C] focus:outline-none" />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Password" className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-[#EA580C] focus:outline-none" />
              </div>
              <button type="submit" disabled={signingIn} className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold transition-colors">
                {signingIn ? 'Signing in...' : `Sign In as ${loginRole}`}
              </button>
            </form>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <span>Tech Partner:</span>
              <img src="/logo.png" alt="Aadvik Solutions" className="w-4 h-4 object-contain" />
              <span className="font-semibold text-slate-600">Aadvik Solutions</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 10-MINUTE INACTIVITY 6-DIGIT PIN LOCK SCREEN ---
  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#0F3A22] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-sm w-full p-7 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center text-[#EA580C]">
            <KeyRound className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#0F3A22]">Session Locked</h2>
            <p className="text-xs text-slate-500 mt-1">Locked after {settings.lock_minutes || 10} min inactivity. Enter your 6-digit PIN to continue.</p>
          </div>
          {pinErr && <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">{pinErr}</div>}
          <form onSubmit={handleUnlockPin} className="space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="w-full text-center tracking-[0.5em] text-2xl font-mono py-3 border-2 border-slate-200 rounded-xl focus:border-[#EA580C] focus:outline-none"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold">
              Unlock ERP
            </button>
          </form>
          <button onClick={handleLogout} className="text-xs font-semibold text-slate-500 hover:text-rose-600 underline">
            Forgot PIN? Logout &amp; Login Again
          </button>
        </div>
      </div>
    );
  }

  // Live Dashboard metrics
  const todayStr = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === todayStr);
  const todayRevenue = todayOrders.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.total), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const openOrders = orders.filter((o) => o.payment_status !== 'paid');
  const activeKots = orders.filter((o) => o.kot_status !== 'served').length;
  const occupiedTables = tables.filter((t) => t.status === 'occupied').length;
  const lowStockCount = inventory.filter((i) => Number(i.stock) <= Number(i.min_alert)).length;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-full bg-white p-0.5 shrink-0 overflow-hidden border border-[#EA580C]/60">
          <img src={SPICE_STAR.logoUrl} alt={SPICE_STAR.name} className="w-full h-full object-contain rounded-full" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-white truncate">{settings.business_name}</p>
          <p className="text-[10px] text-orange-300 truncate">{activeRole} Mode</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setTab(item.id); setMobileOpen(false); setMsg(''); setErr(''); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-[#EA580C] text-white shadow-sm' : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <button onClick={() => setIsLocked(true)} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-emerald-100 hover:bg-white/10">
          <KeyRound className="w-3.5 h-3.5" /> Lock Screen (PIN)
        </button>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-orange-200 hover:bg-white/10">
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
        <div className="px-3 flex items-center gap-1.5 text-[10px] text-emerald-100/70">
          <span>Tech Partner:</span>
          <img src="/logo.png" alt="Aadvik Solutions" className="w-3.5 h-3.5 object-contain rounded-sm bg-white p-[1px]" />
          <span className="font-semibold text-emerald-50">Aadvik Solutions</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7FB] text-slate-900">
      <aside className="hidden lg:flex w-60 flex-col bg-[#0F3A22] sticky top-0 h-screen shrink-0 print:hidden">{sidebarContent}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
          <aside className="w-64 bg-[#0F3A22] h-full flex flex-col">
            <div className="flex justify-end p-2"><button onClick={() => setMobileOpen(false)} className="p-2 text-white"><X className="w-5 h-5" /></button></div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </aside>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-orange-200/70 px-4 sm:px-6 h-14 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg border"><Menu className="w-5 h-5" /></button>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#2B1810] truncate">{settings.business_name}</h1>
              <p className="text-[10px] text-slate-500 hidden sm:block">{SPICE_STAR.message} · {settings.phone} · Role: <strong>{activeRole}</strong></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isInstalled && (
              <button
                onClick={handleInstallApp}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0F3A22]/30 bg-emerald-50 hover:bg-emerald-100 text-[#0F3A22] text-xs font-bold"
                title="Install as Desktop / Mobile App"
              >
                <Download className="w-3.5 h-3.5" /> Install App
              </button>
            )}
            <button onClick={refresh} className="p-2 rounded-lg border text-slate-600 hover:bg-slate-50" title="Refresh"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
            <button onClick={() => { resetPos(); setTab('pos'); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold">
              <Plus className="w-3.5 h-3.5" /> New Order
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
          {(missingTables || missingErpTables) && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <strong>One-time Supabase SQL setup:</strong>
              {missingTables && <div>• Run <code>supabase/migrations/20261231000000_spice_star_restaurant.sql</code></div>}
              {missingErpTables && <div>• Run <code>supabase/migrations/20261231010000_spice_star_full_erp.sql</code></div>}
            </div>
          )}
          {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{msg}</div>}
          {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}

          {/* DASHBOARD — Clean PakkaChittha-style Restaurant Operations Console */}
          {tab === 'dashboard' && (() => {
            const now = new Date();
            const todayIso = now.toISOString().slice(0, 10);
            const sevenAgoIso = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
            const monthIso = todayIso.slice(0, 7);
            const inRange = (dStr: string) => {
              const d = (dStr || '').slice(0, 10);
              if (dashRange === 'today') return d === todayIso;
              if (dashRange === '7d') return d >= sevenAgoIso;
              return d.slice(0, 7) === monthIso;
            };
            const rangePaidOrders = orders.filter((o) => o.payment_status === 'paid' && inRange(o.created_at));
            const rangeSales = rangePaidOrders.reduce((s, o) => s + Number(o.total), 0);
            const rangeExpenses = expenses.filter((e) => inRange(e.expense_date)).reduce((s, e) => s + Number(e.amount), 0);
            const rangeProfit = rangeSales - rangeExpenses;
            const availTables = tables.filter((t) => t.status === 'available').length;
            const reservedTables = tables.filter((t) => t.status === 'reserved').length;
            const lowStockItems = inventory.filter((i) => Number(i.stock) <= Number(i.min_alert)).slice(0, 5);
            const recentOrders = orders.slice(0, 5);

            return (
              <div className="space-y-5">
                {/* 1) Hero Control Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#0F172A] text-white text-[10px] font-bold uppercase tracking-wider">Restaurant POS</span>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">● Live Workspace</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{settings.business_name}</h1>
                    <p className="text-xs text-slate-500">{SPICE_STAR.tagline} · {activeRole} Mode</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                      {([['today', 'Today'], ['7d', '7 Days'], ['month', 'This Month']] as const).map(([id, label]) => (
                        <button
                          key={id}
                          onClick={() => setDashRange(id)}
                          className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${dashRange === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <button onClick={refresh} className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600" title="Refresh">
                      <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={() => { resetPos(); setTab('pos'); }} className="px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold shadow-sm inline-flex items-center gap-1.5">
                      <UtensilsCrossed className="w-4 h-4" /> Open Quick POS
                    </button>
                  </div>
                </div>

                {/* 2) 4-Column KPI Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{dashRange === 'today' ? "Today's Sales" : dashRange === '7d' ? '7 Days Sales' : 'Month Sales'}</span>
                      <IndianRupee className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900">₹{rangeSales.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-slate-500">{rangePaidOrders.length} paid orders · <button onClick={() => setTab('reports')} className="text-[#2563EB] font-semibold hover:underline">Full Report</button></div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Tables Status</span>
                      <Grid2X2 className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900">{occupiedTables} Running</div>
                    <div className="text-xs text-slate-500"><span className="text-emerald-600 font-semibold">{availTables} Available</span> · <span className="text-amber-600 font-semibold">{reservedTables} Reserved</span></div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Kitchen Queue</span>
                      <ChefHat className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900">{activeKots} Pending KOTs</div>
                    <div className="text-xs"><button onClick={() => setTab('kds')} className="text-[#2563EB] font-semibold hover:underline">Open Kitchen Display ↗</button></div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Collections &amp; Profit</span>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-extrabold text-emerald-600">₹{rangeProfit.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-slate-500">Expenses: <span className="text-rose-600 font-semibold">₹{rangeExpenses.toLocaleString('en-IN')}</span> · Open Bills: <strong className="text-slate-700">{openOrders.length}</strong></div>
                  </div>
                </div>

                {/* 3) Quick Actions — 8-Tile Restaurant Operations Grid */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Restaurant Operations</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-xs">
                    {([
                      { label: 'Quick POS', icon: UtensilsCrossed, tint: 'bg-emerald-100 text-emerald-700', go: () => { resetPos(); setTab('pos'); } },
                      { label: 'Tables', icon: Grid2X2, tint: 'bg-blue-100 text-blue-700', go: () => setTab('tables') },
                      { label: 'Kitchen KDS', icon: ChefHat, tint: 'bg-amber-100 text-amber-700', go: () => setTab('kds') },
                      { label: 'Menu & AI', icon: BookOpen, tint: 'bg-orange-100 text-orange-700', go: () => setTab('menu') },
                      { label: 'Inventory', icon: Package, tint: 'bg-slate-100 text-slate-700', go: () => setTab('inventory') },
                      { label: 'Bookings', icon: CalendarClock, tint: 'bg-purple-100 text-purple-700', go: () => setTab('bookings') },
                      { label: 'Expenses', icon: Receipt, tint: 'bg-rose-100 text-rose-700', go: () => setTab('expenses') },
                      { label: 'Reports', icon: BarChart3, tint: 'bg-blue-100 text-blue-700', go: () => setTab('reports') },
                    ]).map((tile) => {
                      const Icon = tile.icon;
                      return (
                        <button
                          key={tile.label}
                          onClick={tile.go}
                          className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-colors flex flex-col items-center gap-2 text-center"
                        >
                          <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${tile.tint}`}>
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="font-bold text-slate-800 text-[11px]">{tile.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Unbilled Tables Strip */}
                {openOrders.length > 0 && (
                  <div className="bg-white rounded-2xl border border-orange-200 p-5 space-y-3 shadow-sm">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-900">Live Unbilled Tables &amp; Orders ({openOrders.length})</h3>
                      <button onClick={() => setTab('tables')} className="text-xs font-bold text-[#2563EB] hover:underline">View All Tables ↗</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      {openOrders.map((o) => (
                        <div key={o.id} className="p-3.5 rounded-xl border border-orange-200 bg-orange-50/40 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-slate-900">{o.table_name || ORDER_TYPE_LABELS[o.order_type]}</span>
                            <span className="font-mono text-[10px] font-bold text-[#EA580C]">{o.order_number}</span>
                          </div>
                          <div className="text-[11px] text-slate-600">{o.customer_name} · {(o.items || []).length} items · <strong className="text-slate-900">₹{Number(o.total).toFixed(2)}</strong></div>
                          <div className="flex gap-1.5">
                            <button onClick={() => loadOrderIntoPos(o)} className="flex-1 py-1.5 rounded-lg border bg-white font-bold">Edit / Add</button>
                            <button onClick={() => settleOrder(o, payMode)} className="flex-1 py-1.5 rounded-lg bg-[#16A34A] text-white font-bold">Settle Bill</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4) 3-Column Bottom Cards: Best-Selling | Low-Stock | Recent Orders */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-900">Best-Selling Items</h3>
                      <button onClick={() => setTab('reports')} className="text-xs font-semibold text-[#2563EB] hover:underline">Full Report</button>
                    </div>
                    {topSellingItems.every((x) => x.sold === 0) ? (
                      <p className="text-xs text-slate-400 text-center py-8">No sales data yet.</p>
                    ) : (
                      <div className="divide-y text-xs">
                        {topSellingItems.filter((x) => x.sold > 0).slice(0, 5).map(({ item, sold }) => (
                          <div key={item.id} className="py-2.5 flex justify-between items-center">
                            <span className="font-bold text-slate-800 truncate">{item.name}</span>
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">{sold} sold</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-500" /> Low-Stock Ingredients
                      </h3>
                      <button onClick={() => setTab('inventory')} className="text-xs font-semibold text-[#2563EB] hover:underline">Manage Stock</button>
                    </div>
                    {lowStockItems.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">All stock levels are healthy.</p>
                    ) : (
                      <div className="divide-y text-xs">
                        {lowStockItems.map((it) => (
                          <div key={it.id} className="py-2.5 flex justify-between items-center">
                            <span className="font-bold text-slate-800 truncate">{it.name}</span>
                            <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full shrink-0">{it.stock} {it.unit}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-900">Recent Orders</h3>
                      <button onClick={() => setTab('pos')} className="text-xs font-semibold text-[#2563EB] hover:underline">POS Screen</button>
                    </div>
                    {recentOrders.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">No orders recorded yet.</p>
                    ) : (
                      <div className="divide-y text-xs">
                        {recentOrders.map((o) => (
                          <div key={o.id} className="py-2.5 flex justify-between items-center gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-slate-800 truncate">{o.order_number} · {o.customer_name}</div>
                              <div className="text-[10px] text-slate-400">{ORDER_TYPE_LABELS[o.order_type]}</div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-extrabold text-slate-900">₹{Number(o.total).toFixed(0)}</div>
                              <div className={`text-[9px] font-bold uppercase ${o.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{o.payment_status}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {!isInstalled && (
                  <div className="sm:hidden">
                    <button onClick={handleInstallApp} className="w-full py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Install App on Phone / Desktop
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {tables.length === 0 && !missingTables && (
                    <button onClick={async () => { await supabase?.from('ss_tables').insert(STARTER_TABLES); setMsg('Loaded 6 starter tables.'); refresh(); }} className="px-4 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold">+ Load 6 Starter Tables</button>
                  )}
                  {menu.length === 0 && !missingTables && (
                    <button onClick={async () => { await supabase?.from('ss_menu_items').insert(STARTER_MENU); setMsg('Loaded 12 starter dishes.'); refresh(); }} className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">+ Load 12 Starter Dishes</button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* POS & EDITABLE OPEN ORDERS (Dine-in + Swiggy + Zomato + Takeaway + Delivery) */}
          {tab === 'pos' && (
            <div className="space-y-4">
              {openOrders.length > 0 && (
                <div className="bg-white p-3.5 rounded-2xl border flex gap-2 overflow-x-auto items-center">
                  <span className="text-[11px] font-bold uppercase text-slate-500 shrink-0 mr-1">Open Orders (Tap to Edit):</span>
                  {openOrders.map((o) => (
                    <button key={o.id} onClick={() => loadOrderIntoPos(o)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold shrink-0 ${editingOrderId === o.id ? 'bg-[#0F3A22] text-white border-[#0F3A22]' : 'bg-orange-50 border-orange-200 text-[#EA580C]'}`}>
                      {o.order_number} · {ORDER_TYPE_LABELS[o.order_type]}{o.table_name ? ` (${o.table_name})` : ''} · ₹{o.total}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      placeholder="Search dish by name or category (e.g. Paneer, Biryani, Naan)..."
                      className="w-full pl-10 pr-9 py-2.5 text-xs font-medium bg-white rounded-xl border border-slate-200 focus:border-[#EA580C] focus:outline-none shadow-sm"
                    />
                    {menuSearch && (
                      <button
                        type="button"
                        onClick={() => setMenuSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {['All', ...MENU_CATEGORIES].map((cat) => (
                      <button key={cat} onClick={() => setMenuFilter(cat)} className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 border ${menuFilter === cat ? 'bg-[#0F3A22] text-white border-[#0F3A22]' : 'bg-white border-slate-200'}`}>{cat}</button>
                    ))}
                  </div>

                  {/* Menu Items Grid with Veg (Green) / Non-Veg (Red) + Inline +/- */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {menu
                      .filter((m) => {
                        if (!m.available) return false;
                        if (menuFilter !== 'All' && m.category !== menuFilter) return false;
                        const q = menuSearch.trim().toLowerCase();
                        if (!q) return true;
                        return m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
                      })
                      .map((item) => {
                        const inCart = cart.find((x) => x.menu_id === item.id);
                        const qty = inCart?.qty || 0;
                        const isVeg = item.diet === 'veg';
                        const isEgg = item.diet === 'egg';
                        const badgeCls = isVeg
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : isEgg
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-rose-50 text-rose-700 border-rose-300';
                        const cardBorder = isVeg
                          ? qty > 0 ? 'border-emerald-500 bg-emerald-50/40' : 'border-emerald-200/80 hover:border-emerald-500 bg-white'
                          : isEgg
                            ? qty > 0 ? 'border-amber-500 bg-amber-50/40' : 'border-amber-200/80 hover:border-amber-500 bg-white'
                            : qty > 0 ? 'border-rose-500 bg-rose-50/40' : 'border-rose-200/80 hover:border-rose-500 bg-white';
                        return (
                          <div key={item.id} className={`rounded-xl border-2 p-3 text-left shadow-sm flex flex-col justify-between gap-2 transition-colors ${cardBorder}`}>
                            <button type="button" onClick={() => addToCart(item)} className="text-left space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${badgeCls}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : isEgg ? 'bg-amber-500' : 'bg-rose-600'}`} />
                                  {isVeg ? 'Veg' : isEgg ? 'Egg' : 'Non-Veg'}
                                </span>
                                <span className="text-xs font-extrabold text-[#EA580C]">₹{item.price}</span>
                              </div>
                              <div className={`text-xs font-bold leading-snug ${isVeg ? 'text-emerald-950' : isEgg ? 'text-amber-950' : 'text-rose-950'}`}>{item.name}</div>
                            </button>
                            <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100">
                              <span className="text-[10px] text-slate-400">Qty</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={qty === 0}
                                  onClick={() => decFromCart(item.id)}
                                  className="w-6 h-6 rounded-md border bg-white text-xs font-bold disabled:opacity-30 hover:bg-slate-50"
                                >
                                  −
                                </button>
                                <span className="w-5 text-center text-xs font-extrabold text-slate-900">{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => addToCart(item)}
                                  className={`w-6 h-6 rounded-md text-white text-xs font-bold ${isVeg ? 'bg-emerald-600 hover:bg-emerald-700' : isEgg ? 'bg-amber-500 hover:bg-amber-600' : 'bg-rose-600 hover:bg-rose-700'}`}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* TOP SELLING RECOMMENDATIONS */}
                  {topSellingItems.length > 0 && (
                    <div className="bg-white rounded-2xl border border-orange-200/80 p-4 space-y-2.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#0F3A22]">Top Selling Recommendations</h3>
                        <span className="text-[10px] text-slate-500">Most ordered items first</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {topSellingItems.map(({ item, sold }) => {
                          const qty = cart.find((x) => x.menu_id === item.id)?.qty || 0;
                          const isVeg = item.diet === 'veg';
                          const isEgg = item.diet === 'egg';
                          return (
                            <div key={`top-${item.id}`} className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 text-xs ${isVeg ? 'border-emerald-200 bg-emerald-50/30' : isEgg ? 'border-amber-200 bg-amber-50/30' : 'border-rose-200 bg-rose-50/30'}`}>
                              <div className="min-w-0">
                                <div className={`font-bold truncate text-[11px] ${isVeg ? 'text-emerald-900' : isEgg ? 'text-amber-900' : 'text-rose-900'}`}>{item.name}</div>
                                <div className="text-[10px] text-slate-500">₹{item.price}{sold > 0 ? ` · ${sold} sold` : ''}</div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {qty > 0 && (
                                  <>
                                    <button type="button" onClick={() => decFromCart(item.id)} className="w-5 h-5 rounded border bg-white text-[11px] font-bold">−</button>
                                    <span className="text-[11px] font-bold">{qty}</span>
                                  </>
                                )}
                                <button type="button" onClick={() => addToCart(item)} className={`w-5 h-5 rounded text-white text-[11px] font-bold ${isVeg ? 'bg-emerald-600' : isEgg ? 'bg-amber-500' : 'bg-rose-600'}`}>+</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl border p-5 space-y-3.5 h-fit shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-[#0F3A22]">{editingOrderId ? 'Editing Existing Order' : 'New Order'}</span>
                    {editingOrderId && <button onClick={resetPos} className="text-[11px] font-bold text-rose-600 underline">Cancel Edit</button>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(ORDER_TYPE_LABELS) as SsOrder['order_type'][]).map((ot) => (
                      <button key={ot} onClick={() => setOrderType(ot)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${orderType === ot ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-slate-50 border-slate-200'}`}>
                        {ORDER_TYPE_LABELS[ot]}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {orderType === 'dine_in' && (
                      <select value={tableName} onChange={(e) => setTableName(e.target.value)} className="px-3 py-2 rounded-lg border bg-white col-span-2">
                        <option value="">Select Table</option>
                        {tables.map((t) => <option key={t.id} value={t.name}>{t.name} ({t.floor})</option>)}
                      </select>
                    )}
                    <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Customer Name" className="px-3 py-2 rounded-lg border" />
                    <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="Mobile Number" className="px-3 py-2 rounded-lg border" />
                  </div>
                  <div className="divide-y max-h-52 overflow-y-auto text-xs">
                    {cart.length === 0 && <p className="py-5 text-center text-slate-400">Tap any dish to add</p>}
                    {cart.map((it) => (
                      <div key={it.menu_id} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-semibold flex-1 truncate">{it.name}</span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => setCart((p) => p.map((x) => x.menu_id === it.menu_id ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0))} className="w-6 h-6 rounded border">-</button>
                          <span className="w-5 text-center font-bold">{it.qty}</span>
                          <button onClick={() => setCart((p) => p.map((x) => x.menu_id === it.menu_id ? { ...x, qty: x.qty + 1 } : x))} className="w-6 h-6 rounded border">+</button>
                        </div>
                        <span className="w-14 text-right font-bold">₹{it.price * it.qty}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t space-y-2 text-xs">
                    <div className="flex justify-between items-center"><span>Discount (₹)</span><input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} className="w-20 px-2 py-1 rounded border text-right" /></div>
                    <div className="flex justify-between items-center"><span>Payment Mode</span>
                      <select value={payMode} onChange={(e) => setPayMode(e.target.value)} className="px-2 py-1 rounded border bg-white">
                        <option>UPI</option><option>Cash</option><option>Card</option><option>Online Prepaid</option>
                      </select>
                    </div>
                    <label className="flex justify-between cursor-pointer"><span>GST ({settings.gst_rate}%)</span><input type="checkbox" checked={gstEnabled} onChange={(e) => setGstEnabled(e.target.checked)} /></label>
                    <div className="flex justify-between text-base font-extrabold text-[#0F3A22] pt-2 border-t"><span>Total</span><span>₹{bill.total.toFixed(2)}</span></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button disabled={cart.length === 0} onClick={() => saveOrder('kot')} className="py-2.5 rounded-xl bg-[#0F3A22] hover:bg-[#0a2918] text-white text-xs font-bold disabled:opacity-50 inline-flex items-center justify-center gap-1">
                      <Printer className="w-3.5 h-3.5" /> Save &amp; KOT
                    </button>
                    <button disabled={cart.length === 0} onClick={() => saveOrder('invoice')} className="py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold disabled:opacity-50 inline-flex items-center justify-center gap-1">
                      <Receipt className="w-3.5 h-3.5" /> Save &amp; Invoice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TABLES (Live Unbilled KOT tracking + Instant Settle Bill) */}
          {tab === 'tables' && (
            <div className="space-y-4">
              <form onSubmit={async (e) => { e.preventDefault(); await supabase?.from('ss_tables').insert({ ...newTable, status: 'available' }); setNewTable({ name: '', floor: 'Family AC Hall', capacity: 4 }); refresh(); }} className="bg-white p-4 rounded-2xl border flex flex-wrap gap-2 text-xs">
                <input required value={newTable.name} onChange={(e) => setNewTable({ ...newTable, name: e.target.value })} placeholder="Table Name" className="px-3 py-2 rounded-lg border flex-1 min-w-[140px]" />
                <input value={newTable.floor} onChange={(e) => setNewTable({ ...newTable, floor: e.target.value })} placeholder="Hall / Zone" className="px-3 py-2 rounded-lg border" />
                <input type="number" min={1} value={newTable.capacity} onChange={(e) => setNewTable({ ...newTable, capacity: Number(e.target.value) })} className="w-20 px-3 py-2 rounded-lg border" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F3A22] text-white font-bold">+ Add Table</button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {tables.map((t) => {
                  const liveOrder = openOrders.find((o) => o.order_type === 'dine_in' && o.table_name === t.name);
                  return (
                    <div key={t.id} className={`rounded-2xl border-2 p-4 space-y-2.5 shadow-sm ${liveOrder ? 'bg-orange-50/70 border-[#EA580C]' : 'bg-white border-slate-200'}`}>
                      <div className="flex justify-between">
                        <div>
                          <div className="font-bold text-sm text-[#0F3A22]">{t.name}</div>
                          <div className="text-[11px] text-slate-500">{t.floor} · {t.capacity} seats</div>
                        </div>
                        <button onClick={async () => { await supabase?.from('ss_tables').delete().eq('id', t.id); refresh(); }} className="text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>

                      {liveOrder ? (
                        <div className="space-y-2 pt-1 border-t border-orange-200">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="px-2 py-0.5 rounded-full bg-[#EA580C] text-white font-bold">LIVE KOT</span>
                            <span className="font-mono font-bold text-[#0F3A22]">{liveOrder.order_number}</span>
                          </div>
                          <div className="text-xs font-bold text-[#2B1810]">
                            ₹{Number(liveOrder.total).toFixed(2)} <span className="font-normal text-slate-500">({(liveOrder.items || []).length} items)</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            <button onClick={() => loadOrderIntoPos(liveOrder)} className="py-1.5 rounded-lg border bg-white font-bold">Edit / Add</button>
                            <button onClick={() => openDirectPrintWindow('kot', liveOrder, settings)} className="py-1.5 rounded-lg border bg-white font-bold">KOT</button>
                          </div>
                          <button onClick={() => settleOrder(liveOrder, payMode)} className="w-full py-2 rounded-lg bg-[#0F3A22] hover:bg-[#0a2918] text-white text-xs font-bold">
                            Settle Bill &amp; Invoice
                          </button>
                        </div>
                      ) : (
                        <>
                          <select value={t.status} onChange={async (e) => { await supabase?.from('ss_tables').update({ status: e.target.value }).eq('id', t.id); refresh(); }} className="w-full px-2 py-1.5 rounded-lg border text-xs font-bold bg-white">
                            <option value="available">Available</option><option value="occupied">Occupied</option><option value="reserved">Reserved</option><option value="billed">Billed</option>
                          </select>
                          <button onClick={() => { resetPos(); setOrderType('dine_in'); setTableName(t.name); setTab('pos'); }} className="w-full py-1.5 rounded-lg border border-[#0F3A22]/30 text-[#0F3A22] text-[11px] font-bold hover:bg-emerald-50">
                            + Take Order
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* KDS */}
          {tab === 'kds' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {orders.filter((o) => o.kot_status !== 'served').map((o) => (
                <div key={o.id} className="bg-white rounded-2xl border-2 border-orange-200 p-4 space-y-3 shadow-sm">
                  <div className="flex justify-between"><span className="font-mono font-extrabold text-sm text-[#0F3A22]">{o.order_number}</span><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C]">{ORDER_TYPE_LABELS[o.order_type]}{o.table_name ? ` · ${o.table_name}` : ''}</span></div>
                  <ul className="text-xs space-y-1 border-y py-2">{(o.items || []).map((it, i) => <li key={i} className="flex justify-between"><span>{it.name}</span><strong>×{it.qty}</strong></li>)}</ul>
                  <div className="flex gap-1">{(['pending', 'preparing', 'ready', 'served'] as SsOrder['kot_status'][]).map((st) => <button key={st} onClick={async () => { await supabase?.from('ss_orders').update({ kot_status: st }).eq('id', o.id); refresh(); }} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold capitalize ${o.kot_status === st ? 'bg-[#0F3A22] text-white' : 'bg-slate-100 text-slate-600'}`}>{st}</button>)}</div>
                </div>
              ))}
            </div>
          )}

          {/* MENU (with Bulk Upload + Gemini AI Recipe Manager) */}
          {tab === 'menu' && (
            <MenuWithRecipeView
              menu={menu}
              inventory={inventory}
              gstRate={settings.gst_rate}
              onRefresh={refresh}
              onNotify={setMsg}
            />
          )}

          {/* BOOKINGS (PAX + Advance + Notes) */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await supabase?.from('ss_bookings').insert({
                    guest_name: newBooking.guest_name.trim(),
                    phone: newBooking.phone.trim(),
                    event_type: newBooking.event_type,
                    event_date: newBooking.event_date,
                    event_time: newBooking.event_time,
                    guests: Number(newBooking.guests) || 1,
                    advance_paid: Number(newBooking.advance_paid) || 0,
                    notes: newBooking.notes.trim(),
                    status: 'confirmed',
                  });
                  setNewBooking({ ...newBooking, guest_name: '', phone: '', guests: '', advance_paid: '', notes: '' });
                  setMsg('Party / Event booking saved!');
                  refresh();
                }}
                className="bg-white p-5 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs"
              >
                <input required value={newBooking.guest_name} onChange={(e) => setNewBooking({ ...newBooking, guest_name: e.target.value })} placeholder="Guest Name *" className="px-3 py-2 rounded-lg border" />
                <input required value={newBooking.phone} onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })} placeholder="Phone *" className="px-3 py-2 rounded-lg border" />
                <select value={newBooking.event_type} onChange={(e) => setNewBooking({ ...newBooking, event_type: e.target.value as SsBooking['event_type'] })} className="px-3 py-2 rounded-lg border bg-white"><option>Birthday Party</option><option>Kitty Party</option><option>Family Gathering</option><option>Event Reservation</option></select>
                <input type="date" value={newBooking.event_date} onChange={(e) => setNewBooking({ ...newBooking, event_date: e.target.value })} className="px-3 py-2 rounded-lg border" />
                <input type="time" value={newBooking.event_time} onChange={(e) => setNewBooking({ ...newBooking, event_time: e.target.value })} className="px-3 py-2 rounded-lg border" />
                <input type="number" min={1} value={newBooking.guests} onChange={(e) => setNewBooking({ ...newBooking, guests: e.target.value })} placeholder="PAX (No. of Guests)" className="px-3 py-2 rounded-lg border" />
                <input type="number" min={0} value={newBooking.advance_paid} onChange={(e) => setNewBooking({ ...newBooking, advance_paid: e.target.value })} placeholder="Advance Paid (₹)" className="px-3 py-2 rounded-lg border" />
                <input value={newBooking.notes} onChange={(e) => setNewBooking({ ...newBooking, notes: e.target.value })} placeholder="Note (Decoration / Menu preference...)" className="px-3 py-2 rounded-lg border col-span-2 sm:col-span-3" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F3A22] text-white font-bold">+ Save Booking</button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bookings.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border p-4 text-xs space-y-1">
                    <div className="flex justify-between"><strong className="text-sm text-[#0F3A22]">{b.guest_name}</strong><span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] font-bold">{b.event_type}</span></div>
                    <div>{b.phone} · <strong>{b.guests} PAX</strong> · {b.event_date} {b.event_time}</div>
                    <div>Advance: <strong>₹{b.advance_paid}</strong></div>
                    {b.notes && <div className="text-slate-600 bg-slate-50 border rounded-lg px-2.5 py-1.5 mt-1">Note: {b.notes}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BILLING & GST */}
          {tab === 'billing' && (
            <div className="bg-white rounded-2xl border overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Bill #</th><th>Channel</th><th>Guest</th><th>Total</th><th>Status</th><th className="p-3 text-right">Actions</th></tr></thead>
                <tbody className="divide-y">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-3 font-mono font-bold">{o.order_number}</td>
                      <td>{ORDER_TYPE_LABELS[o.order_type]}</td>
                      <td>{o.customer_name} {o.customer_phone ? `(${o.customer_phone})` : ''}</td>
                      <td className="font-bold">₹{Number(o.total).toFixed(2)}</td>
                      <td>{o.payment_status === 'paid' ? <span className="text-emerald-700 font-bold">Paid ({o.payment_mode})</span> : <span className="text-amber-700 font-bold">Unpaid</span>}</td>
                      <td className="p-3 text-right space-x-1 whitespace-nowrap">
                        <button onClick={() => loadOrderIntoPos(o)} className="px-2 py-1 rounded border text-[10px] font-bold">Edit</button>
                        <button onClick={() => openDirectPrintWindow('kot', o, settings)} className="px-2 py-1 rounded border text-[10px] font-bold">KOT</button>
                        {o.payment_status !== 'paid' && (
                          <button onClick={() => settleOrder(o, payMode)} className="px-2 py-1 rounded bg-[#0F3A22] text-white text-[10px] font-bold">Settle</button>
                        )}
                        <button onClick={() => openDirectPrintWindow('invoice', o, settings)} className="px-2 py-1 rounded bg-[#EA580C] text-white text-[10px] font-bold">Invoice</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'inventory' && (
            <InventoryView
              items={inventory}
              settings={settings}
              onSaveSettings={saveSettings}
              onRefresh={refresh}
              onNotify={setMsg}
            />
          )}
          {tab === 'expenses' && <ExpensesView expenses={expenses} onRefresh={refresh} onNotify={setMsg} />}
          {tab === 'customers' && (
            <div className="bg-white rounded-2xl border overflow-x-auto"><table className="w-full text-xs text-left"><thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Name</th><th>Phone</th><th>Visits</th><th>Total Spend</th></tr></thead><tbody className="divide-y">{customers.map((c) => <tr key={c.id}><td className="p-3 font-bold">{c.name}</td><td className="font-mono">{c.phone}</td><td>{c.visits}</td><td className="font-bold">₹{Number(c.total_spend).toLocaleString('en-IN')}</td></tr>)}</tbody></table></div>
          )}
          {tab === 'reports' && <ReportsView orders={orders} expenses={expenses} inventory={inventory} settings={settings} />}
          {tab === 'aggregators' && (
            <AggregatorHubViews
              menu={menu}
              businessName={settings.business_name}
              businessPhone={settings.phone}
              businessAddress={settings.address}
              onNotify={setMsg}
            />
          )}
          {tab === 'staff' && <StaffRightsView staff={staff} settings={settings} onRefresh={refresh} onSaveSettings={saveSettings} onNotify={setMsg} />}
          {tab === 'settings' && (
            <>
              <PrinterInvoiceStudio settings={settings} onSaveSettings={saveSettings} />
              {activeRole === 'Admin' && ssUser?.email && (
                <>
                  <AdminPasswordPanel adminEmail={ssUser.email} onNotify={setMsg} />
                  <AdminResetPanel adminEmail={ssUser.email} onRefresh={refresh} onNotify={setMsg} />
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
