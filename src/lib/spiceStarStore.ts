import { supabase } from './supabase';

export const SPICE_STAR = {
  name: 'Spice Star Family Dhaba',
  tagline: 'Come Hungry, Leave Happy!',
  message: 'Good Food & Great Memories',
  phone: '077133666336',
  address: 'Ring Road No. 1, Near Raipura Over Bridge, Raipur (CG)',
  logoUrl: '/restaurant/spice-star-logo.jpg',
  gstDefault: 5,
  highlights: [
    'Family Restaurant',
    'Birthday Party',
    'Kitty Party',
    'Event Reservation',
    'Indian Food',
    'Veg & Non-Veg',
    'Dine-in',
    'Swiggy / Zomato',
    'Home Delivery',
  ],
} as const;

export type SsRole = 'Admin' | 'Manager' | 'Biller' | 'Accountant' | 'Kitchen' | 'Captain';
export const ALL_ROLES: SsRole[] = ['Admin', 'Manager', 'Biller', 'Accountant', 'Kitchen', 'Captain'];

export const ALL_MODULES = [
  'dashboard',
  'pos',
  'tables',
  'kds',
  'menu',
  'bookings',
  'billing',
  'inventory',
  'expenses',
  'customers',
  'reports',
  'aggregators',
  'staff',
  'settings',
] as const;
export type SsModule = (typeof ALL_MODULES)[number];

export const DEFAULT_ROLE_PERMISSIONS: Record<SsRole, SsModule[]> = {
  Admin: [...ALL_MODULES],
  Manager: ['dashboard', 'pos', 'tables', 'kds', 'menu', 'bookings', 'billing', 'inventory', 'expenses', 'customers', 'reports', 'aggregators'],
  Biller: ['dashboard', 'pos', 'tables', 'billing', 'customers'],
  Accountant: ['dashboard', 'billing', 'expenses', 'inventory', 'reports'],
  Kitchen: ['kds', 'menu'],
  Captain: ['pos', 'tables', 'kds', 'bookings'],
};

export interface SsTable {
  id: string;
  name: string;
  floor: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'billed';
}

export interface SsRecipeIngredient {
  name: string;
  qty: number;
  unit: string; // 'g' | 'ml' | 'kg' | 'ltr' | 'pcs'
  ingredient_id?: string;
}

export interface SsMenuItem {
  id: string;
  name: string;
  category: string;
  diet: 'veg' | 'non_veg' | 'egg';
  price: number;
  gst_rate: number;
  available: boolean;
  recipe?: SsRecipeIngredient[];
}

export interface SsOrderItem {
  menu_id: string;
  name: string;
  price: number;
  qty: number;
  diet: 'veg' | 'non_veg' | 'egg';
}

export interface SsOrder {
  id: string;
  order_number: string;
  order_type: 'dine_in' | 'takeaway' | 'swiggy' | 'zomato' | 'home_delivery';
  table_name: string;
  customer_name: string;
  customer_phone: string;
  items: SsOrderItem[];
  subtotal: number;
  discount: number;
  gst_amount: number;
  total: number;
  kot_status: 'pending' | 'preparing' | 'ready' | 'served';
  payment_status: 'unpaid' | 'paid';
  payment_mode: string;
  created_at: string;
}

export interface SsBooking {
  id: string;
  guest_name: string;
  phone: string;
  event_type: 'Birthday Party' | 'Kitty Party' | 'Family Gathering' | 'Event Reservation';
  event_date: string;
  event_time: string;
  guests: number;
  advance_paid: number;
  notes: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
}

export interface SsCustomer {
  id: string;
  name: string;
  phone: string;
  visits: number;
  total_spend: number;
  notes: string;
  last_visit: string;
}

export interface SsInventoryCategory {
  id: string;
  name: string;
  subcategories: string[];
}

