import {
  Banknote,
  BellRing,
  CalendarDays,
  ClipboardList,
  FileText,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Users,
  Wrench,
} from 'lucide-react';

export type ProductTourId =
  | 'overview'
  | 'automations'
  | 'leads'
  | 'customers'
  | 'services'
  | 'quotes'
  | 'work-orders'
  | 'schedule'
  | 'receivables';

export interface ProductTourItem {
  id: ProductTourId;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const productTourItems: ProductTourItem[] = [
  {
    id: 'overview',
    label: 'Visão geral',
    eyebrow: 'Comece pelo que importa',
    title: 'Saiba o que está acontecendo no seu negócio.',
    description:
      'Priorize o dia com recebimentos, serviços em andamento e próximos agendamentos reunidos em uma visão do negócio.',
    icon: LayoutDashboard,
  },
  {
    id: 'automations',
    label: 'Automações',
    eyebrow: 'Piloto Automático',
    title: 'Seu negócio continua andando enquanto você trabalha.',
    description:
      'Poupe tempo nos acompanhamentos de orçamentos, serviços, avaliações e cobranças. Você escolhe o que automatizar e consulta o histórico.',
    icon: BellRing,
  },
  {
    id: 'leads',
    label: 'Oportunidades',
    eyebrow: 'Novos trabalhos',
    title: 'Acompanhe oportunidades antes de virarem clientes.',
    description:
      'Organize os contatos interessados, saiba de onde vieram e identifique quem ainda precisa de retorno para não perder oportunidades.',
    icon: Inbox,
  },
  {
    id: 'customers',
    label: 'Clientes',
    eyebrow: 'Relacionamento organizado',
    title: 'Mantenha cada cliente e seu histórico no mesmo lugar.',
    description:
      'Encontre contatos e informações dos atendimentos em um só lugar, sem depender de anotações soltas ou conversas antigas.',
    icon: Users,
  },
  {
    id: 'services',
    label: 'Catálogo de serviços',
    eyebrow: 'Seu catálogo',
    title: 'Cadastre o que você vende uma vez.',
    description:
      'Reutilize serviços, valores e duração estimada em propostas e atendimentos. Menos retrabalho a cada novo orçamento.',
    icon: Wrench,
  },
  {
    id: 'quotes',
    label: 'Orçamentos',
    eyebrow: 'Da proposta à decisão',
    title: 'Transforme a necessidade do cliente em uma proposta clara.',
    description:
      'Crie e compartilhe propostas, acompanhe a decisão do cliente e avance para a execução quando o orçamento for aprovado.',
    icon: FileText,
  },
  {
    id: 'work-orders',
    label: 'Ordens de serviço',
    eyebrow: 'Execução do trabalho',
    title: 'O orçamento aprovado vira trabalho organizado.',
    description:
      'Mantenha cliente, serviços, responsável, endereço e andamento juntos, com registros fotográficos quando disponíveis.',
    icon: ClipboardList,
  },
  {
    id: 'schedule',
    label: 'Agendamentos',
    eyebrow: 'Rotina visível',
    title: 'Veja quando cada serviço precisa acontecer.',
    description:
      'Planeje a rotina individual ou da equipe, organize atendimentos recorrentes e use lembretes de agendamento.',
    icon: CalendarDays,
  },
  {
    id: 'receivables',
    label: 'Recebíveis',
    eyebrow: 'Até o dinheiro entrar',
    title: 'O fluxo continua depois que o serviço termina.',
    description:
      'Saiba quanto já recebeu, quanto falta receber e quais valores estão próximos do vencimento, sem separar o financeiro da execução.',
    icon: Banknote,
  },
];
