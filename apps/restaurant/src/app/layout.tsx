import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { I18nProvider } from '@/i18n/context';
import { ActionModalProvider } from '@/context/ActionModalContext';
import { RestaurantShell } from '@/components/layout/RestaurantShell';
import { RESTAURANT_BRAND } from '@/lib/brand';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || `${RESTAURANT_BRAND.name} — ${RESTAURANT_BRAND.tagline}`,
  description: RESTAURANT_BRAND.positioning,
  icons: {
    icon: RESTAURANT_BRAND.logoUrl,
    apple: RESTAURANT_BRAND.logoUrl,
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#FFF8F0] text-slate-900 antialiased font-sans">
        <I18nProvider>
          <ToastProvider>
            <AuthProvider>
              <ActionModalProvider>
                <RestaurantShell>{children}</RestaurantShell>
              </ActionModalProvider>
            </AuthProvider>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
