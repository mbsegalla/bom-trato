import {
  Banknote,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FileText,
  Inbox,
  LayoutDashboard,
  Package,
  Users,
  Wrench,
} from 'lucide-react';

import type { OrganizationRole } from '@/modules/organizations/types/organization.types';

export const appNavigationGroups = [
  {
    label: 'Visão do negócio',
    items: [{ label: 'Visão geral', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Comercial',
    items: [
      { label: 'Oportunidades', href: '/leads', icon: Inbox },
      { label: 'Clientes', href: '/customers', icon: Users },
      { label: 'Orçamentos', href: '/quotes', icon: FileText },
    ],
  },
  {
    label: 'Operação',
    items: [
      { label: 'Ordens de serviço', href: '/work-orders', icon: ClipboardList },
      { label: 'Agendamentos', href: '/schedule', icon: CalendarDays },
      { label: 'Serviços recorrentes', href: '/recurring-services', icon: CalendarClock },
    ],
  },
  {
    label: 'Catálogos e financeiro',
    items: [
      { label: 'Catálogo de serviços', href: '/services-catalog', icon: Wrench },
      { label: 'Catálogo de produtos', href: '/products-catalog', icon: Package },
      { label: 'Recebíveis', href: '/receivables', icon: Banknote },
    ],
  },
] as const;

type NavigationItem = (typeof appNavigationGroups)[number]['items'][number];

export const appNavigation = appNavigationGroups.flatMap<NavigationItem>((group) => group.items);

const additionalPages = [
  { label: 'Visão de estoque', href: '/products-catalog/inventory' },
  { label: 'Faturamento', href: '/settings/billing' },
  { label: 'Faturamento', href: '/billing' },
  { label: 'Configurações', href: '/settings' },
];

export function isNavigationActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getAppPageName(pathname: string): string {
  const page = [...additionalPages, ...appNavigation].find((item) => isNavigationActive(pathname, item.href));

  return page?.label ?? 'Bom Trato';
}

export function getOrganizationRoleLabel(role: OrganizationRole): string {
  return role === 'OWNER' ? 'Administrador' : 'Membro';
}

export function getUserInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
