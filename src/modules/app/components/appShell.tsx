'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { AppHeader } from './appHeader';
import { AppSidebar } from './appSidebar';

interface AppShellProps {
  children: ReactNode;
  banner?: ReactNode;
}

export function AppShell({ children, banner }: AppShellProps) {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);

  const closeNavigation = useCallback(() => setMobileNavigationOpen(false), []);

  useEffect(() => {
    if (!mobileNavigationOpen) return;

    const desktop = window.matchMedia('(min-width: 1024px)');

    function closeOnDesktop(): void {
      if (desktop.matches) closeNavigation();
    }

    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();

    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [closeNavigation, mobileNavigationOpen]);


  return (
    <div className="min-h-dvh bg-background text-foreground">
      <AppSidebar mobileOpen={mobileNavigationOpen} onMobileClose={closeNavigation} />

      <div inert={mobileNavigationOpen} className="min-h-dvh min-w-0 lg:pl-72">
        <a
          href="#app-main-content"
          className="sr-only z-60 rounded-lg bg-primary p-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Ir para o conteúdo
        </a>

        <AppHeader
          mobileNavigationOpen={mobileNavigationOpen}
          onOpenNavigation={() => setMobileNavigationOpen(true)}
        />

        <main id="app-main-content" tabIndex={-1} className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {banner && <div className="mb-6">{banner}</div>}

          {children}
        </main>
      </div>
    </div>
  );
}
