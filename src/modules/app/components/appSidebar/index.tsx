'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { BrandLogo } from '@/components/brandLogo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { logout } from '@/modules/auth/services/session.service';

import { useApp } from '../appProvider';
import { OrganizationIdentity } from './components/organizationIdentity';
import { SidebarFooter } from './components/sidebarFooter';
import { SidebarNavigation } from './components/sidebarNavigation';

interface AppSidebarProps {
  mobileOpen: boolean;
  onMobileClose(): void;
}

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, activeOrganization } = useApp();

  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Wait until the drawer is visible and the opener's click has completed.
    // Mobile Chromium can otherwise discard focus while applying inert.
    let focusFrame = requestAnimationFrame(() => {
      focusFrame = requestAnimationFrame(() => {
        const closeButton = sidebarRef.current?.querySelector<HTMLButtonElement>('[aria-label="Fechar navegação"]');

        if (closeButton && !sidebarRef.current?.contains(document.activeElement)) {
          closeButton.focus({ preventScroll: true });
        }
      });
    });

    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;

      if (!window.matchMedia('(min-width: 1024px)').matches) {
        requestAnimationFrame(() => {
          document
            .querySelector<HTMLButtonElement>('[aria-controls="app-navigation"][aria-expanded="false"]')
            ?.focus({ preventScroll: true });
        });
      }
    };
  }, [mobileOpen]);

  function handleNavigationKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (!mobileOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      onMobileClose();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      sidebarRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [],
    ).filter((element) => element.getClientRects().length > 0);

    const first = focusable[0];
    const last = focusable.at(-1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout(): Promise<void> {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError(null);

    try {
      await logout();

      router.replace('/login');
    } catch (cause: unknown) {
      setLogoutError(cause instanceof Error ? cause.message : 'Não foi possível sair agora.');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Fechar navegação"
          aria-hidden="true"
          tabIndex={-1}
          onClick={onMobileClose}
          className="fixed inset-0 z-40 cursor-pointer bg-foreground/20 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        id="app-navigation"
        ref={sidebarRef}
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen || undefined}
        aria-label="Menu de navegação"
        onKeyDown={handleNavigationKeyDown}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground motion-safe:transition-transform lg:visible lg:translate-x-0',
          mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="flex min-h-16 shrink-0 items-center justify-between px-5">
          <Link
            href="/dashboard"
            aria-label="Bom Trato — visão geral"
            onClick={onMobileClose}
            className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandLogo alt="" priority className="w-40" />
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Fechar navegação"
            onClick={onMobileClose}
            className="size-11 cursor-pointer lg:hidden"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </div>

        <OrganizationIdentity organization={activeOrganization} />

        <SidebarNavigation pathname={pathname} onNavigate={onMobileClose} />

        <SidebarFooter
          pathname={pathname}
          user={user}
          activeOrganization={activeOrganization}
          loggingOut={loggingOut}
          logoutError={logoutError}
          onNavigate={onMobileClose}
          onLogout={() => void handleLogout()}
        />
      </aside>
    </>
  );
}
