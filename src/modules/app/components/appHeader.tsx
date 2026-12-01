'use client';

import { CalendarDays, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { NotificationCenter } from '@/modules/notifications/components/notificationCenter';
import { formatLongDate } from '@/shared/formatters/date.formatter';

import { useApp } from './appProvider';
import { getAppPageName } from './appSidebar/helpers/appSidebar.helper';

interface AppHeaderProps {
  mobileNavigationOpen: boolean;
  onOpenNavigation(): void;
}

export function AppHeader({ mobileNavigationOpen, onOpenNavigation }: AppHeaderProps) {
  const pathname = usePathname();

  const { activeOrganization } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            id="app-navigation-trigger"
            aria-label="Abrir navegação"
            aria-haspopup="dialog"
            aria-controls="app-navigation"
            aria-expanded={mobileNavigationOpen}
            onClick={onOpenNavigation}
            className="size-11 cursor-pointer lg:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </Button>

          <div className="flex min-w-0 items-center gap-3 text-sm">
            <span title={activeOrganization.name} className="hidden max-w-48 truncate text-muted-foreground sm:inline">
              {activeOrganization.name}
            </span>

            <span className="hidden text-border sm:inline">/</span>

            <span className="truncate font-medium">{getAppPageName(pathname)}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-2 text-sm text-muted-foreground xl:flex">
            <CalendarDays aria-hidden="true" className="size-4" />

            <span className="capitalize">{formatLongDate(new Date())}</span>
          </div>

          <NotificationCenter key={activeOrganization.id} organizationId={activeOrganization.id} />
        </div>
      </div>
    </header>
  );
}
