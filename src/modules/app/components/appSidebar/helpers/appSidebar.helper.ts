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

export const appNavigation = [
  { label: 'Visão geral', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Oportunidades', href: '/leads', icon: Inbox },
  { label: 'Clientes', href: '/customers', icon: Users },
  { label: 'Catálogo de serviços', href: '/services-catalog', icon: Wrench },
  { label: 'Catálogo de produtos', href: '/products-catalog', icon: Package },
  { label: 'Orçamentos', href: '/quotes', icon: FileText },
  { label: 'Ordens de serviço', href: '/work-orders', icon: ClipboardList },
  { label: 'Agendamentos', href: '/schedule', icon: CalendarDays },
  { label: 'Serviços recorrentes', href: '/recurring-services', icon: CalendarClock },
  { label: 'Recebíveis', href: '/receivables', icon: Banknote },
] as const;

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