export const DEFAULT_INVENTORY_CATEGORIES: SsInventoryCategory[] = [
  {
    id: 'cat-1',
    name: 'Grocery & Raw Materials',
    subcategories: [
      'Rice, Atta, Maida',
      'Pulses & Dal',
      'Sugar, Salt, Spices',
      'Cooking Oil & Ghee',
      'Sauces & Vinegar',
      'Dry Fruits',
      'Masala & Seasoning',
    ],
  },
  {
    id: 'cat-2',
    name: 'Vegetables & Fruits',
    subcategories: [
      'Fresh Vegetables',
      'Leafy Vegetables',
      'Fresh Fruits',
      'Frozen Vegetables',
      'Herbs & Salad Items',
    ],
  },
  {
    id: 'cat-3',
    name: 'Dairy & Bakery Products',
    subcategories: [
      'Milk',
      'Paneer',
      'Cheese',
      'Butter',
      'Cream',
      'Curd',
      'Bread',
      'Cake Materials',
      'Baking Powder & Yeast',
    ],
  },
  {
    id: 'cat-4',
    name: 'Meat, Seafood & Poultry',
    subcategories: [
      'Chicken',
      'Mutton',
      'Fish',
      'Prawns',
      'Eggs',
      'Frozen Meat',
      'Seafood',
    ],
  },
  {
    id: 'cat-5',
    name: 'Beverages & Drinks',
    subcategories: [
      'Soft Drinks',
      'Packaged Water',
      'Juices',
      'Tea & Coffee',
      'Energy Drinks',
      'Syrups',
      'Beverage Concentrates',
    ],
  },
  {
    id: 'cat-6',
    name: 'Kitchen Consumables',
    subcategories: [
      'Aluminium Foil',
      'Butter Paper',
      'Cling Film',
      'Tissue Paper',
      'Disposable Gloves',
      'Kitchen Towels',
      'Cleaning Cloth',
    ],
  },
  {
    id: 'cat-7',
    name: 'Packaging Materials',
    subcategories: [
      'Food Containers',
      'Pizza Boxes',
      'Burger Boxes',
      'Paper Bags',
      'Disposable Plates',
      'Disposable Cups',
      'Spoons & Forks',
      'Takeaway Packaging',
      'Delivery Seals',
    ],
  },
  {
    id: 'cat-8',
    name: 'Cleaning & Hygiene',
    subcategories: [
      'Dishwashing Liquid',
      'Floor Cleaner',
      'Surface Cleaner',
      'Sanitizer',
      'Handwash',
      'Toilet Cleaner',
      'Garbage Bags',
      'Pest Control Supplies',
    ],
  },
  {
    id: 'cat-9',
    name: 'Kitchen Equipment & Tools',
    subcategories: [
      'Knives',
      'Chopping Boards',
      'Utensils',
      'Pans & Pots',
      'Trays',
      'Storage Containers',
      'Gas Burners',
      'Small Kitchen Appliances',
    ],
  },
  {
    id: 'cat-10',
    name: 'Restaurant Service Items',
    subcategories: [
      'Plates',
      'Bowls',
      'Glasses',
      'Cups & Saucers',
      'Spoons & Forks',
      'Serving Trays',
      'Table Mats',
      'Napkins',
      'Cutlery Sets',
    ],
  },
  {
    id: 'cat-11',
    name: 'Staff & Housekeeping Supplies',
    subcategories: [
      'Staff Uniforms',
      'Aprons',
      'Caps',
      'Hairnets',
      'Safety Gloves',
      'Mops',
      'Brooms',
      'Brushes',
    ],
  },
  {
    id: 'cat-12',
    name: 'Maintenance & Utilities',
    subcategories: [
      'LPG Cylinders',
      'Electrical Supplies',
      'Plumbing Materials',
      'Repair Parts',
      'Batteries',
      'Water Filters',
      'Equipment Spare Parts',
    ],
  },
];

export interface SsInventoryItem {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  unit: string;
  stock: number;
  min_alert: number;
  unit_cost: number;
}

export interface SsExpense {
  id: string;
  category: string;
  title: string;
  amount: number;
  payment_mode: string;
  expense_date: string;
  notes: string;
}

