import { AlertTriangle, CalendarDays, CheckCircle2, Mail, Phone, ReceiptText } from 'lucide-react';

import type { ProductTourId } from '../data/productTour.data';

interface ProductTourScreenProps {
  activeId: ProductTourId;
}

interface ScreenHeaderProps {
  title: string;
  description: string;
}

function ScreenHeader({ title, description }: ScreenHeaderProps) {
  return (
    <div>
      <p className="text-[10px] text-muted-foreground sm:text-xs">Marco Serviços</p>

      <h3 className="mt-1 font-heading text-base font-semibold tracking-tight sm:text-lg">{title}</h3>

      <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground sm:text-xs">{description}</p>
    </div>
  );
}

function OverviewScreen() {
  return (
    <>
      <ScreenHeader title="Visão geral" description="Acompanhe o trabalho e os próximos passos." />

      <div className="mt-5 grid grid-cols-3 border-y border-border">
        <div className="py-3 pr-2">
          <p className="text-[9px] leading-tight text-muted-foreground sm:text-xs">Recebido no mês</p>
          <p className="mt-1 text-sm font-semibold text-primary sm:text-lg">R$ 3.450</p>
        </div>

        <div className="border-l border-border px-2 py-3 sm:px-3">
          <p className="text-[9px] leading-tight text-muted-foreground sm:text-xs">A receber</p>
          <p className="mt-1 text-sm font-semibold text-primary sm:text-lg">R$ 1.200</p>
        </div>

        <div className="border-l border-border py-3 pl-2 sm:pl-3">
          <p className="text-[9px] leading-tight text-muted-foreground sm:text-xs">Em andamento</p>
          <p className="mt-1 text-sm font-semibold sm:text-lg">2</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <CalendarDays aria-hidden="true" className="size-4 text-primary" />
            <p className="text-xs font-semibold">Próximos agendamentos</p>
          </div>

          <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 py-3">
            <div>
              <p className="text-xs font-semibold">09:00</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Amanhã</p>
            </div>

            <div>
              <p className="text-xs font-medium">Instalação elétrica</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Cliente Almeida</p>
            </div>
          </div>

          <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 border-t border-border py-3">
            <div>
              <p className="text-xs font-semibold">14:30</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Amanhã</p>
            </div>

            <div>
              <p className="text-xs font-medium">Manutenção preventiva</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Comercial Silva</p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <AlertTriangle aria-hidden="true" className="size-4 text-warning" />
            <p className="text-xs font-semibold">O que precisa acontecer agora</p>
          </div>

          <div className="py-3">
            <p className="text-xs font-medium">2 orçamentos aguardam resposta</p>
            <p className="mt-1 text-[10px] text-muted-foreground">R$ 1.850,00 em propostas enviadas.</p>
          </div>

          <div className="border-t border-border py-3">
            <p className="text-xs font-medium">1 recebível em atraso</p>
            <p className="mt-1 text-[10px] text-muted-foreground">R$ 650,00 ainda pendente.</p>
          </div>
        </section>
      </div>
    </>
  );
}

