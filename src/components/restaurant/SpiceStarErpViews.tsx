import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Check,
  ChefHat,
  Download,
  MessageSquare,
  Pencil,
  Plus,
  Printer,
  Share2,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import {
  ALL_MODULES,
  ALL_ROLES,
  DEFAULT_INVENTORY_CATEGORIES,
  DEFAULT_PRINT_FONT_SIZES,
  EXPENSE_CATEGORIES,
  MENU_CATEGORIES,
  ORDER_TYPE_LABELS,
  SPICE_STAR,
  STARTER_INVENTORY,
  SsExpense,
  SsInventoryCategory,
  SsInventoryItem,
  SsMenuItem,
  SsModule,
  SsOrder,
  SsPrintFontSizes,
  SsRecipeIngredient,
  SsRole,
  SsSettings,
  SsStaffMember,
  buildBillQrUrl,
  openDirectPrintWindow,
  parseCsvRows,
} from '../../lib/spiceStarStore';

/* ---------------- INVENTORY VIEW (12 Categories + Subcategories CRUD + Rate + Total Value + Bulk Upload) ---------------- */
export const InventoryView: React.FC<{
  items: SsInventoryItem[];
  settings: SsSettings;
  onSaveSettings: (next: SsSettings) => Promise<void>;
  onRefresh: () => void;
  onNotify: (m: string) => void;
}> = ({ items, settings, onSaveSettings, onRefresh, onNotify }) => {
  const categories: SsInventoryCategory[] =
    Array.isArray(settings.inventory_categories) && settings.inventory_categories.length > 0
      ? settings.inventory_categories
      : DEFAULT_INVENTORY_CATEGORIES;

  const [form, setForm] = useState({
    name: '',
    category: categories[0]?.name || 'Grocery & Raw Materials',
    subcategory: categories[0]?.subcategories[0] || '',
    unit: 'kg',
    stock: '' as string | number,
    min_alert: 5,
    unit_cost: '' as string | number,
  });
  const [catFilter, setCatFilter] = useState('All');
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importing, setImporting] = useState(false);

  // Category & Subcategory Manager state
  const [showCatMgr, setShowCatMgr] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [newSubByCat, setNewSubByCat] = useState<Record<string, string>>({});
  const [editingSub, setEditingSub] = useState<{ catId: string; oldName: string; nextName: string } | null>(null);

  const selectedCatObj = categories.find((c) => c.name === form.category) || categories[0];

  const filteredItems = useMemo(
    () => items.filter((it) => catFilter === 'All' || it.category === catFilter),
    [items, catFilter]
  );

  const totalInventoryValue = useMemo(
    () => items.reduce((s, it) => s + Number(it.stock || 0) * Number(it.unit_cost || 0), 0),
    [items]
  );

  const saveCategories = async (next: SsInventoryCategory[], message: string) => {
    await onSaveSettings({ ...settings, inventory_categories: next });
    onNotify(message);
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const nm = newCatName.trim();
    if (!nm) return;
    if (categories.some((c) => c.name.toLowerCase() === nm.toLowerCase())) {
      onNotify('Category already exists.');
      return;
    }
    const next = [...categories, { id: `cat-${Date.now()}`, name: nm, subcategories: [] }];
    setNewCatName('');
    await saveCategories(next, `Added category "${nm}".`);
  };

  const renameCategory = async (catId: string) => {
    const nm = editingCatName.trim();
    if (!nm) return;
    const next = categories.map((c) => (c.id === catId ? { ...c, name: nm } : c));
    setEditingCatId(null);
    await saveCategories(next, `Renamed category to "${nm}".`);
  };

  const deleteCategory = async (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    if (!cat || !window.confirm(`Delete category "${cat.name}" and its subcategories?`)) return;
    const next = categories.filter((c) => c.id !== catId);
    await saveCategories(next, `Deleted category "${cat.name}".`);
  };

  const addSubcategory = async (catId: string) => {
    const sub = (newSubByCat[catId] || '').trim();
    if (!sub) return;
    const next = categories.map((c) => {
      if (c.id !== catId) return c;
      if (c.subcategories.some((s) => s.toLowerCase() === sub.toLowerCase())) return c;
      return { ...c, subcategories: [...c.subcategories, sub] };
    });
    setNewSubByCat((p) => ({ ...p, [catId]: '' }));
    await saveCategories(next, `Added subcategory "${sub}".`);
  };

  const saveRenameSub = async () => {
    if (!editingSub) return;
    const nm = editingSub.nextName.trim();
    if (!nm) return;
    const next = categories.map((c) =>
      c.id === editingSub.catId
        ? { ...c, subcategories: c.subcategories.map((s) => (s === editingSub.oldName ? nm : s)) }
        : c
    );
    setEditingSub(null);
    await saveCategories(next, `Renamed subcategory to "${nm}".`);
  };

  const deleteSubcategory = async (catId: string, subName: string) => {
    const next = categories.map((c) =>
      c.id === catId ? { ...c, subcategories: c.subcategories.filter((s) => s !== subName) } : c
    );
    await saveCategories(next, `Removed subcategory "${subName}".`);
  };

  const adjust = async (item: SsInventoryItem, delta: number) => {
    if (!supabase) return;
    const next = Math.max(0, Number((Number(item.stock) + delta).toFixed(3)));
    await supabase.from('ss_inventory').update({ stock: next, updated_at: new Date().toISOString() }).eq('id', item.id);
    onRefresh();
  };

  const loadStarter = async () => {
    if (!supabase) return;
    await supabase.from('ss_inventory').insert(STARTER_INVENTORY);
    onNotify('Added 6 starter inventory items.');
    onRefresh();
  };

  const handleBulkFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBulkText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleBulkImport = async () => {
    if (!supabase || !bulkText.trim()) return;
    setImporting(true);
    try {
      const rows = parseCsvRows(bulkText);
      const payload = rows
        .filter((r, i) => {
          if (i === 0 && /item|name/i.test(r[0] || '')) return false; // skip header row
          return Boolean((r[0] || '').trim());
        })
        .map((r) => ({
          name: (r[0] || '').trim(),
          category: (r[1] || 'Grocery & Raw Materials').trim() || 'Grocery & Raw Materials',
          stock: Number(r[2]) || 0,
          unit_cost: Number(r[3]) || 0,
          unit: (r[4] || 'kg').trim() || 'kg',
          min_alert: Number(r[5]) || 5,
          ...(r[6] ? { subcategory: r[6].trim() } : {}),
        }));

      if (payload.length === 0) {
        onNotify('No valid rows found. Format: Item Name, Category, Quantity, Rate, Unit');
        return;
      }
      const { error } = await supabase.from('ss_inventory').insert(payload);
      if (error) {
        onNotify(`Bulk import failed: ${error.message}`);
        return;
      }
      setBulkText('');
      setShowBulk(false);
      onNotify(`Bulk uploaded ${payload.length} inventory items!`);
      onRefresh();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F3A22]">Inventory &amp; Stock Management</h2>
          <p className="text-xs text-slate-500">{categories.length} Categories · Auto-deducts in real time when dishes with recipes are sold.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-[#0F3A22]">
            Total Value: ₹{totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </span>
          <button onClick={() => setShowCatMgr((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold">
            Manage Categories
          </button>
          <button onClick={() => setShowBulk((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">
            <Upload className="w-3.5 h-3.5" /> Bulk Upload
          </button>
          {items.length === 0 && (
            <button onClick={loadStarter} className="px-3.5 py-2 rounded-xl border bg-white text-xs font-bold">
              + Load Starter
            </button>
          )}
        </div>
      </div>

      {/* MANAGE CATEGORIES & SUBCATEGORIES PANEL */}
      {showCatMgr && (
        <div className="bg-white border-2 border-[#0F3A22]/20 rounded-2xl p-5 space-y-4 text-xs shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#0F3A22]">Manage Inventory Categories &amp; Subcategories</h3>
              <p className="text-[11px] text-slate-500">Create, edit/rename, or delete any category and subcategory.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (window.confirm('Reset categories back to the 12 default restaurant categories?')) {
                    saveCategories(DEFAULT_INVENTORY_CATEGORIES, 'Reset to 12 default inventory categories.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border text-[11px] font-bold"
              >
                Reset 12 Defaults
              </button>
              <button onClick={() => setShowCatMgr(false)} className="p-1.5 rounded-lg border"><X className="w-4 h-4" /></button>
            </div>
          </div>

          <form onSubmit={addCategory} className="flex gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New Category Name (e.g. Dry Goods & Snacks)"
              className="flex-1 px-3 py-2 rounded-xl border"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#EA580C] text-white font-bold">+ Add Category</button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div key={cat.id} className="p-3.5 rounded-xl border bg-slate-50 space-y-2.5">
                <div className="flex justify-between items-center gap-2">
                  {editingCatId === cat.id ? (
                    <div className="flex flex-1 gap-1.5">
                      <input value={editingCatName} onChange={(e) => setEditingCatName(e.target.value)} className="flex-1 px-2 py-1 rounded border bg-white font-bold" />
                      <button onClick={() => renameCategory(cat.id)} className="px-2 py-1 rounded bg-[#0F3A22] text-white font-bold"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setEditingCatId(null)} className="px-2 py-1 rounded border bg-white"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <>
                      <strong className="text-[#0F3A22] text-xs">{cat.name} <span className="text-slate-400 font-normal">({cat.subcategories.length})</span></strong>
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => { setEditingCatId(cat.id); setEditingCatName(cat.name); }} className="text-slate-600 hover:text-[#EA580C]" title="Edit Category"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteCategory(cat.id)} className="text-rose-500" title="Delete Category"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => {
                    const isEd = editingSub && editingSub.catId === cat.id && editingSub.oldName === sub;
                    if (isEd && editingSub) {
                      return (
                        <div key={sub} className="flex items-center gap-1 bg-white border rounded-lg px-1.5 py-0.5">
                          <input value={editingSub.nextName} onChange={(e) => setEditingSub({ ...editingSub, nextName: e.target.value })} className="w-28 text-[11px] outline-none" />
                          <button onClick={saveRenameSub} className="text-emerald-700"><Check className="w-3 h-3" /></button>
                          <button onClick={() => setEditingSub(null)} className="text-slate-400"><X className="w-3 h-3" /></button>
                        </div>
                      );
                    }
                    return (
                      <span key={sub} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border text-[11px]">
                        <span>{sub}</span>
                        <button onClick={() => setEditingSub({ catId: cat.id, oldName: sub, nextName: sub })} className="text-slate-400 hover:text-[#EA580C]" title="Edit Subcategory"><Pencil className="w-2.5 h-2.5" /></button>
                        <button onClick={() => deleteSubcategory(cat.id, sub)} className="text-slate-400 hover:text-rose-600" title="Delete Subcategory"><X className="w-2.5 h-2.5" /></button>
                      </span>
                    );
                  })}
                </div>

                <div className="flex gap-1.5">
                  <input
                    value={newSubByCat[cat.id] || ''}
                    onChange={(e) => setNewSubByCat((p) => ({ ...p, [cat.id]: e.target.value }))}
                    placeholder="Add subcategory..."
                    className="flex-1 px-2.5 py-1 rounded-lg border bg-white text-[11px]"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubcategory(cat.id); } }}
                  />
                  <button type="button" onClick={() => addSubcategory(cat.id)} className="px-2.5 py-1 rounded-lg bg-[#0F3A22] text-white font-bold text-[11px]">+ Sub</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showBulk && (
        <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <strong className="text-[#2B1810]">Bulk Upload Inventory (CSV File or Paste Rows)</strong>
            <button onClick={() => setShowBulk(false)} className="text-slate-500"><X className="w-4 h-4" /></button>
          </div>
          <p className="text-[11px] text-slate-600">
            Columns: <code>Item Name, Category, Quantity, Rate, Unit, LowAlert, Subcategory (optional)</code>
          </p>
          <input type="file" accept=".csv,.txt" onChange={handleBulkFile} className="text-xs" />
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Item Name, Category, Quantity, Rate, Unit, LowAlert, Subcategory\nFresh Paneer, Dairy & Bakery Products, 10, 340, kg, 4, Paneer\nCooking Oil, Grocery & Raw Materials, 25, 135, ltr, 8, Cooking Oil & Ghee'}
            className="w-full p-3 rounded-xl border bg-white font-mono text-[11px]"
          />
          <button disabled={importing || !bulkText.trim()} onClick={handleBulkImport} className="px-4 py-2 rounded-xl bg-[#0F3A22] text-white font-bold disabled:opacity-50">
            {importing ? 'Importing...' : 'Import Inventory Items'}
          </button>
        </div>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!supabase) return;
          const cleanName = form.name.trim();
          const addQty = Number(form.stock) || 0;
          const enteredRate = Number(form.unit_cost) || 0;
          const existing = items.find((iv) => iv.name.toLowerCase().trim() === cleanName.toLowerCase());

          if (existing) {
            const nextStock = Number((Number(existing.stock || 0) + addQty).toFixed(3));
            const nextRate = enteredRate > 0 ? enteredRate : Number(existing.unit_cost || 0);
            const { error } = await supabase
              .from('ss_inventory')
              .update({
                stock: nextStock,
                unit_cost: nextRate,
                updated_at: new Date().toISOString(),
              })
              .eq('id', existing.id);
            if (error) {
              onNotify(`Stock update failed: ${error.message}`);
              return;
            }
            setForm({ ...form, name: '', stock: '', unit_cost: '' });
            onNotify(`"${existing.name}" already exists — added +${addQty} ${existing.unit} (Total: ${nextStock} ${existing.unit}). No duplicate created!`);
            onRefresh();
            return;
          }

          const payload: Record<string, any> = {
            name: cleanName,
            category: form.category,
            unit: form.unit.trim() || 'kg',
            stock: addQty,
            min_alert: Number(form.min_alert) || 5,
            unit_cost: enteredRate,
          };
          if (form.subcategory) payload.subcategory = form.subcategory;
          let { error } = await supabase.from('ss_inventory').insert(payload);
          if (error && error.message?.includes('subcategory')) {
            delete payload.subcategory;
            ({ error } = await supabase.from('ss_inventory').insert(payload));
          }
          if (error) {
            onNotify(`Add failed: ${error.message}`);
            return;
          }
          setForm({ ...form, name: '', stock: '', unit_cost: '' });
          onNotify(`Inventory item "${cleanName}" added.`);
          onRefresh();
        }}
        className="bg-white p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-7 gap-2 text-xs"
      >
        <div className="relative">
          <input
            required
            list="ss-inv-existing-list"
            value={form.name}
            onChange={(e) => {
              const val = e.target.value;
              const match = items.find((iv) => iv.name.toLowerCase().trim() === val.toLowerCase().trim());
              if (match) {
                setForm({
                  ...form,
                  name: match.name,
                  category: match.category,
                  subcategory: match.subcategory || '',
                  unit: match.unit,
                  unit_cost: match.unit_cost || '',
                });
              } else {
                setForm({ ...form, name: val });
              }
            }}
            placeholder="Item Name * (auto-suggest)"
            className="w-full px-3 py-2 rounded-lg border"
          />
          <datalist id="ss-inv-existing-list">
            {items.map((iv) => (
              <option key={iv.id} value={iv.name}>
                {iv.stock} {iv.unit} · {iv.category}
              </option>
            ))}
          </datalist>
        </div>
        <select
          value={form.category}
          onChange={(e) => {
            const c = categories.find((x) => x.name === e.target.value);
            setForm({ ...form, category: e.target.value, subcategory: c?.subcategories[0] || '' });
          }}
          className="px-2.5 py-2 rounded-lg border bg-white"
        >
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
        <select
          value={form.subcategory}
          onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
          className="px-2.5 py-2 rounded-lg border bg-white"
        >
          <option value="">Subcategory (optional)</option>
          {(selectedCatObj?.subcategories || []).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" step="any" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Quantity (+ add)" className="px-3 py-2 rounded-lg border" />
        <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="Unit (kg/ltr)" className="px-3 py-2 rounded-lg border" />
        <input type="number" step="any" value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: e.target.value })} placeholder="Rate (₹)" className="px-3 py-2 rounded-lg border" />
        <button
          type="submit"
          className={`px-3 py-2 rounded-lg text-white font-bold ${
            items.some((iv) => iv.name.toLowerCase().trim() === form.name.toLowerCase().trim())
              ? 'bg-[#0F3A22]'
              : 'bg-[#EA580C]'
          }`}
        >
          {items.some((iv) => iv.name.toLowerCase().trim() === form.name.toLowerCase().trim())
            ? '+ Add Stock'
            : '+ Add'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 items-center text-xs">
        <span className="font-bold text-slate-500">Filter by Category:</span>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border bg-white font-semibold">
          <option value="All">All Categories ({items.length})</option>
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b bg-slate-50 text-slate-500">
            <tr>
              <th className="p-3">Item</th>
              <th>Category / Subcategory</th>
              <th>Qty</th>
              <th>Rate (₹)</th>
              <th>Total Value (₹)</th>
              <th>Status</th>
              <th className="p-3 text-right">Quick Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredItems.map((it) => {
              const low = Number(it.stock) <= Number(it.min_alert);
              const val = Number(it.stock || 0) * Number(it.unit_cost || 0);
              return (
                <tr key={it.id}>
                  <td className="p-3 font-bold">{it.name}</td>
                  <td>
                    <div className="font-semibold text-slate-800">{it.category}</div>
                    {it.subcategory && <div className="text-[10px] text-slate-500">{it.subcategory}</div>}
                  </td>
                  <td className="font-mono font-bold">{Number(it.stock).toLocaleString('en-IN', { maximumFractionDigits: 3 })} {it.unit}</td>
                  <td className="font-mono">₹{Number(it.unit_cost || 0).toLocaleString('en-IN')}</td>
                  <td className="font-mono font-bold text-[#0F3A22]">₹{val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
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

/* ---------------- EXPENSES VIEW (with Other option) ---------------- */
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
          {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={form.category === 'Other' ? 'Specify Other Expense *' : 'Expense Detail *'} className="px-3 py-2 rounded-lg border col-span-2" />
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

/* ---------------- STAFF ADD / MANAGE / DELETE & EDITABLE RIGHTS ---------------- */
export const StaffRightsView: React.FC<{
  staff: SsStaffMember[];
  settings: SsSettings;
  onRefresh: () => void;
  onSaveSettings: (next: SsSettings) => Promise<void>;
  onNotify: (m: string) => void;
}> = ({ staff, settings, onRefresh, onSaveSettings, onNotify }) => {
  const [form, setForm] = useState({ name: '', phone: '', email: '', role: 'Biller' as SsRole, pin: '123456' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<SsStaffMember | null>(null);

  const togglePerm = async (role: SsRole, mod: SsModule) => {
    const cur = settings.role_permissions[role] || [];
    const nextList = cur.includes(mod) ? cur.filter((x) => x !== mod) : [...cur, mod];
    await onSaveSettings({
      ...settings,
      role_permissions: { ...settings.role_permissions, [role]: nextList },
    });
  };

  const saveEdit = async () => {
    if (!supabase || !editDraft) return;
    const { error } = await supabase
      .from('ss_staff')
      .update({
        name: editDraft.name.trim(),
        phone: editDraft.phone.trim(),
        email: editDraft.email.trim(),
        role: editDraft.role,
        pin: String(editDraft.pin || '123456').replace(/\D/g, '').padStart(6, '0').slice(0, 6),
        active: editDraft.active,
      })
      .eq('id', editDraft.id);
    if (error) {
      onNotify(`Update failed: ${error.message}`);
      return;
    }
    setEditingId(null);
    setEditDraft(null);
    onNotify('Staff details updated.');
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border p-5 space-y-4">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Staff Management (Add / Manage / Delete)</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase) return;
            await supabase.from('ss_staff').insert({
              name: form.name.trim(),
              phone: form.phone.trim(),
              email: form.email.trim(),
              role: form.role,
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
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Mobile Number" className="px-3 py-2 rounded-lg border" />
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email ID" className="px-3 py-2 rounded-lg border" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as SsRole })} className="px-3 py-2 rounded-lg border bg-white">
            {ALL_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input required maxLength={6} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="6-digit PIN" className="px-3 py-2 rounded-lg border font-mono" />
          <button type="submit" className="px-3 py-2 rounded-lg bg-[#EA580C] text-white font-bold">+ Add Staff</button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr><th className="p-2.5">Name</th><th>Role</th><th>Mobile</th><th>Email</th><th>6-Digit PIN</th><th>Status</th><th className="p-2.5 text-right">Manage</th></tr>
            </thead>
            <tbody className="divide-y">
              {staff.map((st) => {
                const isEditing = editingId === st.id && editDraft;
                if (isEditing && editDraft) {
                  return (
                    <tr key={st.id} className="bg-orange-50/50">
                      <td className="p-2"><input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} className="px-2 py-1 border rounded w-full" /></td>
                      <td className="p-2">
                        <select value={editDraft.role} onChange={(e) => setEditDraft({ ...editDraft, role: e.target.value as SsRole })} className="px-2 py-1 border rounded bg-white">
                          {ALL_ROLES.map((r) => <option key={r}>{r}</option>)}
                        </select>
                      </td>
                      <td className="p-2"><input value={editDraft.phone} onChange={(e) => setEditDraft({ ...editDraft, phone: e.target.value })} className="px-2 py-1 border rounded w-28" /></td>
                      <td className="p-2"><input value={editDraft.email} onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })} className="px-2 py-1 border rounded w-36" /></td>
                      <td className="p-2"><input maxLength={6} value={editDraft.pin} onChange={(e) => setEditDraft({ ...editDraft, pin: e.target.value.replace(/\D/g, '').slice(0, 6) })} className="px-2 py-1 border rounded w-20 font-mono" /></td>
                      <td className="p-2">
                        <label className="inline-flex items-center gap-1"><input type="checkbox" checked={editDraft.active} onChange={(e) => setEditDraft({ ...editDraft, active: e.target.checked })} /> Active</label>
                      </td>
                      <td className="p-2 text-right whitespace-nowrap space-x-1">
                        <button onClick={saveEdit} className="p-1.5 rounded bg-[#0F3A22] text-white" title="Save"><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setEditingId(null); setEditDraft(null); }} className="p-1.5 rounded border" title="Cancel"><X className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  );
                }
                return (
                  <tr key={st.id}>
                    <td className="p-2.5 font-bold">{st.name}</td>
                    <td><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0F3A22] font-bold text-[10px]">{st.role}</span></td>
                    <td>{st.phone || '—'}</td>
                    <td className="text-slate-600">{st.email || '—'}</td>
                    <td className="font-mono font-bold">••••{String(st.pin || '').slice(-2)}</td>
                    <td><span className={`text-[10px] font-bold ${st.active ? 'text-emerald-700' : 'text-slate-400'}`}>{st.active ? 'Active' : 'Inactive'}</span></td>
                    <td className="p-2.5 text-right whitespace-nowrap space-x-2">
                      <button onClick={() => { setEditingId(st.id); setEditDraft({ ...st }); }} className="text-[#0F3A22] hover:text-[#EA580C]" title="Edit Staff">
                        <Pencil className="w-3.5 h-3.5 inline" />
                      </button>
                      <button onClick={async () => { if (supabase) { await supabase.from('ss_staff').delete().eq('id', st.id); onNotify('Staff deleted.'); onRefresh(); } }} className="text-rose-500" title="Delete Staff">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                );
              })}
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

/* ---------------- MENU MANAGEMENT + BULK UPLOAD + GEMINI AI RECIPE ---------------- */
export const MenuWithRecipeView: React.FC<{
  menu: SsMenuItem[];
  inventory: SsInventoryItem[];
  gstRate: number;
  onRefresh: () => void;
  onNotify: (m: string) => void;
}> = ({ menu, inventory, gstRate, onRefresh, onNotify }) => {
  const [newItem, setNewItem] = useState({ name: '', category: MENU_CATEGORIES[0], diet: 'veg' as SsMenuItem['diet'], price: '' as string | number });
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importing, setImporting] = useState(false);

  // Recipe Modal State
  const [activeDish, setActiveDish] = useState<SsMenuItem | null>(null);
  const [recipeDraft, setRecipeDraft] = useState<SsRecipeIngredient[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [savingRecipe, setSavingRecipe] = useState(false);

  const openRecipeModal = (dish: SsMenuItem) => {
    setActiveDish(dish);
    setRecipeDraft(Array.isArray(dish.recipe) ? dish.recipe.map((r) => ({ ...r })) : []);
  };

  const generateWithGemini = async () => {
    if (!activeDish) return;
    setAiLoading(true);
    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'recipe',
          dish_name: activeDish.name,
          category: activeDish.category,
          inventory_items: inventory.map((iv) => iv.name),
        }),
      });
      const json = await resp.json();
      if (Array.isArray(json.ingredients) && json.ingredients.length > 0) {
        const mapped: SsRecipeIngredient[] = json.ingredients.map((ing: any) => {
          const match = inventory.find((iv) => iv.name.toLowerCase().trim() === String(ing.name || '').toLowerCase().trim());
          return {
            name: String(ing.name || ''),
            qty: Number(ing.qty) || 0,
            unit: String(ing.unit || 'g'),
            ingredient_id: match?.id,
          };
        });
        setRecipeDraft(mapped);
        onNotify(`Generated ${mapped.length} ingredients (${json.source === 'gemini_live' ? 'Gemini AI' : 'Smart Kitchen Preset'}). Review & Save!`);
      }
    } catch {
      onNotify('Could not reach AI recipe generator right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const saveRecipe = async () => {
    if (!supabase || !activeDish) return;
    setSavingRecipe(true);
    try {
      const clean = recipeDraft.filter((r) => r.name.trim() && Number(r.qty) > 0);
      const { error } = await supabase.from('ss_menu_items').update({ recipe: clean }).eq('id', activeDish.id);
      if (error) {
        onNotify(`Recipe save failed (run migration 20261231030000): ${error.message}`);
        return;
      }
      onNotify(`Saved recipe (${clean.length} ingredients) for ${activeDish.name}!`);
      setActiveDish(null);
      onRefresh();
    } finally {
      setSavingRecipe(false);
    }
  };

  const handleBulkFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBulkText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleBulkImport = async () => {
    if (!supabase || !bulkText.trim()) return;
    setImporting(true);
    try {
      const rows = parseCsvRows(bulkText);
      const payload = rows
        .filter((r, i) => {
          if (i === 0 && /item|dish|name/i.test(r[0] || '')) return false;
          return Boolean((r[0] || '').trim());
        })
        .map((r) => {
          const dietRaw = (r[3] || 'veg').toLowerCase();
          const diet: SsMenuItem['diet'] = dietRaw.includes('non') ? 'non_veg' : dietRaw.includes('egg') ? 'egg' : 'veg';
          return {
            name: (r[0] || '').trim(),
            category: (r[1] || MENU_CATEGORIES[0]).trim() || MENU_CATEGORIES[0],
            price: Number(r[2]) || 0,
            diet,
            gst_rate: gstRate,
            available: true,
          };
        });

      if (payload.length === 0) {
        onNotify('No valid rows found. Format: Item Name, Category, Price, Diet');
        return;
      }
      const { error } = await supabase.from('ss_menu_items').insert(payload);
      if (error) {
        onNotify(`Menu bulk import failed: ${error.message}`);
        return;
      }
      setBulkText('');
      setShowBulk(false);
      onNotify(`Bulk uploaded ${payload.length} menu dishes!`);
      onRefresh();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F3A22]">Food Menu &amp; AI Recipe Manager</h2>
          <p className="text-xs text-slate-500">Add recipes with Gemini AI — inventory deducts automatically on every sale!</p>
        </div>
        <button onClick={() => setShowBulk((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">
          <Upload className="w-3.5 h-3.5" /> Bulk Upload Menu
        </button>
      </div>

      {showBulk && (
        <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <strong className="text-[#2B1810]">Bulk Upload Menu (CSV File or Paste Rows)</strong>
            <button onClick={() => setShowBulk(false)} className="text-slate-500"><X className="w-4 h-4" /></button>
          </div>
          <p className="text-[11px] text-slate-600">
            Columns: <code>Item Name, Category, Price, Diet (veg/non_veg/egg - optional)</code>
          </p>
          <input type="file" accept=".csv,.txt" onChange={handleBulkFile} className="text-xs" />
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Item Name, Category, Price, Diet\nPaneer Masala, Main Course (Veg), 240, veg\nChicken Kadhai, Main Course (Non-Veg), 310, non_veg\nGarlic Naan, Breads & Roti, 55, veg'}
            className="w-full p-3 rounded-xl border bg-white font-mono text-[11px]"
          />
          <button disabled={importing || !bulkText.trim()} onClick={handleBulkImport} className="px-4 py-2 rounded-xl bg-[#0F3A22] text-white font-bold disabled:opacity-50">
            {importing ? 'Importing...' : 'Import Menu Items'}
          </button>
        </div>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!supabase) return;
          const cleanName = newItem.name.trim();
          const existing = menu.find((m) => m.name.toLowerCase().trim() === cleanName.toLowerCase());
          if (existing) {
            const { error } = await supabase
              .from('ss_menu_items')
              .update({
                category: newItem.category,
                diet: newItem.diet,
                price: Number(newItem.price) || Number(existing.price),
                gst_rate: gstRate,
              })
              .eq('id', existing.id);
            if (error) {
              onNotify(`Update failed: ${error.message}`);
              return;
            }
            setNewItem({ name: '', category: MENU_CATEGORIES[0], diet: 'veg', price: '' });
            onNotify(`"${existing.name}" already exists — updated price & details (recipe kept). No duplicate created!`);
            onRefresh();
            return;
          }
          await supabase.from('ss_menu_items').insert({
            name: cleanName,
            category: newItem.category,
            diet: newItem.diet,
            price: Number(newItem.price) || 0,
            gst_rate: gstRate,
            available: true,
          });
          setNewItem({ name: '', category: MENU_CATEGORIES[0], diet: 'veg', price: '' });
          onNotify(`Dish "${cleanName}" added.`);
          onRefresh();
        }}
        className="bg-white p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs"
      >
        <div className="relative">
          <input
            required
            list="ss-menu-existing-list"
            value={newItem.name}
            onChange={(e) => {
              const val = e.target.value;
              const match = menu.find((m) => m.name.toLowerCase().trim() === val.toLowerCase().trim());
              if (match) {
                setNewItem({
                  name: match.name,
                  category: match.category,
                  diet: match.diet,
                  price: match.price,
                });
              } else {
                setNewItem({ ...newItem, name: val });
              }
            }}
            placeholder="Dish Name * (auto-suggest)"
            className="w-full px-3 py-2 rounded-lg border"
          />
          <datalist id="ss-menu-existing-list">
            {menu.map((m) => (
              <option key={m.id} value={m.name}>
                ₹{m.price} · {m.category}
              </option>
            ))}
          </datalist>
        </div>
        <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="px-3 py-2 rounded-lg border bg-white">{MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={newItem.diet} onChange={(e) => setNewItem({ ...newItem, diet: e.target.value as SsMenuItem['diet'] })} className="px-3 py-2 rounded-lg border bg-white"><option value="veg">Veg</option><option value="non_veg">Non-Veg</option><option value="egg">Egg</option></select>
        <input type="number" required value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} placeholder="Price ₹ *" className="px-3 py-2 rounded-lg border" />
        <button
          type="submit"
          className={`px-4 py-2 rounded-lg text-white font-bold ${
            menu.some((m) => m.name.toLowerCase().trim() === newItem.name.toLowerCase().trim())
              ? 'bg-[#0F3A22]'
              : 'bg-[#EA580C]'
          }`}
        >
          {menu.some((m) => m.name.toLowerCase().trim() === newItem.name.toLowerCase().trim())
            ? 'Update Dish'
            : '+ Add Dish'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="border-b bg-slate-50 text-slate-500">
            <tr><th className="p-3">Dish</th><th>Category</th><th>Type</th><th>Price</th><th>Recipe</th><th className="p-3 text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {menu.map((m) => {
              const ingCount = Array.isArray(m.recipe) ? m.recipe.length : 0;
              return (
                <tr key={m.id}>
                  <td className="p-3 font-bold">{m.name}</td>
                  <td>{m.category}</td>
                  <td className="uppercase text-[10px] font-bold">{m.diet}</td>
                  <td className="font-bold">₹{m.price}</td>
                  <td>
                    <button onClick={() => openRecipeModal(m)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${ingCount > 0 ? 'bg-emerald-50 border-emerald-200 text-[#0F3A22]' : 'bg-orange-50 border-orange-200 text-[#EA580C]'}`}>
                      <ChefHat className="w-3 h-3" /> {ingCount > 0 ? `${ingCount} ingredients` : 'Add Recipe / AI'}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={async () => { await supabase?.from('ss_menu_items').delete().eq('id', m.id); onRefresh(); }} className="text-rose-500"><Trash2 className="w-4 h-4 inline" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* RECIPE EDITOR MODAL */}
      {activeDish && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-[#FFF8F0]">
              <div>
                <h3 className="text-base font-extrabold text-[#0F3A22]">Recipe: {activeDish.name}</h3>
                <p className="text-[11px] text-slate-500">Per 1 plate/serving — deducts from Inventory on every bill.</p>
              </div>
              <button onClick={() => setActiveDish(null)} className="p-1.5 rounded-lg border bg-white"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={generateWithGemini}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3A22] hover:bg-[#0a2918] text-white font-bold disabled:opacity-60"
                >
                  <Wand2 className="w-3.5 h-3.5" /> {aiLoading ? 'Generating via Gemini AI...' : 'Auto-Generate Recipe (Gemini AI)'}
                </button>
                <button
                  type="button"
                  onClick={() => setRecipeDraft((p) => [...p, { name: '', qty: 0, unit: 'g' }])}
                  className="px-3 py-2 rounded-xl border font-bold"
                >
                  + Add Ingredient
                </button>
              </div>

              {recipeDraft.length === 0 && (
                <div className="text-center py-8 text-slate-400 border-2 border-dashed rounded-2xl">
                  Click <strong>Auto-Generate Recipe (Gemini AI)</strong> to suggest ingredients automatically, or add manually.
                </div>
              )}

              <div className="space-y-2">
                {recipeDraft.map((ing, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-xl border">
                    <input
                      value={ing.name}
                      onChange={(e) => setRecipeDraft((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                      placeholder="Ingredient (e.g. Paneer)"
                      className="col-span-4 px-2.5 py-1.5 rounded-lg border bg-white"
                    />
                    <select
                      value={ing.ingredient_id || ''}
                      onChange={(e) => {
                        const chosen = inventory.find((iv) => iv.id === e.target.value);
                        setRecipeDraft((p) =>
                          p.map((x, i) => (i === idx ? { ...x, ingredient_id: e.target.value || undefined, name: chosen?.name || x.name } : x))
                        );
                      }}
                      className="col-span-3 px-2 py-1.5 rounded-lg border bg-white text-[11px]"
                    >
                      <option value="">Auto-match stock</option>
                      {inventory.map((iv) => <option key={iv.id} value={iv.id}>{iv.name} ({iv.unit})</option>)}
                    </select>
                    <input
                      type="number"
                      step="any"
                      value={ing.qty || ''}
                      onChange={(e) => setRecipeDraft((p) => p.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) } : x)))}
                      placeholder="Qty"
                      className="col-span-2 px-2 py-1.5 rounded-lg border bg-white"
                    />
                    <select
                      value={ing.unit}
                      onChange={(e) => setRecipeDraft((p) => p.map((x, i) => (i === idx ? { ...x, unit: e.target.value } : x)))}
                      className="col-span-2 px-1.5 py-1.5 rounded-lg border bg-white"
                    >
                      <option value="g">g</option>
                      <option value="ml">ml</option>
                      <option value="kg">kg</option>
                      <option value="ltr">ltr</option>
                      <option value="pcs">pcs</option>
                    </select>
                    <button onClick={() => setRecipeDraft((p) => p.filter((_, i) => i !== idx))} className="col-span-1 text-rose-500 text-center">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t flex justify-end gap-2 bg-slate-50">
              <button onClick={() => setActiveDish(null)} className="px-4 py-2 rounded-xl border bg-white text-xs font-bold">Cancel</button>
              <button disabled={savingRecipe} onClick={saveRecipe} className="px-5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold">
                {savingRecipe ? 'Saving...' : 'Save Recipe'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- THERMAL PRINTER & INVOICE STUDIO (with UPI QR + Tech Partner) ---------------- */
export const PrinterInvoiceStudio: React.FC<{
  settings: SsSettings;
  onSaveSettings: (next: SsSettings) => Promise<void>;
}> = ({ settings, onSaveSettings }) => {
  const [draft, setDraft] = useState<SsSettings>({
    ...settings,
    font_sizes: { ...DEFAULT_PRINT_FONT_SIZES, ...(settings.font_sizes || {}) },
  });
  const fs: SsPrintFontSizes = { ...DEFAULT_PRINT_FONT_SIZES, ...(draft.font_sizes || {}) };
  const setFontSize = (key: keyof SsPrintFontSizes, val: number) => {
    const clamped = Math.max(7, Math.min(32, Math.round(val) || 10));
    setDraft({ ...draft, font_sizes: { ...fs, [key]: clamped } });
  };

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

  const previewQr = buildBillQrUrl(sampleOrder.total, sampleOrder.order_number, draft);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 bg-white rounded-2xl border p-6 space-y-4 text-xs">
        <h2 className="text-lg font-extrabold text-[#0F3A22]">Thermal Printer &amp; Invoice Customization</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="font-bold block mb-1">Restaurant Name</label><input value={draft.business_name} onChange={(e) => setDraft({ ...draft, business_name: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Contact Number</label><input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div className="sm:col-span-2"><label className="font-bold block mb-1">Address</label><input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">UPI ID (for Bill Amount QR Code)</label><input value={draft.upi_id || ''} onChange={(e) => setDraft({ ...draft, upi_id: e.target.value })} placeholder="e.g. spicestar@okaxis" className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">Invoice Header Title</label><input value={draft.invoice_header} onChange={(e) => setDraft({ ...draft, invoice_header: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">GSTIN (optional)</label><input value={draft.gstin} onChange={(e) => setDraft({ ...draft, gstin: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
          <div><label className="font-bold block mb-1">FSSAI License No (optional)</label><input value={draft.fssai} onChange={(e) => setDraft({ ...draft, fssai: e.target.value })} className="w-full px-3 py-2 rounded-lg border" /></div>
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

        {/* Per-Field Font Size Controls */}
        <div className="pt-3 border-t space-y-2.5">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold text-[#0F3A22]">Print Font Size (Every Field — px)</h3>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, font_sizes: { ...DEFAULT_PRINT_FONT_SIZES } })}
              className="text-[11px] font-bold text-[#EA580C] underline"
            >
              Reset Default Sizes
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {([
              ['business_name', 'Restaurant Name'],
              ['header_meta', 'Address / Ph / GST'],
              ['invoice_header', 'Invoice Title'],
              ['items', 'Menu Items'],
              ['total', 'Grand Total'],
              ['footer', 'Footer Note'],
              ['tech_partner', 'Tech Partner Line'],
              ['kot', 'KOT Text'],
            ] as [keyof SsPrintFontSizes, string][]).map(([key, label]) => (
              <div key={key} className="p-2 rounded-xl border bg-slate-50 space-y-1">
                <div className="text-[10px] font-bold text-slate-600 truncate">{label}</div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setFontSize(key, fs[key] - 1)}
                    className="w-6 h-6 rounded border bg-white font-bold text-xs"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={7}
                    max={32}
                    value={fs[key]}
                    onChange={(e) => setFontSize(key, Number(e.target.value))}
                    className="w-10 text-center text-[11px] font-mono font-bold border rounded bg-white py-0.5"
                  />
                  <button
                    type="button"
                    onClick={() => setFontSize(key, fs[key] + 1)}
                    className="w-6 h-6 rounded border bg-white font-bold text-xs"
                  >
                    +
                  </button>
                  <span className="text-[10px] text-slate-400">px</span>
                </div>
              </div>
            ))}
          </div>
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
          <div className="text-center font-extrabold" style={{ fontSize: `${fs.business_name}px` }}>{draft.business_name}</div>
          <div className="text-center" style={{ fontSize: `${fs.header_meta}px` }}>{draft.address}</div>
          <div className="text-center" style={{ fontSize: `${fs.header_meta}px` }}>Ph: {draft.phone}</div>
          {draft.gstin && <div className="text-center" style={{ fontSize: `${fs.header_meta}px` }}>GSTIN: {draft.gstin}</div>}
          <div className="text-center font-bold border-y border-dashed py-1" style={{ fontSize: `${fs.invoice_header}px` }}>{draft.invoice_header}</div>
          <div className="flex justify-between" style={{ fontSize: `${fs.items}px` }}><span>Paneer Butter Masala ×1</span><span>₹260</span></div>
          <div className="flex justify-between" style={{ fontSize: `${fs.items}px` }}><span>Butter Naan ×4</span><span>₹180</span></div>
          <div className="border-t border-dashed pt-1 flex justify-between" style={{ fontSize: `${fs.items}px` }}><span>GST ({draft.gst_rate}%)</span><span>₹{sampleOrder.gst_amount}</span></div>
          <div className="flex justify-between font-extrabold" style={{ fontSize: `${fs.total}px` }}><span>TOTAL</span><span>₹{sampleOrder.total}</span></div>
          <div className="border-t border-dashed pt-2 text-center space-y-1">
            {draft.upi_id && draft.upi_id.trim() ? (
              <>
                <img src={previewQr} alt="UPI Payment QR" className="w-24 h-24 mx-auto border p-0.5" />
                <div className="font-bold" style={{ fontSize: `${fs.header_meta}px` }}>Scan to Pay ₹{sampleOrder.total}</div>
                <div className="text-slate-500" style={{ fontSize: `${Math.max(8, fs.header_meta - 1)}px` }}>UPI: {draft.upi_id.trim()}</div>
              </>
            ) : (
              <div className="text-[9px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-1.5">
                Enter your UPI ID on the left to enable Scan-to-Pay QR
              </div>
            )}
          </div>
          <div className="border-t border-dashed pt-2 text-center" style={{ fontSize: `${fs.footer}px` }}>{draft.invoice_footer}</div>
          <div className="text-center text-slate-500 pt-0.5" style={{ fontSize: `${fs.tech_partner}px` }}>Tech Partner: Aadvik Solutions</div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- MULTI-CATEGORY REPORTS WITH OFFICIAL A4 PRINT & GST REPORT ---------------- */
type ReportCategory = 'overview' | 'sales' | 'gst' | 'expenses' | 'inventory' | 'items';
type DateFilterMode = 'all' | 'today' | 'date' | 'range' | 'month';

export const ReportsView: React.FC<{
  orders: SsOrder[];
  expenses: SsExpense[];
  inventory: SsInventoryItem[];
  settings: SsSettings;
}> = ({ orders, expenses, inventory, settings }) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [cat, setCat] = useState<ReportCategory>('overview');
  const [filterMode, setFilterMode] = useState<DateFilterMode>('all');
  const [exactDate, setExactDate] = useState(todayIso);
  const [fromDate, setFromDate] = useState(todayIso);
  const [toDate, setToDate] = useState(todayIso);
  const [monthVal, setMonthVal] = useState(todayIso.slice(0, 7));
  const [channelFilter, setChannelFilter] = useState<'all' | SsOrder['order_type']>('all');
  const [payModeFilter, setPayModeFilter] = useState('all');
  const [payStatusFilter, setPayStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [expCatFilter, setExpCatFilter] = useState('all');

  const matchesDate = (dateStr: string) => {
    const d = (dateStr || '').slice(0, 10);
    if (filterMode === 'all') return true;
    if (filterMode === 'today') return d === todayIso;
    if (filterMode === 'date') return d === exactDate;
    if (filterMode === 'range') return d >= fromDate && d <= toDate;
    if (filterMode === 'month') return d.slice(0, 7) === monthVal;
    return true;
  };

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          matchesDate(o.created_at) &&
          (channelFilter === 'all' || o.order_type === channelFilter) &&
          (payModeFilter === 'all' || (o.payment_mode || '').toLowerCase() === payModeFilter.toLowerCase()) &&
          (payStatusFilter === 'all' || o.payment_status === payStatusFilter)
      ),
    [orders, filterMode, exactDate, fromDate, toDate, monthVal, channelFilter, payModeFilter, payStatusFilter]
  );
  const filteredExpenses = useMemo(
    () =>
      expenses.filter(
        (e) =>
          matchesDate(e.expense_date) &&
          (expCatFilter === 'all' || e.category === expCatFilter)
      ),
    [expenses, filterMode, exactDate, fromDate, toDate, monthVal, expCatFilter]
  );

  const paidOrders = filteredOrders.filter((o) => o.payment_status === 'paid');
  const totalSales = paidOrders.reduce((s, o) => s + Number(o.total), 0);
  const totalGst = paidOrders.reduce((s, o) => s + Number(o.gst_amount), 0);
  const totalExpenses = filteredExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const netProfit = totalSales - totalExpenses;
  const avgOrderValue = paidOrders.length > 0 ? totalSales / paidOrders.length : 0;
  const totalInventoryValue = inventory.reduce((s, i) => s + Number(i.stock || 0) * Number(i.unit_cost || 0), 0);

  const byType = (Object.keys(ORDER_TYPE_LABELS) as SsOrder['order_type'][]).map((ot) => ({
    label: ORDER_TYPE_LABELS[ot],
    count: paidOrders.filter((o) => o.order_type === ot).length,
    amount: paidOrders.filter((o) => o.order_type === ot).reduce((s, o) => s + Number(o.total), 0),
  }));

  const dailySeries = useMemo(() => {
    const map = new Map<string, { date: string; sales: number; expenses: number }>();
    paidOrders.forEach((o) => {
      const d = (o.created_at || '').slice(0, 10);
      const cur = map.get(d) || { date: d, sales: 0, expenses: 0 };
      cur.sales += Number(o.total || 0);
      map.set(d, cur);
    });
    filteredExpenses.forEach((e) => {
      const d = (e.expense_date || '').slice(0, 10);
      const cur = map.get(d) || { date: d, sales: 0, expenses: 0 };
      cur.expenses += Number(e.amount || 0);
      map.set(d, cur);
    });
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  }, [paidOrders, filteredExpenses]);

  const PIE_COLORS = ['#0F3A22', '#EA580C', '#168BFF', '#D97706', '#E23744'];

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    filteredExpenses.forEach((e) => map.set(e.category, (map.get(e.category) || 0) + Number(e.amount || 0)));
    return Array.from(map.entries()).map(([category, amount]) => ({ category, amount }));
  }, [filteredExpenses]);

  const itemSales = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    paidOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        const prev = map.get(it.name) || { name: it.name, qty: 0, revenue: 0 };
        prev.qty += Number(it.qty || 0);
        prev.revenue += Number(it.qty || 0) * Number(it.price || 0);
        map.set(it.name, prev);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [paidOrders]);

  const filterLabel =
    filterMode === 'all' ? 'All Time'
      : filterMode === 'today' ? `Today (${todayIso})`
      : filterMode === 'date' ? exactDate
      : filterMode === 'range' ? `${fromDate} to ${toDate}`
      : `Month ${monthVal}`;

  const exportCsv = () => {
    let csv = '';
    if (cat === 'gst') {
      csv = 'BillNo,Date,Guest,GSTIN,TaxableValue,CGST,SGST,TotalGST,InvoiceTotal,Status\n' +
        filteredOrders.map((o) => {
          const taxable = Number(o.subtotal || 0) - Number(o.discount || 0);
          const half = Number((Number(o.gst_amount || 0) / 2).toFixed(2));
          return [o.order_number, new Date(o.created_at).toLocaleDateString('en-IN'), `"${o.customer_name}"`, settings.gstin || '', taxable.toFixed(2), half.toFixed(2), half.toFixed(2), Number(o.gst_amount || 0).toFixed(2), Number(o.total || 0).toFixed(2), o.payment_status].join(',');
        }).join('\n');
    } else if (cat === 'expenses') {
      csv = 'Date,Category,Title,Mode,Amount\n' + filteredExpenses.map((e) => [e.expense_date, e.category, `"${e.title}"`, e.payment_mode, e.amount].join(',')).join('\n');
    } else if (cat === 'inventory') {
      csv = 'Item,Category,Qty,Unit,Rate,TotalValue\n' + inventory.map((i) => [`"${i.name}"`, i.category, i.stock, i.unit, i.unit_cost, (Number(i.stock) * Number(i.unit_cost)).toFixed(2)].join(',')).join('\n');
    } else if (cat === 'items') {
      csv = 'Dish,QtySold,Revenue\n' + itemSales.map((x) => [`"${x.name}"`, x.qty, x.revenue.toFixed(2)].join(',')).join('\n');
    } else {
      csv = 'Order,Type,Guest,Phone,Subtotal,Discount,GST,Total,Status,Mode,Date\n' +
        filteredOrders.map((o) =>
          [o.order_number, ORDER_TYPE_LABELS[o.order_type], `"${o.customer_name}"`, o.customer_phone, o.subtotal, o.discount, o.gst_amount, o.total, o.payment_status, o.payment_mode, new Date(o.created_at).toLocaleString('en-IN')].join(',')
        ).join('\n');
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `spice-star-${cat}-${filterMode}.csv`;
    a.click();
  };

  // Official A4 Letterhead Report Print (NO webpage header, NO Install App / + New Order buttons!)
  const printOfficialReport = () => {
    const titleMap: Record<ReportCategory, string> = {
      overview: 'SALES, PROFIT & LOSS STATEMENT',
      sales: 'SALES REGISTER REPORT',
      gst: 'GST TAX SUMMARY REPORT (GSTR-1 FORMAT)',
      expenses: 'EXPENSES REGISTER REPORT',
      inventory: 'INVENTORY VALUATION REPORT',
      items: 'MENU ITEM SALES ANALYSIS',
    };
    const totalTaxable = paidOrders.reduce((s, o) => s + (Number(o.subtotal || 0) - Number(o.discount || 0)), 0);
    const totalHalfGst = Number((totalGst / 2).toFixed(2));
    const logoUrl = `${window.location.origin}${SPICE_STAR.logoUrl}`;

    let bodyTable = '';
    if (cat === 'gst') {
      const rows = paidOrders.map((o) => {
        const taxable = Number(o.subtotal || 0) - Number(o.discount || 0);
        const half = Number((Number(o.gst_amount || 0) / 2).toFixed(2));
        return `<tr><td>${o.order_number}</td><td>${new Date(o.created_at).toLocaleDateString('en-IN')}</td><td>${o.customer_name}</td><td class="num">₹${taxable.toFixed(2)}</td><td class="num">₹${half.toFixed(2)}</td><td class="num">₹${half.toFixed(2)}</td><td class="num">₹${Number(o.gst_amount || 0).toFixed(2)}</td><td class="num"><strong>₹${Number(o.total || 0).toFixed(2)}</strong></td></tr>`;
      }).join('');
      bodyTable = `<table><thead><tr><th>Bill #</th><th>Date</th><th>Guest</th><th class="num">Taxable Amt</th><th class="num">CGST (${settings.gst_rate / 2}%)</th><th class="num">SGST (${settings.gst_rate / 2}%)</th><th class="num">Total GST</th><th class="num">Invoice Total</th></tr></thead><tbody>${rows || '<tr><td colspan="8" style="text-align:center">No paid GST invoices in this period.</td></tr>'}</tbody><tfoot><tr class="tot"><td colspan="3">TOTAL (${paidOrders.length} Paid Invoices)</td><td class="num">₹${totalTaxable.toFixed(2)}</td><td class="num">₹${totalHalfGst.toFixed(2)}</td><td class="num">₹${totalHalfGst.toFixed(2)}</td><td class="num">₹${totalGst.toFixed(2)}</td><td class="num">₹${totalSales.toFixed(2)}</td></tr></tfoot></table>`;
    } else if (cat === 'expenses') {
      const rows = filteredExpenses.map((e) => `<tr><td>${e.expense_date}</td><td>${e.category}</td><td>${e.title}</td><td>${e.payment_mode}</td><td class="num">₹${Number(e.amount).toFixed(2)}</td></tr>`).join('');
      bodyTable = `<table><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Payment Mode</th><th class="num">Amount (₹)</th></tr></thead><tbody>${rows || '<tr><td colspan="5" style="text-align:center">No expenses in this period.</td></tr>'}</tbody><tfoot><tr class="tot"><td colspan="4">TOTAL EXPENSES</td><td class="num">₹${totalExpenses.toFixed(2)}</td></tr></tfoot></table>`;
    } else if (cat === 'inventory') {
      const rows = inventory.map((i) => `<tr><td>${i.name}</td><td>${i.category}${i.subcategory ? ` / ${i.subcategory}` : ''}</td><td class="num">${i.stock} ${i.unit}</td><td class="num">₹${Number(i.unit_cost).toFixed(2)}</td><td class="num"><strong>₹${(Number(i.stock) * Number(i.unit_cost)).toFixed(2)}</strong></td></tr>`).join('');
      bodyTable = `<table><thead><tr><th>Item Name</th><th>Category</th><th class="num">Qty</th><th class="num">Rate (₹)</th><th class="num">Total Value (₹)</th></tr></thead><tbody>${rows || '<tr><td colspan="5" style="text-align:center">No inventory items.</td></tr>'}</tbody><tfoot><tr class="tot"><td colspan="4">GRAND TOTAL INVENTORY VALUE</td><td class="num">₹${totalInventoryValue.toFixed(2)}</td></tr></tfoot></table>`;
    } else if (cat === 'items') {
      const rows = itemSales.map((x, idx) => `<tr><td>${idx + 1}</td><td>${x.name}</td><td class="num">${x.qty}</td><td class="num">₹${x.revenue.toFixed(2)}</td></tr>`).join('');
      bodyTable = `<table><thead><tr><th>#</th><th>Dish Name</th><th class="num">Qty Sold</th><th class="num">Revenue (₹)</th></tr></thead><tbody>${rows || '<tr><td colspan="4" style="text-align:center">No dish sales in this period.</td></tr>'}</tbody><tfoot><tr class="tot"><td colspan="2">TOTAL</td><td class="num">${itemSales.reduce((s, x) => s + x.qty, 0)}</td><td class="num">₹${itemSales.reduce((s, x) => s + x.revenue, 0).toFixed(2)}</td></tr></tfoot></table>`;
    } else if (cat === 'sales') {
      const rows = filteredOrders.map((o) => `<tr><td>${o.order_number}</td><td>${new Date(o.created_at).toLocaleDateString('en-IN')}</td><td>${ORDER_TYPE_LABELS[o.order_type]}</td><td>${o.customer_name}</td><td>${o.payment_mode || '-'}</td><td class="num">₹${Number(o.gst_amount).toFixed(2)}</td><td class="num"><strong>₹${Number(o.total).toFixed(2)}</strong></td><td>${o.payment_status.toUpperCase()}</td></tr>`).join('');
      bodyTable = `<table><thead><tr><th>Bill #</th><th>Date</th><th>Channel</th><th>Guest</th><th>Mode</th><th class="num">GST</th><th class="num">Total (₹)</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="8" style="text-align:center">No orders in this period.</td></tr>'}</tbody><tfoot><tr class="tot"><td colspan="5">TOTAL PAID SALES (${paidOrders.length} Paid)</td><td class="num">₹${totalGst.toFixed(2)}</td><td class="num">₹${totalSales.toFixed(2)}</td><td></td></tr></tfoot></table>`;
    } else {
      const chanRows = byType.map((b) => `<tr><td>${b.label}</td><td class="num">${b.count}</td><td class="num">₹${b.amount.toFixed(2)}</td></tr>`).join('');
      bodyTable = `<div class="subhead">Revenue by Order Channel</div><table><thead><tr><th>Channel</th><th class="num">Paid Orders</th><th class="num">Revenue (₹)</th></tr></thead><tbody>${chanRows}</tbody><tfoot><tr class="tot"><td>TOTAL</td><td class="num">${paidOrders.length}</td><td class="num">₹${totalSales.toFixed(2)}</td></tr></tfoot></table>`;
    }

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${settings.business_name} - ${titleMap[cat]}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 11px; line-height: 1.4; margin: 0; }
  .lh { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0F3A22; padding-bottom: 10px; margin-bottom: 14px; }
  .lh-left { display: flex; gap: 12px; align-items: center; }
  .lh img { width: 54px; height: 54px; border-radius: 999px; object-fit: contain; border: 1px solid #d1d5db; }
  .biz { font-size: 18px; font-weight: 800; color: #0F3A22; }
  .meta { font-size: 10px; color: #4b5563; }
  .rtitle { text-align: right; }
  .rtitle h1 { font-size: 13px; margin: 0; color: #0F3A22; letter-spacing: 0.4px; }
  .kpis { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 14px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; background: #f8fafc; }
  .kpi .lbl { font-size: 9px; color: #64748b; text-transform: uppercase; font-weight: 700; }
  .kpi .val { font-size: 14px; font-weight: 800; color: #0F3A22; margin-top: 2px; }
  .subhead { font-size: 11px; font-weight: 800; color: #0F3A22; margin: 10px 0 6px; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #0F3A22; color: #ffffff; font-size: 10px; text-transform: uppercase; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  tr:nth-child(even) td { background: #f8fafc; }
  .tot td { background: #ecfdf5 !important; font-weight: 800; border-top: 2px solid #0F3A22; }
  .footer { margin-top: 28px; padding-top: 10px; border-top: 1px dashed #94a3b8; display: flex; justify-content: space-between; font-size: 9px; color: #64748b; }
  .sig { text-align: right; margin-top: 32px; font-size: 10px; font-weight: 700; }
</style></head><body>
  <div class="lh">
    <div class="lh-left">
      <img src="${logoUrl}" alt="Logo" />
      <div>
        <div class="biz">${settings.business_name}</div>
        <div class="meta">${settings.address}</div>
        <div class="meta">Phone: ${settings.phone}${settings.gstin ? ` &nbsp;|&nbsp; GSTIN: ${settings.gstin}` : ''}${settings.fssai ? ` &nbsp;|&nbsp; FSSAI: ${settings.fssai}` : ''}</div>
      </div>
    </div>
    <div class="rtitle">
      <h1>${titleMap[cat]}</h1>
      <div class="meta">Period: <strong>${filterLabel}</strong></div>
      <div class="meta">Generated: ${new Date().toLocaleString('en-IN')}</div>
    </div>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="lbl">Paid Sales</div><div class="val">₹${totalSales.toFixed(2)}</div></div>
    <div class="kpi"><div class="lbl">Expenses</div><div class="val" style="color:#be123c">₹${totalExpenses.toFixed(2)}</div></div>
    <div class="kpi"><div class="lbl">Net Profit</div><div class="val" style="color:${netProfit >= 0 ? '#15803d' : '#be123c'}">₹${netProfit.toFixed(2)}</div></div>
    <div class="kpi"><div class="lbl">GST Collected</div><div class="val" style="color:#c2410c">₹${totalGst.toFixed(2)}</div></div>
    <div class="kpi"><div class="lbl">Inventory Value</div><div class="val">₹${totalInventoryValue.toFixed(0)}</div></div>
  </div>
  ${bodyTable}
  <div class="sig">For ${settings.business_name}<br/><br/>_____________________________<br/>Authorized Signatory</div>
  <div class="footer">
    <span>Official Computer-Generated Report — ${settings.business_name}</span>
    <span>Tech Partner: Aadvik Solutions</span>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body></html>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  };

  const shareWhatsApp = () => {
    const txt =
      `*${settings.business_name} — ${cat.toUpperCase()} Report (${filterLabel})*\n` +
      `Total Paid Sales: ₹${totalSales.toLocaleString('en-IN')}\n` +
      `Total Expenses: ₹${totalExpenses.toLocaleString('en-IN')}\n` +
      `Net Profit: ₹${netProfit.toLocaleString('en-IN')}\n` +
      `GST Collected: ₹${totalGst.toFixed(2)}\n` +
      `Inventory Value: ₹${totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}\n` +
      `Orders: ${filteredOrders.length} (${paidOrders.length} Paid)`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F3A22]">Reports &amp; Analytics</h2>
          <p className="text-xs text-slate-500">Showing: <strong>{filterLabel}</strong></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3A22] text-white text-xs font-bold"><Download className="w-3.5 h-3.5" /> Save CSV</button>
          <button onClick={printOfficialReport} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border bg-white text-xs font-bold"><Printer className="w-3.5 h-3.5" /> Official Print (A4)</button>
          <button onClick={shareWhatsApp} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold"><Share2 className="w-3.5 h-3.5" /><MessageSquare className="w-3.5 h-3.5" /> WhatsApp</button>
        </div>
      </div>

      {/* Advanced Multi-Filter Bar */}
      <div className="bg-white rounded-2xl border p-4 space-y-3 text-xs shadow-sm print:hidden">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="font-bold text-slate-600 mr-1">Date:</span>
          {([['all', 'All Time'], ['today', 'Today'], ['date', 'By Date'], ['range', 'Date Range'], ['month', 'By Month']] as [DateFilterMode, string][]).map(([m, label]) => (
            <button key={m} onClick={() => setFilterMode(m)} className={`px-3 py-1.5 rounded-lg font-bold border transition-colors ${filterMode === m ? 'bg-[#0F3A22] text-white border-[#0F3A22]' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
              {label}
            </button>
          ))}
          {filterMode === 'date' && <input type="date" value={exactDate} onChange={(e) => setExactDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border" />}
          {filterMode === 'range' && (
            <div className="flex items-center gap-1.5">
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border" />
              <span>to</span>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-2.5 py-1.5 rounded-lg border" />
            </div>
          )}
          {filterMode === 'month' && <input type="month" value={monthVal} onChange={(e) => setMonthVal(e.target.value)} className="px-2.5 py-1.5 rounded-lg border" />}
        </div>

        <div className="flex flex-wrap gap-2 items-center pt-2 border-t border-slate-100">
          <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value as any)} className="px-2.5 py-1.5 rounded-lg border bg-white font-semibold">
            <option value="all">All Channels</option>
            {(Object.keys(ORDER_TYPE_LABELS) as SsOrder['order_type'][]).map((k) => <option key={k} value={k}>{ORDER_TYPE_LABELS[k]}</option>)}
          </select>
          <select value={payModeFilter} onChange={(e) => setPayModeFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border bg-white font-semibold">
            <option value="all">All Payment Modes</option>
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Online Prepaid">Online Prepaid</option>
          </select>
          <select value={payStatusFilter} onChange={(e) => setPayStatusFilter(e.target.value as any)} className="px-2.5 py-1.5 rounded-lg border bg-white font-semibold">
            <option value="all">All Bill Status</option>
            <option value="paid">Paid Only</option>
            <option value="unpaid">Unpaid Only</option>
          </select>
          <select value={expCatFilter} onChange={(e) => setExpCatFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border bg-white font-semibold">
            <option value="all">All Expense Categories</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            type="button"
            onClick={() => { setFilterMode('all'); setChannelFilter('all'); setPayModeFilter('all'); setPayStatusFilter('all'); setExpCatFilter('all'); }}
            className="ml-auto px-3 py-1.5 rounded-lg border text-slate-600 font-bold hover:bg-slate-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 text-xs print:hidden">
        {([
          ['overview', 'Overview & P&L'],
          ['sales', 'Sales Report'],
          ['gst', 'GST Report (GSTR-1)'],
          ['expenses', 'Expenses Report'],
          ['inventory', 'Inventory Valuation'],
          ['items', 'Menu Item Sales'],
        ] as [ReportCategory, string][]).map(([id, label]) => (
          <button key={id} onClick={() => setCat(id)} className={`px-3.5 py-2 rounded-xl font-bold border ${cat === id ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white border-slate-200 text-slate-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          ['Total Paid Sales', `₹${totalSales.toLocaleString('en-IN')}`, 'text-[#0F3A22]'],
          ['Total Expenses', `₹${totalExpenses.toLocaleString('en-IN')}`, 'text-rose-700'],
          ['Net Profit', `₹${netProfit.toLocaleString('en-IN')}`, netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'],
          ['Avg Order Value', `₹${avgOrderValue.toFixed(0)}`, 'text-blue-700'],
          ['GST Collected', `₹${totalGst.toFixed(2)}`, 'text-[#EA580C]'],
          ['Inventory Value', `₹${totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, 'text-[#0F3A22]'],
        ].map(([label, val, cls]) => (
          <div key={String(label)} className="bg-white p-4 rounded-2xl border shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">{label}</div>
            <div className={`text-xl font-extrabold mt-1 ${cls}`}>{val}</div>
          </div>
        ))}
      </div>

      {cat === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white rounded-2xl border p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#0F3A22] mb-3">Sales vs Expenses Trend</h3>
            <div className="h-64">
              {dailySeries.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No transactions for selected filter.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="sales" name="Sales (₹)" fill="#0F3A22" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses (₹)" fill="#EA580C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          <div className="lg:col-span-5 bg-white rounded-2xl border p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#0F3A22] mb-3">Revenue by Order Channel</h3>
            <div className="h-64">
              {byType.every((b) => b.amount === 0) ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No paid orders yet.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byType.filter((b) => b.amount > 0)} dataKey="amount" nameKey="label" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                      {byType.filter((b) => b.amount > 0).map((_entry, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {cat === 'overview' && (
        <div className="bg-white rounded-2xl border p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900">Sales by Order Channel ({filterLabel})</h3>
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
      )}

      {cat === 'gst' && (() => {
        const taxableTotal = paidOrders.reduce((s, o) => s + (Number(o.subtotal || 0) - Number(o.discount || 0)), 0);
        const cgstTotal = Number((totalGst / 2).toFixed(2));
        const sgstTotal = Number((totalGst / 2).toFixed(2));
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                ['Taxable Value', `₹${taxableTotal.toFixed(2)}`, 'text-slate-900'],
                [`CGST (${settings.gst_rate / 2}%)`, `₹${cgstTotal.toFixed(2)}`, 'text-[#0F3A22]'],
                [`SGST (${settings.gst_rate / 2}%)`, `₹${sgstTotal.toFixed(2)}`, 'text-[#0F3A22]'],
                ['Total GST Payable', `₹${totalGst.toFixed(2)}`, 'text-[#EA580C]'],
              ].map(([lbl, val, cls]) => (
                <div key={String(lbl)} className="bg-white p-4 rounded-2xl border shadow-sm">
                  <div className="text-[11px] font-semibold text-slate-500">{lbl}</div>
                  <div className={`text-xl font-extrabold mt-1 ${cls}`}>{val}</div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-3">Bill #</th>
                    <th>Date</th>
                    <th>Guest</th>
                    <th className="text-right">Taxable</th>
                    <th className="text-right">CGST</th>
                    <th className="text-right">SGST</th>
                    <th className="text-right">Total GST</th>
                    <th className="p-3 text-right">Invoice Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {paidOrders.length === 0 && (
                    <tr><td colSpan={8} className="p-6 text-center text-slate-400">No paid GST invoices in this period.</td></tr>
                  )}
                  {paidOrders.map((o) => {
                    const taxable = Number(o.subtotal || 0) - Number(o.discount || 0);
                    const half = Number((Number(o.gst_amount || 0) / 2).toFixed(2));
                    return (
                      <tr key={o.id}>
                        <td className="p-3 font-mono font-bold">{o.order_number}</td>
                        <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                        <td>{o.customer_name}</td>
                        <td className="text-right font-mono">₹{taxable.toFixed(2)}</td>
                        <td className="text-right font-mono">₹{half.toFixed(2)}</td>
                        <td className="text-right font-mono">₹{half.toFixed(2)}</td>
                        <td className="text-right font-mono font-bold text-[#EA580C]">₹{Number(o.gst_amount || 0).toFixed(2)}</td>
                        <td className="p-3 text-right font-mono font-bold text-[#0F3A22]">₹{Number(o.total || 0).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {cat === 'sales' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Bill #</th><th>Date</th><th>Channel</th><th>Guest</th><th>GST</th><th>Total</th><th>Status</th></tr></thead>
            <tbody className="divide-y">
              {filteredOrders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-mono font-bold">{o.order_number}</td>
                  <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td>{ORDER_TYPE_LABELS[o.order_type]}</td>
                  <td>{o.customer_name}</td>
                  <td>₹{Number(o.gst_amount).toFixed(2)}</td>
                  <td className="font-bold">₹{Number(o.total).toFixed(2)}</td>
                  <td>{o.payment_status === 'paid' ? `Paid (${o.payment_mode})` : 'Unpaid'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cat === 'expenses' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {expenseByCategory.map((e) => (
              <div key={e.category} className="bg-white rounded-xl border p-3.5">
                <div className="text-slate-500 font-semibold">{e.category}</div>
                <div className="text-lg font-extrabold text-rose-700 mt-1">₹{e.amount.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Date</th><th>Category</th><th>Title</th><th>Mode</th><th>Amount</th></tr></thead>
              <tbody className="divide-y">
                {filteredExpenses.map((e) => (
                  <tr key={e.id}><td className="p-3">{e.expense_date}</td><td>{e.category}</td><td className="font-bold">{e.title}</td><td>{e.payment_mode}</td><td className="font-bold text-rose-700">₹{Number(e.amount).toLocaleString('en-IN')}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {cat === 'inventory' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Item</th><th>Category</th><th>Qty</th><th>Rate</th><th>Total Value</th></tr></thead>
            <tbody className="divide-y">
              {inventory.map((i) => (
                <tr key={i.id}>
                  <td className="p-3 font-bold">{i.name}</td>
                  <td>{i.category}</td>
                  <td className="font-mono">{i.stock} {i.unit}</td>
                  <td className="font-mono">₹{Number(i.unit_cost).toLocaleString('en-IN')}</td>
                  <td className="font-mono font-bold text-[#0F3A22]">₹{(Number(i.stock) * Number(i.unit_cost)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cat === 'items' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Dish Name</th><th>Qty Sold</th><th>Revenue</th></tr></thead>
            <tbody className="divide-y">
              {itemSales.map((it) => (
                <tr key={it.name}><td className="p-3 font-bold">{it.name}</td><td className="font-mono font-bold">{it.qty}</td><td className="font-bold text-[#0F3A22]">₹{it.revenue.toLocaleString('en-IN')}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* ---------------- ADMIN-ONLY: CHANGE PASSWORD PANEL ---------------- */
export const AdminPasswordPanel: React.FC<{
  adminEmail: string;
  onNotify: (msg: string) => void;
}> = ({ adminEmail, onNotify }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErr('');

    if (newPassword.length < 6) {
      setErr('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr('New password and Confirm password do not match.');
      return;
    }

    setSaving(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: currentPassword,
      });
      if (authErr) {
        setErr('Current password is incorrect.');
        return;
      }

      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updErr) {
        setErr(updErr.message);
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Admin password changed successfully!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs mt-6 shadow-sm">
      <div>
        <h3 className="text-base font-extrabold text-[#0F3A22]">Change Admin Password</h3>
        <p className="text-slate-500 mt-0.5">
          Update login password for <strong>{adminEmail}</strong>. Current password is required for security.
        </p>
      </div>
      {err && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
          {err}
        </div>
      )}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2 rounded-lg border"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">New Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 6 characters"
            className="w-full px-3 py-2 rounded-lg border"
          />
        </div>
        <div>
          <label className="font-bold text-slate-700 block mb-1">Confirm Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            className="w-full px-3 py-2 rounded-lg border"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2.5 rounded-xl bg-[#0F3A22] hover:bg-[#0a2918] text-white font-bold disabled:opacity-50"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

/* ---------------- ADMIN-ONLY DANGER ZONE: SELECTIVE RESET TO 0 ---------------- */
type ResetKey =
  | 'orders'
  | 'expenses'
  | 'inventory_zero'
  | 'inventory_delete'
  | 'menu'
  | 'tables_available'
  | 'tables_delete'
  | 'bookings'
  | 'customers'
  | 'staff'
  | 'aggregator_data';

const RESET_OPTIONS: { key: ResetKey; label: string; desc: string }[] = [
  { key: 'orders', label: 'Orders, Bills & Sales Reports', desc: 'Deletes all orders, KOTs, invoices and resets sales reports to ₹0.' },
  { key: 'expenses', label: 'Expenses', desc: 'Deletes all daily expense entries and resets expenses to ₹0.' },
  { key: 'inventory_zero', label: 'Inventory Stock Qty → 0', desc: 'Keeps your inventory items & categories, sets all quantities to 0.' },
  { key: 'inventory_delete', label: 'Delete All Inventory Items', desc: 'Removes all inventory item rows completely.' },
  { key: 'menu', label: 'Food Menu & Recipes', desc: 'Deletes all menu dishes and saved AI recipes.' },
  { key: 'tables_available', label: 'Reset All Tables to Available', desc: 'Keeps all tables, clears occupied/reserved status.' },
  { key: 'tables_delete', label: 'Delete All Tables', desc: 'Removes all table definitions.' },
  { key: 'bookings', label: 'Party & Event Bookings', desc: 'Deletes all birthday/kitty/event reservations.' },
  { key: 'customers', label: 'Customers Directory', desc: 'Deletes saved customer records & visit totals.' },
  { key: 'staff', label: 'Staff Members', desc: 'Deletes all staff entries and PINs.' },
  { key: 'aggregator_data', label: 'Swiggy/Zomato Orders & Sync Logs', desc: 'Clears aggregator orders, webhook events & sync logs.' },
];

export const AdminResetPanel: React.FC<{
  adminEmail: string;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}> = ({ adminEmail, onRefresh, onNotify }) => {
  const [selected, setSelected] = useState<ResetKey[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [running, setRunning] = useState(false);

  const toggle = (k: ResetKey) => {
    setSelected((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  };

  const executeReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || selected.length === 0) return;
    setErr('');
    setRunning(true);
    try {
      // 1) Re-authenticate admin with their real password!
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password,
      });
      if (authErr) {
        setErr('Incorrect password. Reset cancelled for security.');
        return;
      }

      // 2) Perform ONLY the checked reset actions
      const done: string[] = [];
      for (const k of selected) {
        if (k === 'orders') {
          await supabase.from('ss_orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Orders & Reports');
        } else if (k === 'expenses') {
          await supabase.from('ss_expenses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Expenses');
        } else if (k === 'inventory_zero') {
          await supabase.from('ss_inventory').update({ stock: 0, updated_at: new Date().toISOString() }).neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Inventory Qty → 0');
        } else if (k === 'inventory_delete') {
          await supabase.from('ss_inventory').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Inventory Items Deleted');
        } else if (k === 'menu') {
          await supabase.from('ss_menu_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Menu & Recipes');
        } else if (k === 'tables_available') {
          await supabase.from('ss_tables').update({ status: 'available' }).neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Tables Reset to Available');
        } else if (k === 'tables_delete') {
          await supabase.from('ss_tables').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Tables Deleted');
        } else if (k === 'bookings') {
          await supabase.from('ss_bookings').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Party & Event Bookings');
        } else if (k === 'customers') {
          await supabase.from('ss_customers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Customers');
        } else if (k === 'staff') {
          await supabase.from('ss_staff').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Staff');
        } else if (k === 'aggregator_data') {
          await supabase.from('aggregator_orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          await supabase.from('aggregator_sync_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          await supabase.from('aggregator_webhook_events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
          done.push('Aggregator Orders & Logs');
        }
      }

      setModalOpen(false);
      setPassword('');
      setSelected([]);
      onNotify(`Reset completed: ${done.join(', ')}.`);
      onRefresh();
    } catch (er: any) {
      setErr(er?.message || 'Reset failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="bg-rose-50/60 border-2 border-rose-200 rounded-2xl p-6 space-y-4 text-xs mt-6">
      <div className="flex flex-wrap justify-between items-start gap-2">
        <div>
          <h3 className="text-base font-extrabold text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Danger Zone — Admin Reset Data to 0
          </h3>
          <p className="text-rose-700/80 mt-0.5">
            Tick the items you want to reset. Re-entering your Admin password and warning confirmation are required.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelected(RESET_OPTIONS.map((o) => o.key))}
            className="px-3 py-1.5 rounded-lg border border-rose-300 bg-white text-rose-700 font-bold"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="px-3 py-1.5 rounded-lg border bg-white text-slate-600 font-bold"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {RESET_OPTIONS.map((opt) => {
          const checked = selected.includes(opt.key);
          return (
            <label
              key={opt.key}
              className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                checked ? 'bg-rose-100/80 border-rose-400' : 'bg-white border-rose-200/70'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(opt.key)}
                className="mt-0.5 accent-rose-600"
              />
              <div>
                <div className="font-bold text-slate-900">{opt.label}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{opt.desc}</div>
              </div>
            </label>
          );
        })}
      </div>

      <div className="pt-2">
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={() => { setErr(''); setPassword(''); setModalOpen(true); }}
          className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-40"
        >
          Reset Selected ({selected.length}) to 0...
        </button>
      </div>

      {/* PASSWORD + WARNING CONFIRMATION POPUP */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={executeReset} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border-2 border-rose-300">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-rose-800">Warning: Permanent Reset!</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  This action cannot be undone. The following selected data will be reset/cleared to <strong>0</strong>:
                </p>
              </div>
            </div>

            <ul className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs font-bold text-rose-800 list-disc pl-6 space-y-1">
              {selected.map((k) => {
                const label = RESET_OPTIONS.find((o) => o.key === k)?.label || k;
                return <li key={k}>{label}</li>;
              })}
            </ul>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Re-enter Admin Password ({adminEmail})
              </label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password to confirm"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:outline-none text-sm"
              />
            </div>

            {err && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs">
                {err}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={running || !password}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"
              >
                {running ? 'Resetting...' : 'YES, RESET NOW'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
