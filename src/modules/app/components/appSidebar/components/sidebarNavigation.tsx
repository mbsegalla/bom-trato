import Link from 'next/link';

import { cn } from '@/lib/utils';

import { appNavigationGroups, isNavigationActive } from '../helpers/appSidebar.helper';

interface SidebarNavigationProps {
  pathname: string;
  onNavigate(): void;
}

export function SidebarNavigation({ pathname, onNavigate }: SidebarNavigationProps) {
  return (
    <nav aria-label="Navegação principal" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-2">
      {appNavigationGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-3 text-xs font-medium text-muted-foreground">{group.label}</p>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = isNavigationActive(pathname, item.href);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={onNavigate}
                    className={cn(
                      'flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      active
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent/60',
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