function AutomationsScreen() {
  const automations = [
    {
      title: 'Acompanhar orçamentos sem resposta',
      description: 'Follow-up automático depois do envio.',
    },
    {
      title: 'Lembrar serviços agendados',
      description: 'Aviso antes do horário do atendimento.',
    },
    {
      title: 'Solicitar avaliações',
      description: 'Pedido enviado depois da conclusão.',
    },
    {
      title: 'Lembrar pagamentos',
      description: 'Avisos antes e depois do vencimento.',
    },
  ];

  const history = [
    {
      description: 'Lembrete de serviço programado para Maria Almeida',
      time: 'Hoje, 09:10',
    },
    {
      description: 'Follow-up de orçamento enviado para Comercial Silva',
      time: 'Ontem, 14:32',
    },
  ];

  return (
    <>
      <ScreenHeader
        title="Piloto Automático"
        description="Escolha quais acompanhamentos o Bom Trato pode fazer por você."
      />

      <div className="mt-5 rounded-xl border border-border">
        <div className="border-b border-border px-4 py-3">
          <p className="text-xs font-semibold">Automações</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Você continua no controle do que fica ativo.</p>
        </div>

        <div className="divide-y divide-border px-4">
          {automations.map((automation) => (
            <div key={automation.title} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-xs font-medium">{automation.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{automation.description}</p>
              </div>

              <span className="shrink-0 rounded-full bg-success-surface px-2 py-1 text-[10px] font-medium text-success">
                Ativo
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold">Histórico recente</p>

        <div className="mt-2 divide-y divide-border border-y border-border">
          {history.map((event) => (
            <div key={event.description} className="flex items-start gap-3 py-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-surface text-success">
                <CheckCircle2 aria-hidden="true" className="size-3" />
              </span>

              <div className="min-w-0">
                <p className="text-xs font-medium">{event.description}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{event.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function LeadsScreen() {
  const items = [
    {
      name: 'Ana Martins',
      source: 'Vitrine profissional',
      interest: 'Instalação elétrica',
      status: 'Novo',
    },
    {
      name: 'Paulo Ribeiro',
      source: 'Indicação',
      interest: 'Manutenção preventiva',
      status: 'Em contato',
    },
    {
      name: 'Comercial Horizonte',
      source: 'WhatsApp',
      interest: 'Revisão elétrica',
      status: 'Qualificado',
    },
  ];

  return (
    <>
      <ScreenHeader
        title="Oportunidades"
        description="Organize os contatos que ainda podem se transformar em novos trabalhos."
      />

      <div className="mt-5 grid grid-cols-3 border-y border-border">
        <div className="py-3 pr-2">
          <p className="text-[10px] text-muted-foreground">Novas</p>
          <p className="mt-1 text-lg font-semibold">3</p>
        </div>

        <div className="border-l border-border px-3 py-3">
          <p className="text-[10px] text-muted-foreground">Em contato</p>
          <p className="mt-1 text-lg font-semibold">2</p>
        </div>

        <div className="border-l border-border py-3 pl-3">
          <p className="text-[10px] text-muted-foreground">Qualificadas</p>
          <p className="mt-1 text-lg font-semibold text-primary">1</p>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-border">
        <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-2 bg-muted/30 px-3 py-2.5 text-[10px] font-medium text-muted-foreground sm:grid">
          <span>Contato</span>
          <span>Origem</span>
          <span>Interesse</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-border">
          {items.map((item) => (
            <div
              key={item.name}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 px-3 py-3 text-xs sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto]"
            >
              <span className="min-w-0 font-medium wrap-anywhere">{item.name}</span>
              <span className="col-span-2 min-w-0 text-[10px] wrap-anywhere text-muted-foreground sm:col-span-1 sm:text-xs">
                {item.source}
              </span>
              <span className="col-span-2 min-w-0 text-[10px] wrap-anywhere text-muted-foreground sm:col-span-1 sm:text-xs">
                {item.interest}
              </span>
              <span className="col-start-2 row-start-1 text-right text-[10px] whitespace-nowrap text-primary sm:col-auto sm:row-auto sm:text-xs">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function CustomersScreen() {
  const customers = [
    {
      name: 'Maria Almeida',
      email: 'maria@exemplo.com',
      phone: '(34) 99999-1234',
    },
    {
      name: 'Comercial Silva',
      email: 'contato@comercialsilva.com',
      phone: '(34) 98888-4321',
    },
    {
      name: 'Carlos Mendes',
      email: 'carlos@exemplo.com',
      phone: '(34) 97777-8765',
    },
  ];

  return (
    <>
      <ScreenHeader title="Clientes" description="Contatos e informações organizados para cada atendimento." />

      <div className="mt-5 overflow-hidden rounded-xl border border-border">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-3 bg-muted/30 px-3 py-2.5 text-[10px] font-medium text-muted-foreground sm:grid">
          <span>Cliente</span>
          <span>Contato</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-border">
          {customers.map((customer) => (
            <div
              key={customer.name}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]"
            >
              <div>
                <p className="text-xs font-medium wrap-anywhere">{customer.name}</p>
              </div>

              <div className="col-span-2 min-w-0 space-y-1 sm:col-span-1">
                <p className="flex min-w-0 items-start gap-1.5 text-[10px] wrap-anywhere text-muted-foreground">
                  <Mail aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                  {customer.email}
                </p>

                <p className="flex min-w-0 items-start gap-1.5 text-[10px] wrap-anywhere text-muted-foreground">
                  <Phone aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                  {customer.phone}
                </p>
              </div>

              <span className="col-start-2 row-start-1 self-start justify-self-end rounded-full bg-success-surface px-2 py-1 text-[10px] font-medium text-success sm:col-auto sm:row-auto">
                Ativo
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ServicesScreen() {
  const services = [
    {
      name: 'Instalação elétrica',
      description: 'Instalação e adequação de pontos elétricos.',
      price: 'R$ 350,00',
    },
    {
      name: 'Manutenção preventiva',
      description: 'Revisão preventiva da instalação.',
      price: 'R$ 280,00',
    },
    {
      name: 'Troca de quadro',
      description: 'Substituição e organização do quadro elétrico.',
      price: 'R$ 780,00',
    },
  ];

  return (
    <>
      <ScreenHeader
        title="Catálogo de serviços"
        description="Cadastre seus serviços para reutilizá-los no restante da operação."
      />

      <div className="mt-5 divide-y divide-border border-y border-border">
        {services.map((service) => (
          <div key={service.name} className="flex min-w-0 items-start justify-between gap-3 py-4">
            <div>
              <p className="text-xs font-medium">{service.name}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{service.description}</p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xs font-semibold">{service.price}</p>
              <p className="mt-1 text-[10px] text-success">Ativo</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function QuotesScreen() {
  const quotes = [
    {
      title: 'Instalação elétrica',
      customer: 'Maria Almeida',
      status: 'Aprovado',
      value: 'R$ 1.200,00',
      className: 'bg-success-surface text-success',
    },
    {
      title: 'Manutenção preventiva',
      customer: 'Comercial Silva',
      status: 'Alteração solicitada',
      value: 'R$ 780,00',
      className: 'bg-warning-surface text-warning',
    },
    {
      title: 'Troca de quadro',
      customer: 'Carlos Mendes',
      status: 'Enviado',
      value: 'R$ 950,00',
      className: 'bg-info-surface text-info',
    },
  ];

  return (
    <>
      <ScreenHeader title="Orçamentos" description="Crie propostas e acompanhe a decisão do cliente." />

      <div className="mt-5 overflow-hidden rounded-xl border border-border">
        <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 bg-muted/30 px-3 py-2.5 text-[10px] font-medium text-muted-foreground sm:grid">
          <span>Orçamento</span>
          <span>Cliente</span>
          <span>Status</span>
          <span>Valor</span>
        </div>

        <div className="divide-y divide-border">
          {quotes.map((quote) => (
            <div
              key={quote.title}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 px-3 py-3 text-xs sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="min-w-0 font-medium wrap-anywhere">{quote.title}</span>
              <span className="col-start-1 row-start-2 min-w-0 text-[10px] wrap-anywhere text-muted-foreground sm:col-auto sm:row-auto sm:text-xs">
                {quote.customer}
              </span>

              <span
                className={`col-start-2 row-start-2 min-w-0 justify-self-end rounded-lg px-2 py-1 text-center text-[10px] font-medium wrap-anywhere sm:col-auto sm:row-auto sm:justify-self-start ${quote.className}`}
              >
                {quote.status}
              </span>

              <span className="col-start-2 row-start-1 text-right font-medium whitespace-nowrap sm:col-auto sm:row-auto">
                {quote.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-success-surface px-4 py-3 text-success">
        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />

        <div>
          <p className="text-xs font-semibold">Orçamento aprovado</p>
          <p className="mt-0.5 text-[10px]">A ordem de serviço pode continuar com o mesmo contexto.</p>
        </div>
      </div>
    </>
  );
}

function WorkOrdersScreen() {
  const orders = [
    {
      title: 'Instalação elétrica',
      customer: 'Maria Almeida',
      responsible: 'Marco',
      status: 'Agendada',
      value: 'R$ 1.200,00',
    },
    {
      title: 'Manutenção preventiva',
      customer: 'Comercial Silva',
      responsible: 'Rafael',
      status: 'Em andamento',
      value: 'R$ 780,00',
    },
    {
      title: 'Troca de quadro',
      customer: 'Carlos Mendes',
      responsible: 'Marco',
      status: 'Concluída',
      value: 'R$ 950,00',
    },
  ];

  return (
    <>
      <ScreenHeader
        title="Ordens de serviço"
        description="Planeje, acompanhe e conclua o trabalho com o contexto do atendimento."
      />

      <div className="mt-5 overflow-hidden rounded-xl border border-border">
        <div className="hidden grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] gap-2 bg-muted/30 px-3 py-2.5 text-[10px] font-medium text-muted-foreground sm:grid">
          <span>Serviço</span>
          <span>Cliente</span>
          <span>Responsável</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-border">
          {orders.map((order) => (
            <div
              key={order.title}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 px-3 py-3 text-xs sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:items-center"
            >
              <div>
                <p className="font-medium wrap-anywhere">{order.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{order.value}</p>
              </div>

              <span className="col-span-2 min-w-0 text-[10px] wrap-anywhere text-muted-foreground sm:col-span-1 sm:text-xs">
                {order.customer}
              </span>
              <span className="col-span-2 min-w-0 text-[10px] wrap-anywhere text-muted-foreground sm:col-span-1 sm:text-xs">
                {order.responsible}
              </span>

              <span className="col-start-2 row-start-1 text-right text-[10px] whitespace-nowrap text-primary sm:col-auto sm:row-auto sm:text-xs">
                {order.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ScheduleScreen() {
  const schedule = [
    {
      time: '09:00',
      title: 'Instalação elétrica',
      customer: 'Maria Almeida',
      responsible: 'Marco',
    },
    {
      time: '11:30',
      title: 'Revisão elétrica',
      customer: 'Ana Martins',
      responsible: 'Rafael',
    },
    {
      time: '14:30',
      title: 'Manutenção preventiva',
      customer: 'Comercial Silva',
      responsible: 'Marco',
    },
  ];

  return (
    <>
      <ScreenHeader title="Agendamentos" description="Visualize os serviços programados e a rotina da equipe." />

      <div className="mt-5 flex items-center justify-between border-y border-border py-3">
        <div>
          <p className="text-xs font-semibold">Novembro de 2026</p>
          <p className="mt-1 text-[10px] text-muted-foreground">3 serviços programados para hoje</p>
        </div>

        <span className="rounded-lg border border-border px-2.5 py-1.5 text-[10px]">Hoje</span>
      </div>

      <div className="mt-4 divide-y divide-border rounded-xl border border-border px-4">
        {schedule.map((item) => (
          <div
            key={`${item.time}-${item.title}`}
            className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 py-3"
          >
            <p className="text-xs font-semibold">{item.time}</p>

            <div>
              <p className="text-xs font-medium">{item.title}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">{item.customer}</p>
            </div>

            <span className="text-[10px] text-muted-foreground">{item.responsible}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function ReceivablesScreen() {
  const receivables = [
    {
      title: 'Instalação elétrica',
      customer: 'Maria Almeida',
      status: 'Em aberto',
      amount: 'R$ 1.200,00',
      received: 'R$ 0,00',
      balance: 'R$ 1.200,00',
    },
    {
      title: 'Manutenção preventiva',
      customer: 'Comercial Silva',
      status: 'Parcial',
      amount: 'R$ 780,00',
      received: 'R$ 400,00',
      balance: 'R$ 380,00',
    },
    {
      title: 'Troca de quadro',
      customer: 'Carlos Mendes',
      status: 'Pago',
      amount: 'R$ 950,00',
      received: 'R$ 950,00',
      balance: 'R$ 0,00',
    },
  ];

  return (
    <>
      <ScreenHeader title="Recebíveis" description="Acompanhe o que entrou e o que ainda falta receber." />

      <div className="mt-5 grid grid-cols-3 border-y border-border">
        <div className="py-3 pr-2">
          <p className="text-[10px] text-muted-foreground">Total a receber</p>
          <p className="mt-1 text-sm font-semibold text-primary">R$ 1.580</p>
        </div>

        <div className="border-l border-border px-3 py-3">
          <p className="text-[10px] text-muted-foreground">Recebido</p>
          <p className="mt-1 text-sm font-semibold">R$ 1.350</p>
        </div>

        <div className="border-l border-border py-3 pl-3">
          <p className="text-[10px] text-muted-foreground">Pendentes</p>
          <p className="mt-1 text-sm font-semibold">2</p>
        </div>
      </div>

      <div className="mt-5 divide-y divide-border">
        {receivables.map((receivable) => (
          <div key={receivable.title} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3">
            <div>
              <p className="text-xs font-medium">{receivable.title}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {receivable.customer} · {receivable.status}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-semibold text-primary">{receivable.balance}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {receivable.received} de {receivable.amount}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground">
        <ReceiptText aria-hidden="true" className="size-3.5 shrink-0 text-primary" />O serviço concluído continua até o
        pagamento ser registrado.
      </div>
    </>
  );
}

export function ProductTourScreen({ activeId }: ProductTourScreenProps) {
  switch (activeId) {
    case 'automations':
      return <AutomationsScreen />;
    case 'leads':
      return <LeadsScreen />;
    case 'customers':
      return <CustomersScreen />;
    case 'services':
      return <ServicesScreen />;
    case 'quotes':
      return <QuotesScreen />;
    case 'work-orders':
      return <WorkOrdersScreen />;
    case 'schedule':
      return <ScheduleScreen />;
    case 'receivables':
      return <ReceivablesScreen />;
    case 'overview':
    default:
      return <OverviewScreen />;
  }
}
