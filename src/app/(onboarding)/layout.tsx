import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandLogo } from '@/components/brandLogo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  referrer: 'no-referrer',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

interface OnboardingLayoutProps {
  children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-20 max-w-5xl items-center justify-between px-6 lg:px-10">
          <Link
            href="/"
            aria-label="Bom Trato — página inicial"
            className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandLogo alt="" priority className="w-40" />
          </Link>

          <p className="hidden text-sm text-muted-foreground sm:block">Configuração da sua conta</p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-10 sm:py-14 lg:px-10">{children}</main>
    </div>
  );
}
