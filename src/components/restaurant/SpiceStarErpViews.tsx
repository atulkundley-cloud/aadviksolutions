import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  MessageSquare,
  Plus,
  Printer,
  Share2,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  ALL_MODULES,
  ALL_ROLES,
  EXPENSE_CATEGORIES,
  ORDER_TYPE_LABELS,
  SPICE_STAR,
  STARTER_INVENTORY,
  SsExpense,
  SsInventoryItem,
  SsModule,
  SsOrder,
  SsRole,
  SsSettings,
  SsStaffMember,
  openDirectPrintWindow,
} from '../../lib/spiceStarStore';

/* ---------------- INVENTORY VIEW ---------------- */
export const InventoryView: React.FC<{
  items: SsInventoryItem[];
  onRefresh: () => void;
  onNotify: (m: string) => void;
}> = ({ items, onRefresh, onNotify }) => {
  const [form, setForm] = useState({
    name: '',
    category: 'Groceries',
    unit: 'kg',
    stock: 0,
    min_alert: 5,
    unit_cost: 0,
  });

  const adjust = async (item: SsInventoryItem, delta: number) => {
    if (!supabase) return;
    const next = Math.max(0, Number(item.stock) + delta);
    await supabase.from('ss_inventory').update({ stock: next, updated_at: new Date().toISOString() }).eq('id', item.id);
    onRefresh();
  };

  const loadStarter = async () => {
    if (!supabase) return;
    await supabase.from('ss_inventory').insert(STARTER_INVENTORY);
    onNotify('Added 6 starter inventory items.');
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Inventory &amp; Stock Management</h2>
        {items.length === 0 && (
          <button onClick={loadStarter} className="px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold">
            + Load Starter Inventory
          </button>
        )}
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!supabase) return;
          await supabase.from('ss_inventory').insert(form);
          setForm({ name: '', category: 'Groceries', unit: 'kg', stock: 0, min_alert: 5, unit_cost: 0 });
          onNotify('Inventory item added.');
          onRefresh();
        }}
        className="bg-white p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-7 gap-2 text-xs"
      >
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Item Name *" className="px-3 py-2 rounded-lg border col-span-2" />
        <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="px-3 py-2 rounded-lg border" />
        <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Unit (kg/ltr)" className="px-3 py-2 rounded-lg border" />
        <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} placeholder="Stock" className="px-3 py-2 rounded-lg border" />
        <input type="number" value={form.min_alert} onChange={(e) => setForm({ ...form, min_alert: Number(e.target.value) })} placeholder="Low Alert" className="px-3 py-2 rounded-lg border" />
        <button type="submit" className="px-3 py-2 rounded-lg bg-[#EA580C] text-white font-bold">+ Add</button>
      </form>

      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b bg-slate-50 text-slate-500">
            <tr><th className="p-3">Item</th><th>Category</th><th>Stock</th><th>Alert</th><th>Status</th><th className="p-3 text-right">Quick Adjust</th></tr>
          </thead>
          <tbody className="divide-y">
            {items.map((it) => {
              const low = Number(it.stock) <= Number(it.min_alert);
              return (
                <tr key={it.id}>
                  <td className="p-3 font-bold">{it.name}</td>
                  <td>{it.category}</td>
                  <td className="font-mono font-bold">{it.stock} {it.unit}</td>
                  <td>{it.min_alert} {it.unit}</td>
                  <td>
                    {low ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px]">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-bold text-[10px]">OK</span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-1 whitespace-nowrap">
                    <button onClick={() => adjust(it, -1)} className="px-2 py-1 rounded border font-bold">-1</button>
                    <button onClick={() => adjust(it, 1)} className="px-2 py-1 rounded border font-bold">+1</button>
                    <button onClick={() => adjust(it, 5)} className="px-2 py-1 rounded bg-[#0F3A22] text-white font-bold">+5</button>
                    <button onClick={async () => { if (supabase) { await supabase.from('ss_inventory').delete().eq('id', it.id); onRefresh(); } }} className="ml-1 text-rose-500">
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- EXPENSES VIEW ---------------- */
export const ExpensesView: React.FC<{
  expenses: SsExpense[];
  onRefresh: () => void;
  onNotify: (m: string) => void;
}> = ({ expenses, onRefresh, onNotify }) => {
  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    title: '',
    amount: 0,
    payment_mode: 'Cash',
    expense_date: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Daily Expenses</h2>
        <span className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-xs font-extrabold text-rose-700">
          Total Expenses: ₹{total.toLocaleString('en-IN')}
        </span>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!supabase) return;
          await supabase.from('ss_expenses').insert(form);
          setForm({ ...form, title: '', amount: 0, notes: '' });
          onNotify('Expense recorded.');
          onRefresh();
        }}
        className="bg-white p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs"
      >
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-lg border bg-white col-span-2 sm:col-span-1">
          {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Expense Detail *" className="px-3 py-2 rounded-lg border col-span-2" />
        <input type="number" required min={1} value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} placeholder="Amount ₹" className="px-3 py-2 rounded-lg border" />
        <select value={form.payment_mode} onChange={(e) => setForm({ ...form, payment_mode: e.target.value })} className="px-3 py-2 rounded-lg border bg-white">
          <option>Cash</option><option>UPI</option><option>Card</option><option>Bank</option>
        </select>
        <button type="submit" className="px-3 py-2 rounded-lg bg-[#EA580C] text-white font-bold flex items-center justify-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b bg-slate-50 text-slate-500">
            <tr><th className="p-3">Date</th><th>Category</th><th>Title</th><th>Mode</th><th>Amount</th><th className="p-3 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="p-3">{ex.expense_date}</td>
                <td>{ex.category}</td>
                <td className="font-bold">{ex.title}</td>
                <td>{ex.payment_mode}</td>
                <td className="font-bold text-rose-700">₹{Number(ex.amount).toLocaleString('en-IN')}</td>
                <td className="p-3 text-right">
                  <button onClick={async () => { if (supabase) { await supabase.from('ss_expenses').delete().eq('id', ex.id); onRefresh(); } }} className="text-rose-500">
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- STAFF & EDITABLE RIGHTS VIEW ---------------- */
export const StaffRightsView: React.FC<{
  staff: SsStaffMember[];
  settings: SsSettings;
  onRefresh: () => void;
  onSaveSettings: (next: SsSettings) => Promise<void>;
  onNotify: (m: string) => void;
}> = ({ staff, settings, onRefresh, onSaveSettings, onNotify }) => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', role: 'Biller' as SsRole, pin: '123456' });

  const togglePerm = async (role: SsRole, mod: SsModule) => {
    const cur = settings.role_permissions[role] || [];
    const nextList = cur.includes(mod) ? cur.filter((x) => x !== mod) : [...cur, mod];
    await onSaveSettings({
      ...settings,
      role_permissions: { ...settings.role_permissions, [role]: nextList },
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Staff Management &amp; 6-Digit PINs</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase) return;
            await supabase.from('ss_staff').insert({
              ...form,
              pin: form.pin.replace(/\D/g, '').padStart(6, '0').slice(0, 6),
              active: true,
            });
            setForm({ name: '', phone: '', email: '', role: 'Biller', pin: '123456' });
            onNotify('Staff member added.');
            onRefresh();
          }}
          className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs"
        >
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Staff Name *" className="px-3 py-2 rounded-lg border" />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="px-3 py-2 rounded-lg border" />
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="px-3 py-2 rounded-lg border" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as SsRole })} className="px-3 py-2 rounded-lg border bg-white">
            {ALL_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input required maxLength={6} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="6-digit PIN" className="px-3 py-2 rounded-lg border font-mono" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-[#EA580C] text-white font-bold">+ Add Staff</button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr><th className="p-2.5">Name</th><th>Role</th><th>Phone</th><th>6-Digit PIN</th><th className="p-2.5 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y">
              {staff.map((st) => (
                <tr key={st.id}>
                  <td className="p-2.5 font-bold">{st.name}</td>
                  <td><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0F3A22] font-bold text-[10px]">{st.role}</span></td>
                  <td>{st.phone || '—'}</td>
                  <td className="font-mono font-bold">••••{String(st.pin || '').slice(-2)}</td>
                  <td className="p-2.5 text-right">
                    <button onClick={async () => { if (supabase) { await supabase.from('ss_staff').delete().eq('id', st.id); onRefresh(); } }} className="text-rose-500">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editable Role Rights Matrix */}
      <div className="bg-white rounded-2xl border p-5 space-y-3 overflow-x-auto">
        <h3 className="text-base font-extrabold text-[#0F3A22]">Editable Role Permissions Matrix</h3>
        <table className="w-full text-[11px] text-center">
          <thead className="border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="p-2 text-left">Role</th>
              {ALL_MODULES.map((m) => <th key={m} className="p-2 capitalize">{m}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y">
            {ALL_ROLES.map((role) => (
              <tr key={role}>
                <td className="p-2 text-left font-bold">{role}</td>
                {ALL_MODULES.map((mod) => {
                  const checked = (settings.role_permissions[role] || []).includes(mod);
                  return (
                    <td key={mod} className="p-2">
                      <input type="checkbox" checked={checked} disabled={role === 'Admin' && mod === 'staff'} onChange={() => togglePerm(role, mod)} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- THERMAL PRINTER & INVOICE STUDIO ---------------- */
export const PrinterInvoiceStudio: React.FC<{
  settings: SsSettings;
  onSaveSettings: (next: SsSettings) => Promise<void>;
}> = ({ settings, onSaveSettings }) => {
  const [draft, setDraft] = useState<SsSettings>(settings);

  const sampleOrder = {
    order_number: 'SS-1001',
    order_type: 'dine_in' as const,
    table_name: 'Table 3',
    customer_name: 'Sample Guest',
    customer_phone: '9826100000',
    items: [
      { menu_id: '1', name: 'Paneer Butter Masala', price: 260, qty: 1, diet: 'veg' as const },
      { menu_id: '2', name: 'Butter Naan', price: 45, qty: 4, diet: 'veg' as const },
    ],
    subtotal: 440,
    discount: 0,
    gst_amount: Number(((440 * draft.gst_rate) / 100).toFixed(2)),
    total: Number((440 + (440 * draft.gst_rate) / 100).toFixed(2)),
    payment_status: 'paid' as const,
    payment_mode: 'UPI',
    created_at: new Date().toISOString(),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 bg-white rounded-2xl border p-6 space-y-4 text-xs">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Thermal Printer &amp; Invoice Customization</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="font-bold block mb-1">Restaurant Name</label><input value={draft.business_name} onChange={(e) => setDraft({ ...draft, business_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Contact Number</label><input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div className="sm:col-span-2"><label className="font-bold block mb-1">Address</label><input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">GSTIN (optional)</label><input value={draft.gstin} onChange={(e) => setDraft({ ...draft, gstin: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">FSSAI License No (optional)</label><input value={draft.fssai} onChange={(e) => setDraft({ ...draft, fssai: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Invoice Header Title</label><input value={draft.invoice_header} onChange={(e) => setDraft({ ...draft, invoice_header: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Paper Size (Thermal / A4)</label>
            <select value={draft.paper_size} onChange={(e) => setDraft({ ...draft, paper_size: e.target.value as SsSettings['paper_size'] })} className="w-full px-3 py-2 rounded-lg border bg-white">
              <option value="58mm">58mm (Mini Thermal)</option>
              <option value="80mm">80mm (Standard Thermal)</option>
              <option value="A4">A4 Full Page</option>
            </select>
          </div>
          <div><label className="font-bold block mb-1">Default GST Rate (%)</label><input type="number" min={0} max={28} value={draft.gst_rate} onChange={(e) => setDraft({ ...draft, gst_rate: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Auto-Lock After (Minutes)</label><input type="number" min={1} max={120} value={draft.lock_minutes} onChange={(e) => setDraft({ ...draft, lock_minutes: Number(e.target.value) || 10 })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div className="sm:col-span-2"><label className="font-bold block mb-1">Invoice Footer / Thank You Note</label><textarea rows={2} value={draft.invoice_footer} onChange={(e) => setDraft({ ...draft, invoice_footer: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={draft.auto_print_kot} onChange={(e) => setDraft({ ...draft, auto_print_kot: e.target.checked })} /> Auto-Print KOT on Save</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={draft.auto_print_invoice} onChange={(e) => setDraft({ ...draft, auto_print_invoice: e.target.checked })} /> Auto-Print Invoice on Bill</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={draft.show_logo_on_bill} onChange={(e) => setDraft({ ...draft, show_logo_on_bill: e.target.checked })} /> Show Logo on Bill</label>
        </div>
        <div className="flex flex-wrap gap-2 pt-3 border-t">
          <button onClick={() => onSaveSettings(draft)} className="px-5 py-2.5 rounded-xl bg-[#0F3A22] text-white font-bold">Save Settings</button>
          <button onClick={() => openDirectPrintWindow('kot', sampleOrder, draft)} className="px-4 py-2.5 rounded-xl border font-bold inline-flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Test KOT Print</button>
          <button onClick={() => openDirectPrintWindow('invoice', sampleOrder, draft)} className="px-4 py-2.5 rounded-xl bg-[#EA580C] text-white font-bold inline-flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Test Invoice Print</button>
        </div>
      </div>

      {/* Live Print Preview */}
      <div className="lg:col-span-5 bg-slate-100 rounded-2xl border p-5 flex justify-center items-start">
        <div className={`bg-white shadow-md p-4 font-mono text-[11px] space-y-1.5 border ${draft.paper_size === '58mm' ? 'w-[220px]' : draft.paper_size === '80mm' ? 'w-[290px]' : 'w-full'}`}>
          {draft.show_logo_on_bill && <img src={SPICE_STAR.logoUrl} alt="" className="w-12 h-12 rounded-full mx-auto object-contain" />}
          <div className="text-center font-extrabold text-sm">{draft.business_name}</div>
          <div className="text-center text-[10px]">{draft.address}</div>
          <div className="text-center text-[10px]">Ph: {draft.phone}</div>
          {draft.gstin && <div className="text-center text-[10px]">GSTIN: {draft.gstin}</div>}
          <div className="text-center font-bold border-y border-dashed py-1">{draft.invoice_header}</div>
          <div className="flex justify-between"><span>Paneer Butter Masala ×1</span><span>₹260</span></div>
          <div className="flex justify-between"><span>Butter Naan ×4</span><span>₹180</span></div>
          <div className="border-t border-dashed pt-1 flex justify-between"><span>GST ({draft.gst_rate}%)</span><span>₹{sampleOrder.gst_amount}</span></div>
          <div className="flex justify-between font-extrabold text-xs"><span>TOTAL</span><span>₹{sampleOrder.total}</span></div>
          <div className="border-t border-dashed pt-2 text-center text-[10px]">{draft.invoice_footer}</div>
          <div className="text-center text-[9px] text-slate-500 pt-0.5">Powered by: Aadvik Solutions</div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- PROFESSIONAL REPORTS VIEW ---------------- */
export const ReportsView: React.FC<{
  orders: SsOrder[];
  expenses: SsExpense[];
  settings: SsSettings;
}> = ({ orders, expenses, settings }) => {
  const paidOrders = orders.filter((o) => o.payment_status === 'paid');
  const totalSales = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const totalGst = paidOrders.reduce((s, o) => s + Number(o.gst_amount), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const netProfit = totalSales - totalExpenses;

  const byType = (Object.keys(ORDER_TYPE_LABELS) as SsOrder['order_type'][]).map((ot) => ({
    label: ORDER_TYPE_LABELS[ot],
    count: paidOrders.filter((o) => o.order_type === ot).length,
    amount: paidOrders.filter((o) => o.order_type === ot).reduce((s, o) => s + Number(o.total), 0),
  }));

  const exportCsv = () => {
    const hdr = 'Order,Type,Guest,Phone,Subtotal,Discount,GST,Total,Status,Mode,Date\n';
    const body = orders.map((o) =>
      [o.order_number, ORDER_TYPE_LABELS[o.order_type], `"${o.customer_name}"`, o.customer_phone, o.subtotal, o.discount, o.gst_amount, o.total, o.payment_status, o.payment_mode, new Date(o.created_at).toLocaleString('en-IN')].join(',')
    ).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([hdr + body], { type: 'text/csv;charset=utf-8;' }));
    a.download = `spice-star-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const shareWhatsApp = () => {
    const txt =
      `*${settings.business_name} — Sales Report*\n` +
      `Total Paid Sales: ₹${totalSales.toLocaleString('en-IN')}\n` +
      `Total Expenses: ₹${totalExpenses.toLocaleString('en-IN')}\n` +
      `Net Profit: ₹${netProfit.toLocaleString('en-IN')}\n` +
      `GST Collected: ₹${totalGst.toFixed(2)}\n` +
      `Orders: ${orders.length} (${paidOrders.length} Paid)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Sales, Profit &amp; Loss Report</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold"><Download className="w-3.5 h-3.5" /> Save CSV</button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border bg-white text-xs font-bold"><Printer className="w-3.5 h-3.5" /> Print Report</button>
          <button onClick={shareWhatsApp} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold"><Share2 className="w-3.5 h-3.5" /><MessageSquare className="w-3.5 h-3.5" /> Share WhatsApp</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Total Paid Sales', `₹${totalSales.toLocaleString('en-IN')}`, 'text-[#0F3A22]'],
          ['Total Expenses', `₹${totalExpenses.toLocaleString('en-IN')}`, 'text-rose-700'],
          ['Net Profit', `₹${netProfit.toLocaleString('en-IN')}`, netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'],
          ['GST Collected', `₹${totalGst.toFixed(2)}`, 'text-[#EA580C]'],
        ].map(([label, val, cls]) => (
          <div key={String(label)} className="bg-white p-5 rounded-2xl border shadow-sm">
            <div className="text-xs text-slate-500">{label}</div>
            <div className={`text-2xl font-extrabold mt-1 ${cls}`}>{val}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border p-5">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3">Sales by Order Channel (Dine-in / Swiggy / Zomato / Delivery)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {byType.map((b) => (
            <div key={b.label} className="p-3.5 rounded-xl bg-slate-50 border">
              <div className="font-bold text-slate-700">{b.label}</div>
              <div className="text-lg font-extrabold text-[#0F3A22] mt-1">₹{b.amount.toLocaleString('en-IN')}</div>
              <div className="text-[10px] text-slate-500">{b.count} paid orders</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
