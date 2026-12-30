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

export interface SsTable {
  id: string;
  name: string;
  floor: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'billed';
}

export interface SsMenuItem {
  id: string;
  name: string;
  category: string;
  diet: 'veg' | 'non_veg' | 'egg';
  price: number;
  gst_rate: number;
  available: boolean;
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

export const ORDER_TYPE_LABELS: Record<SsOrder['order_type'], string> = {
  dine_in: 'Dine-in',
  takeaway: 'Takeaway',
  swiggy: 'Swiggy',
  zomato: 'Zomato',
  home_delivery: 'Home Delivery',
};

export const MENU_CATEGORIES = [
  'Starters (Veg)',
  'Starters (Non-Veg)',
  'Main Course (Veg)',
  'Main Course (Non-Veg)',
  'Breads & Roti',
  'Rice & Biryani',
  'Thali & Combos',
  'Beverages & Desserts',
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

export function computeBill(items: SsOrderItem[], discount = 0, gstEnabled = true, gstRate = 5) {
  const subtotal = items.reduce((sum, it) => sum + Number(it.price) * Number(it.qty), 0);
  const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
  const taxable = subtotal - safeDiscount;
  const gst_amount = gstEnabled ? Number(((taxable * gstRate) / 100).toFixed(2)) : 0;
  const total = Number((taxable + gst_amount).toFixed(2));
  return { subtotal, discount: safeDiscount, gst_amount, total };
}

export async function loadAllSpiceStarData() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const [t, m, o, b, c] = await Promise.all([
    supabase.from('ss_tables').select('*').order('created_at', { ascending: true }),
    supabase.from('ss_menu_items').select('*').order('category', { ascending: true }),
    supabase.from('ss_orders').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('ss_bookings').select('*').order('event_date', { ascending: true }),
    supabase.from('ss_customers').select('*').order('last_visit', { ascending: false }),
  ]);
  const missing =
    t.error?.message?.includes('ss_tables') ||
    m.error?.message?.includes('ss_menu_items') ||
    o.error?.message?.includes('ss_orders');
  if (missing) return { missingTables: true, tables: [], menu: [], orders: [], bookings: [], customers: [] };
  if (t.error) throw t.error;
  return {
    missingTables: false,
    tables: (t.data || []) as SsTable[],
    menu: (m.data || []) as SsMenuItem[],
    orders: (o.data || []) as SsOrder[],
    bookings: (b.data || []) as SsBooking[],
    customers: (c.data || []) as SsCustomer[],
  };
}
