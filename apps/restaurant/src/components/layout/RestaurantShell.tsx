'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Grid2X2,
  BookOpen,
  ChefHat,
  QrCode,
  CalendarClock,
  Layers,
  FileText,
  Users,
  BarChart3,
  UserCog,
  Settings,
  LogOut,
  Menu,
  X,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { LanguageSelector } from '@/components/shared/LanguageSelector';
import { RESTAURANT_BRAND } from '@/lib/brand';

const RESTAURANT_NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/restaurant/pos', label: 'POS & Orders', icon: UtensilsCrossed },
  { href: '/restaurant/tables', label: 'Tables & Floors', icon: Grid2X2 },
  { href: '/restaurant/menu', label: 'Food Menu', icon: BookOpen },
  { href: '/restaurant/kds', label: 'Kitchen (KDS)', icon: ChefHat },
  { href: '/restaurant/qr-ordering', label: 'QR Ordering', icon: QrCode },
  { href: '/restaurant/reservations', label: 'Party & Event Bookings', icon: CalendarClock },
  { href: '/restaurant/recipes', label: 'Recipes & Stock', icon: Layers },
  { href: '/invoices', label: 'Billing & Invoices', icon: FileText },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/restaurant/reports', label: 'Sales Reports', icon: BarChart3 },
  { href: '/staff', label: 'Staff & Roles', icon: UserCog },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function RestaurantShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeBusiness, loading, refreshSession } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isBareRoute =
    pathname === '/login' ||
    pathname.startsWith('/qr/') ||
    pathname.endsWith('/print');

  if (isBareRoute) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      await refreshSession();
      router.replace('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FB]">
        <div className="w-8 h-8 border-2 border-[#173653] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') {
      window.location.replace(`/login?redirect=${encodeURIComponent(pathname || '/')}`);
    }
    return null;
  }

  const brandName = process.env.NEXT_PUBLIC_APP_NAME || RESTAURANT_BRAND.name;

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden border border-[#EA580C]/60">
            <img
              src={RESTAURANT_BRAND.logoUrl}
              alt={RESTAURANT_BRAND.name}
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-white truncate">
              {activeBusiness?.name || brandName}
            </p>
            <p className="text-[10px] text-orange-300 truncate font-medium">
              {RESTAURANT_BRAND.tagline}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {RESTAURANT_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#EA580C] text-white shadow-sm'
                  : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-orange-200 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
        <p className="px-3 text-[10px] text-emerald-100/60">
          Powered by <span className="font-semibold text-emerald-50">Aadvik Solutions</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFF8F0] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-[#0F3A22] border-r border-[#0A2918] sticky top-0 h-screen shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
          <aside className="w-72 bg-[#0F3A22] h-full flex flex-col">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-emerald-100 hover:text-white"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{navContent}</div>
          </aside>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-orange-200/70 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#2B1810] truncate leading-tight">
                {activeBusiness?.name || brandName}
              </h1>
              <p className="text-[10px] text-slate-500 truncate hidden sm:block">
                {RESTAURANT_BRAND.message} · {RESTAURANT_BRAND.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/restaurant/pos"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Order</span>
            </Link>
            <LanguageSelector />
            <div className="hidden sm:flex flex-col text-right leading-tight pl-2 border-l border-slate-200">
              <span className="text-xs font-semibold text-slate-900">{user.name}</span>
              <span className="text-[10px] text-slate-500">{activeBusiness?.role || 'STAFF'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
