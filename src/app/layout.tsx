import type { Metadata } from 'next';
import { Toaster } from 'sonner';

import { AuthProvider } from '@/components/providers/auth-provider';
import { BRAND } from '@/lib/constants';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    'Pre-order farm-fresh harvests directly from verified farmer groups in Bangladesh.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