export interface SsStaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: SsRole;
  pin: string;
  active: boolean;
}

export interface SsPrintFontSizes {
  business_name: number;
  header_meta: number;
  invoice_header: number;
  items: number;
  total: number;
  footer: number;
  tech_partner: number;
  kot: number;
}

export const DEFAULT_PRINT_FONT_SIZES: SsPrintFontSizes = {
  business_name: 16,
  header_meta: 10,
  invoice_header: 12,
  items: 11,
  total: 14,
  footer: 10,
  tech_partner: 9,
  kot: 12,
};

export interface SsSettings {
  id: string;
  business_name: string;
  tagline: string;
  address: string;
  phone: string;
  gstin: string;
  fssai: string;
  gst_rate: number;
  paper_size: '58mm' | '80mm' | 'A4';
  auto_print_kot: boolean;
  auto_print_invoice: boolean;
  show_logo_on_bill: boolean;
  invoice_header: string;
  invoice_footer: string;
  upi_id?: string;
  font_sizes?: SsPrintFontSizes;
  inventory_categories?: SsInventoryCategory[];
  role_permissions: Record<SsRole, SsModule[]>;
  lock_minutes: number;
}

export const DEFAULT_SETTINGS: SsSettings = {
  id: 'global',
  business_name: SPICE_STAR.name,
  tagline: SPICE_STAR.tagline,
  address: SPICE_STAR.address,
  phone: SPICE_STAR.phone,
  gstin: '',
  fssai: '',
  gst_rate: 5,
  paper_size: '80mm',
  auto_print_kot: true,
  auto_print_invoice: true,
  show_logo_on_bill: true,
  invoice_header: 'TAX INVOICE',
  invoice_footer: 'Thank you for visiting! Good Food & Great Memories.',
  upi_id: '',
  font_sizes: DEFAULT_PRINT_FONT_SIZES,
  inventory_categories: DEFAULT_INVENTORY_CATEGORIES,
  role_permissions: DEFAULT_ROLE_PERMISSIONS,
  lock_minutes: 10,
};

export const ORDER_TYPE_LABELS: Record<SsOrder['order_type'], string> = {
  dine_in: 'Dine-in',
  takeaway: 'Takeaway',
  swiggy: 'Swiggy',
  zomato: 'Zomato',
  home_delivery: 'Home Delivery',
};

export const MENU_CATEGORIES = [
  'Tea',
  'Beverages',
  'Breakfast',
  'Dal',
  'Paneer',
  'Veg Main Course',
  'Egg',
  'Chicken',
  'Mutton',
  'Roti',
  'Paratha',
  'Naan',
  'Kulcha',
  'Rice',
  'Biryani',
  'Chinese',
  'Fast Food',
  'Snacks',
  'Starter',
  'Salad',
  'Raita',
  'Sides',
  'Water',
  'Cold Drinks',
  'Shakes',
  'Dessert',
  'Ice Cream',
  'Thali',
  'Combo',
];

export const EXPENSE_CATEGORIES = [
  'Vegetables & Produce',
  'Meat, Chicken & Dairy',
  'Groceries & Spices',
  'Gas & Electricity',
  'Staff Salary & Advances',
  'Swiggy / Zomato Commission',
  'Packaging & Supplies',
  'Maintenance & Misc',
  'Other',
];

export const STARTER_TABLES: Omit<SsTable, 'id'>[] = [
  { name: 'Table 1', floor: 'Main Hall', capacity: 4, status: 'available' },
  { name: 'Table 2', floor: 'Main Hall', capacity: 4, status: 'available' },
  { name: 'Table 3', floor: 'Family AC Hall', capacity: 6, status: 'available' },
  { name: 'Table 4', floor: 'Family AC Hall', capacity: 8, status: 'available' },
  { name: 'Party Hall A', floor: 'Celebration Zone', capacity: 25, status: 'available' },
  { name: 'Outdoor 1', floor: 'Garden Dhaba', capacity: 6, status: 'available' },
];

