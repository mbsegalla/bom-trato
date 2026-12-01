'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';

import { BrandLogo } from '@/components/brandLogo';
import { buttonVariants } from '@/components/ui/button';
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

const sidebarClassName = 'flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground';

export function AppSidebar({ mobileOpen, onMobileClose }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, activeOrganization } = useApp();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!mobileOpen) {
      if (dialog.open) {
        dialog.close();

        const opener = document.getElementById('app-navigation-trigger');

        if (opener instanceof HTMLButtonElement && opener.getClientRects().length > 0) {
          opener.focus({ preventScroll: true });
        }
      }

      return;
    }

    if (!dialog.open) dialog.showModal();

    closeButtonRef.current?.focus({ preventScroll: true });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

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

  function renderNavigation(mobile: boolean) {
    return (
      <>
        <div className="flex min-h-16 shrink-0 items-center justify-between px-5">
          {mobile && (
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Fechar navegação"
              onClick={onMobileClose}
              className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'order-last size-11 cursor-pointer')}
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}

          <Link
            href="/dashboard"
            aria-label="Bom Trato — visão geral"
            onClick={onMobileClose}
            className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandLogo alt="" priority={!mobile} className="w-40" />
          </Link>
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
      </>
    );
  }

  return (
    <>
      <aside
        aria-label="Menu de navegação"
        className={cn('fixed inset-y-0 left-0 z-50 hidden w-72 lg:flex', sidebarClassName)}
      >
        {renderNavigation(false)}
      </aside>

      <dialog
        id="app-navigation"
        ref={dialogRef}
        aria-label="Menu de navegação"
        onCancel={(event) => {
          event.preventDefault();
          onMobileClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) onMobileClose();
        }}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-full overflow-hidden border-0 bg-sidebar p-0 text-sidebar-foreground backdrop:bg-foreground/20 backdrop:backdrop-blur-sm"
      >
        {mobileOpen && (
          <div className={cn('flex h-full min-h-0 w-full', sidebarClassName)}>{renderNavigation(true)}</div>
        )}
      </dialog>
    </>
  );
}