export const STARTER_MENU: Omit<SsMenuItem, 'id'>[] = [
  { name: 'Paneer Tikka', category: 'Starters (Veg)', diet: 'veg', price: 240, gst_rate: 5, available: true },
  { name: 'Chicken Tikka', category: 'Starters (Non-Veg)', diet: 'non_veg', price: 290, gst_rate: 5, available: true },
  { name: 'Dal Tadka', category: 'Main Course (Veg)', diet: 'veg', price: 180, gst_rate: 5, available: true },
  { name: 'Paneer Butter Masala', category: 'Main Course (Veg)', diet: 'veg', price: 260, gst_rate: 5, available: true },
  { name: 'Butter Chicken', category: 'Main Course (Non-Veg)', diet: 'non_veg', price: 320, gst_rate: 5, available: true },
  { name: 'Mutton Handi', category: 'Main Course (Non-Veg)', diet: 'non_veg', price: 420, gst_rate: 5, available: true },
  { name: 'Butter Naan', category: 'Breads & Roti', diet: 'veg', price: 45, gst_rate: 5, available: true },
  { name: 'Tandoori Roti', category: 'Breads & Roti', diet: 'veg', price: 20, gst_rate: 5, available: true },
  { name: 'Veg Biryani', category: 'Rice & Biryani', diet: 'veg', price: 220, gst_rate: 5, available: true },
  { name: 'Chicken Dum Biryani', category: 'Rice & Biryani', diet: 'non_veg', price: 280, gst_rate: 5, available: true },
  { name: 'Special Family Thali', category: 'Thali & Combos', diet: 'veg', price: 350, gst_rate: 5, available: true },
  { name: 'Masala Chai / Lassi', category: 'Beverages & Desserts', diet: 'veg', price: 60, gst_rate: 5, available: true },
];

export const STARTER_INVENTORY: Omit<SsInventoryItem, 'id'>[] = [
  { name: 'Basmati Rice', category: 'Groceries', unit: 'kg', stock: 50, min_alert: 10, unit_cost: 95 },
  { name: 'Fresh Paneer', category: 'Dairy', unit: 'kg', stock: 12, min_alert: 4, unit_cost: 340 },
  { name: 'Chicken (Curry Cut)', category: 'Non-Veg', unit: 'kg', stock: 18, min_alert: 5, unit_cost: 220 },
  { name: 'Cooking Oil', category: 'Groceries', unit: 'ltr', stock: 30, min_alert: 8, unit_cost: 135 },
  { name: 'Wheat Flour (Atta)', category: 'Groceries', unit: 'kg', stock: 40, min_alert: 10, unit_cost: 42 },
  { name: 'LPG Commercial Cylinder', category: 'Gas', unit: 'pcs', stock: 4, min_alert: 2, unit_cost: 1750 },
];

export function computeBill(items: SsOrderItem[], discount = 0, gstEnabled = true, gstRate = 5) {
  const subtotal = items.reduce((sum, it) => sum + Number(it.price) * Number(it.qty), 0);
  const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
  const taxable = subtotal - safeDiscount;
  const gst_amount = gstEnabled ? Number(((taxable * gstRate) / 100).toFixed(2)) : 0;
  const total = Number((taxable + gst_amount).toFixed(2));
  return { subtotal, discount: safeDiscount, gst_amount, total };
}

export function buildBillQrUrl(
  amount: number,
  orderNumber: string,
  settings: Pick<SsSettings, 'business_name' | 'upi_id'>
) {
  const amt = Number(amount || 0).toFixed(2);
  const upi = (settings.upi_id || '').trim();
  const payload = upi
    ? `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(settings.business_name)}&am=${amt}&cu=INR&tn=${encodeURIComponent(orderNumber)}`
    : `BILL:${orderNumber} | ${settings.business_name} | Amount: Rs.${amt}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=${encodeURIComponent(payload)}`;
}

/**
 * Generates clean thermal (58mm / 80mm) or A4 print HTML and launches direct print dialog!
 */
export function openDirectPrintWindow(
  kind: 'kot' | 'invoice',
  order: Pick<
    SsOrder,
    'order_number' | 'order_type' | 'table_name' | 'customer_name' | 'customer_phone' | 'items' | 'subtotal' | 'discount' | 'gst_amount' | 'total' | 'payment_status' | 'payment_mode' | 'created_at'
  >,
  settings: SsSettings
) {
  const wMm = settings.paper_size === '58mm' ? '54mm' : settings.paper_size === '80mm' ? '74mm' : '190mm';
  const fs: SsPrintFontSizes = { ...DEFAULT_PRINT_FONT_SIZES, ...(settings.font_sizes || {}) };
  const fontSize = kind === 'kot' ? `${fs.kot}px` : `${fs.items}px`;
  const halfGst = Number((Number(order.gst_amount) / 2).toFixed(2));
  const qrUrl = kind === 'invoice' ? buildBillQrUrl(Number(order.total), order.order_number, settings) : '';
  const logoHtml =
    kind === 'invoice' && settings.show_logo_on_bill
      ? `<img src="${window.location.origin}${SPICE_STAR.logoUrl}" style="width:52px;height:52px;border-radius:999px;object-fit:contain;margin:0 auto 4px;display:block" />`
      : '';

  const rowsHtml = (order.items || [])
    .map((it) =>
      kind === 'kot'
        ? `<tr><td style="padding:3px 0;font-weight:700">${it.name}</td><td style="text-align:right;font-weight:800">×${it.qty}</td></tr>`
        : `<tr><td style="padding:3px 0">${it.name}</td><td style="text-align:center">${it.qty}</td><td style="text-align:right">₹${(it.price * it.qty).toFixed(0)}</td></tr>`
    )
    .join('');

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${kind.toUpperCase()} ${order.order_number}</title>
<style>
  @page { margin: 4mm; size: auto; }
  body { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; width: ${wMm}; margin: 0 auto; font-size: ${fontSize}; color: #111; line-height: 1.35; }
  .center { text-align: center; }
  .hr { border-top: 1px dashed #333; margin: 6px 0; }
  table { width: 100%; border-collapse: collapse; }
</style></head><body>
  ${logoHtml}
  <div class="center" style="font-weight:900;font-size:${fs.business_name}px">${settings.business_name}</div>
  ${kind === 'kot'
    ? `<div class="center" style="font-weight:800;font-size:${fs.kot + 1}px;margin-top:2px">*** KITCHEN ORDER (KOT) ***</div>`
    : `<div class="center" style="font-size:${fs.header_meta}px">${settings.address}</div>
       <div class="center" style="font-size:${fs.header_meta}px">Ph: ${settings.phone}</div>
       ${settings.gstin ? `<div class="center" style="font-size:${fs.header_meta}px">GSTIN: ${settings.gstin}</div>` : ''}
       ${settings.fssai ? `<div class="center" style="font-size:${fs.header_meta}px">FSSAI: ${settings.fssai}</div>` : ''}
       <div class="center" style="font-weight:800;font-size:${fs.invoice_header}px;margin-top:3px">${settings.invoice_header || 'TAX INVOICE'}</div>`}
  <div class="hr"></div>
  <div style="font-size:${fs.header_meta}px"><strong>${kind === 'kot' ? 'KOT' : 'Bill'}:</strong> ${order.order_number} &nbsp; <strong>${ORDER_TYPE_LABELS[order.order_type]}</strong></div>
  ${order.table_name ? `<div style="font-size:${fs.header_meta}px"><strong>Table:</strong> ${order.table_name}</div>` : ''}
  <div style="font-size:${fs.header_meta}px"><strong>Guest:</strong> ${order.customer_name || 'Walk-in'}${order.customer_phone ? ` (${order.customer_phone})` : ''}</div>
  <div style="font-size:${fs.header_meta}px"><strong>Time:</strong> ${new Date(order.created_at || Date.now()).toLocaleString('en-IN')}</div>
  <div class="hr"></div>
  <table style="font-size:${kind === 'kot' ? fs.kot : fs.items}px">
    ${kind === 'kot'
      ? `<tr><th style="text-align:left">Item</th><th style="text-align:right">Qty</th></tr>`
      : `<tr><th style="text-align:left">Item</th><th>Qty</th><th style="text-align:right">Amt</th></tr>`}
    ${rowsHtml}
  </table>
  ${kind === 'invoice'
    ? `<div class="hr"></div>
       <table>
         <tr><td>Subtotal</td><td style="text-align:right">₹${Number(order.subtotal).toFixed(2)}</td></tr>
         ${Number(order.discount) > 0 ? `<tr><td>Discount</td><td style="text-align:right">-₹${Number(order.discount).toFixed(2)}</td></tr>` : ''}
         ${Number(order.gst_amount) > 0
           ? `<tr><td>CGST (${settings.gst_rate / 2}%)</td><td style="text-align:right">₹${halfGst.toFixed(2)}</td></tr>
              <tr><td>SGST (${settings.gst_rate / 2}%)</td><td style="text-align:right">₹${halfGst.toFixed(2)}</td></tr>`
           : ''}
         <tr style="font-weight:900;font-size:${fs.total}px;border-top:1px solid #111"><td>TOTAL</td><td style="text-align:right">₹${Number(order.total).toFixed(2)}</td></tr>
       </table>
       <div style="margin-top:4px;font-size:${fs.header_meta}px"><strong>Payment:</strong> ${order.payment_status === 'paid' ? `PAID (${order.payment_mode || 'Cash/UPI'})` : 'UNPAID'}</div>
       <div class="hr"></div>
       ${settings.upi_id && settings.upi_id.trim()
         ? `<div class="center" style="margin:6px 0">
              <img src="${qrUrl}" alt="UPI Payment QR" style="width:110px;height:110px;margin:0 auto;display:block;border:1px solid #ddd;padding:2px" />
              <div style="font-size:${fs.header_meta}px;font-weight:800;margin-top:3px">Scan to Pay ₹${Number(order.total).toFixed(2)}</div>
              <div style="font-size:${Math.max(8, fs.header_meta - 1)}px;opacity:0.85">UPI: ${settings.upi_id.trim()}</div>
            </div>`
         : `<div class="center" style="font-size:${fs.footer}px;opacity:0.75;margin:4px 0">Set UPI ID in Printer &amp; Invoice Settings to enable Scan-to-Pay QR</div>`}
       <div class="hr"></div>
       <div class="center" style="font-size:${fs.footer}px">${settings.invoice_footer}</div>
       <div class="center" style="font-size:${fs.tech_partner}px;margin-top:4px;opacity:0.7">Tech Partner: Aadvik Solutions</div>`
    : `<div class="hr"></div><div class="center" style="font-weight:700">--- END OF KOT ---</div>`}
  <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 350); };</script>
</body></html>`;

  const win = window.open('', '_blank', 'width=420,height=640');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

/**
 * Converts recipe ingredient quantity into the matching inventory item's unit.
 */
function convertQtyToUnit(qty: number, fromUnit: string, toUnit: string): number {
  const f = (fromUnit || '').toLowerCase().trim();
  const t = (toUnit || '').toLowerCase().trim();
  if (f === t) return qty;
  if (f === 'g' && t === 'kg') return qty / 1000;
  if (f === 'kg' && t === 'g') return qty * 1000;
  if (f === 'ml' && (t === 'ltr' || t === 'l')) return qty / 1000;
  if ((f === 'ltr' || f === 'l') && t === 'ml') return qty * 1000;
  return qty;
}

/**
 * Deducts real-time inventory stock based on saved menu item recipes for sold quantities.
 * Returns number of inventory items updated.
 */
export async function deductInventoryForOrder(
  soldDeltas: { menu_id: string; qty: number }[],
  menuItems: SsMenuItem[],
  inventoryItems: SsInventoryItem[]
): Promise<number> {
  if (!supabase || soldDeltas.length === 0 || inventoryItems.length === 0) return 0;

  const usageByInvId = new Map<string, number>();

  for (const line of soldDeltas) {
    if (!line.qty || line.qty <= 0) continue;
    const dish = menuItems.find((m) => m.id === line.menu_id);
    const recipe = Array.isArray(dish?.recipe) ? dish!.recipe : [];
    for (const ing of recipe) {
      const target =
        (ing.ingredient_id ? inventoryItems.find((iv) => iv.id === ing.ingredient_id) : undefined) ||
        inventoryItems.find((iv) => iv.name.toLowerCase().trim() === (ing.name || '').toLowerCase().trim());
      if (!target) continue;
      const deducted = convertQtyToUnit(Number(ing.qty) * line.qty, ing.unit, target.unit);
      if (deducted > 0) {
        usageByInvId.set(target.id, (usageByInvId.get(target.id) || 0) + deducted);
      }
    }
  }

  let updated = 0;
  for (const [invId, usedQty] of usageByInvId.entries()) {
    const item = inventoryItems.find((iv) => iv.id === invId);
    if (!item) continue;
    const nextStock = Math.max(0, Number((Number(item.stock) - usedQty).toFixed(3)));
    const { error } = await supabase
      .from('ss_inventory')
      .update({ stock: nextStock, updated_at: new Date().toISOString() })
      .eq('id', invId);
    if (!error) updated += 1;
  }
  return updated;
}

/**
 * Simple CSV/text row parser supporting commas and quoted cells.
 */
export function parseCsvRows(rawText: string): string[][] {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cells: string[] = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
          cells.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    });
}

export async function loadAllSpiceStarData() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const [t, m, o, b, c, inv, exp, stf, set] = await Promise.all([
    supabase.from('ss_tables').select('*').order('created_at', { ascending: true }),
    supabase.from('ss_menu_items').select('*').order('category', { ascending: true }),
    supabase.from('ss_orders').select('*').order('created_at', { ascending: false }).limit(300),
    supabase.from('ss_bookings').select('*').order('event_date', { ascending: true }),
    supabase.from('ss_customers').select('*').order('last_visit', { ascending: false }),
    supabase.from('ss_inventory').select('*').order('name', { ascending: true }),
    supabase.from('ss_expenses').select('*').order('expense_date', { ascending: false }).limit(200),
    supabase.from('ss_staff').select('*').order('name', { ascending: true }),
    supabase.from('ss_settings').select('*').eq('id', 'global').maybeSingle(),
  ]);

  const missingBase =
    t.error?.message?.includes('ss_tables') ||
    m.error?.message?.includes('ss_menu_items') ||
    o.error?.message?.includes('ss_orders');
  const missingErp =
    inv.error?.message?.includes('ss_inventory') ||
    exp.error?.message?.includes('ss_expenses') ||
    stf.error?.message?.includes('ss_staff') ||
    set.error?.message?.includes('ss_settings');

  return {
    missingTables: Boolean(missingBase),
    missingErpTables: Boolean(missingErp),
    tables: (t.data || []) as SsTable[],
    menu: (m.data || []) as SsMenuItem[],
    orders: (o.data || []) as SsOrder[],
    bookings: (b.data || []) as SsBooking[],
    customers: (c.data || []) as SsCustomer[],
    inventory: (inv.data || []) as SsInventoryItem[],
    expenses: (exp.data || []) as SsExpense[],
    staff: (stf.data || []) as SsStaffMember[],
    settings: set.data
      ? ({
          ...DEFAULT_SETTINGS,
          ...set.data,
          inventory_categories:
            Array.isArray(set.data.inventory_categories) && set.data.inventory_categories.length > 0
              ? set.data.inventory_categories
              : DEFAULT_INVENTORY_CATEGORIES,
          font_sizes: { ...DEFAULT_PRINT_FONT_SIZES, ...(set.data.font_sizes || {}) },
        } as SsSettings)
      : DEFAULT_SETTINGS,
  };
}
