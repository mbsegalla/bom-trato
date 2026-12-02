export interface MarketingSegment {
  slug: string;
  label: string;
  title: string;
  headline: string;
  description: string;
  summary: string;
  workflowTitle: string;
  steps: { title: string; description: string }[];
  questions: { question: string; answer: string }[];
}

export const marketingSegments: readonly MarketingSegment[] = [
  {
    slug: 'eletricistas',
    label: 'Eletricistas',
    title: 'Sistema de gestão para eletricistas',
    headline: 'Organize seus serviços elétricos do orçamento ao recebimento.',
    description:
      'Gerencie clientes, orçamentos de instalações elétricas, ordens de serviço, agenda, materiais e recebimentos com o Bom Trato.',
    summary: 'Instalações, reparos, materiais e visitas técnicas em um fluxo organizado.',
    workflowTitle: 'Da visita técnica à entrega da instalação',
    steps: [
      {
        title: 'Prepare orçamentos com materiais e mão de obra',
        description:
          'Cadastre os serviços que você costuma executar e os produtos utilizados. Monte propostas com itens separados para facilitar a negociação e o registro dos valores.',
      },
      {
        title: 'Transforme a aprovação em uma ordem de serviço',
        description:
          'Reaproveite os dados do orçamento, organize o endereço e agende a visita. Use o checklist da ordem de serviço para acompanhar as etapas do atendimento.',
      },
      {
        title: 'Registre a execução e o saldo a receber',
        description:
          'Documente o serviço com fotos quando o recurso estiver habilitado, acompanhe o uso de materiais no estoque e registre entradas, saldos e pagamentos.',
      },
    ],
    questions: [
      {
        question: 'Posso incluir materiais e mão de obra no mesmo orçamento?',
        answer:
          'Sim. O orçamento permite reunir itens de serviço, produtos do catálogo e itens personalizados, com quantidades e valores.',
      },
      {
        question: 'Consigo acompanhar as visitas técnicas de uma equipe?',
        answer:
          'A agenda reúne os atendimentos agendados. Nos planos com gestão de equipe, é possível atribuir responsáveis respeitando os limites do plano.',
      },
    ],
  },
  {
    slug: 'encanadores',
    label: 'Encanadores',
    title: 'Sistema de gestão para encanadores',
    headline: 'Tenha controle dos reparos hidráulicos, visitas e pagamentos.',
    description:
      'Organize atendimentos hidráulicos, orçamentos, materiais, ordens de serviço e recebíveis em um sistema para encanadores.',
    summary: 'Vazamentos, instalações hidráulicas e reparos com histórico de atendimento.',
    workflowTitle: 'Organize o atendimento hidráulico sem perder informações',
    steps: [
      {
        title: 'Registre a necessidade do cliente',
        description:
          'Mantenha os dados de contato e o histórico de atendimentos. Prepare um orçamento para a troca de peças, a instalação ou o reparo solicitado.',
      },
      {
        title: 'Planeje o retorno e documente o serviço',
        description:
          'Agende a execução após a aprovação da proposta. Registre observações e, quando habilitado, fotos da situação encontrada e do trabalho concluído.',
      },
      {
        title: 'Acompanhe peças e pagamentos pendentes',
        description:
          'Utilize o catálogo de produtos e o controle de estoque para acompanhar os materiais do negócio. Consulte os recebíveis do atendimento e registre os valores pagos.',
      },
    ],
    questions: [
      {
        question: 'Posso enviar um orçamento sem instalar um aplicativo no celular do cliente?',
        answer:
          'Sim. O compartilhamento de orçamento permite que o cliente consulte a proposta pelo navegador e envie sua decisão ou solicite uma alteração.',
      },
      {
        question: 'Consigo guardar o histórico de reparos de um cliente?',
        answer:
          'Sim. O cadastro de clientes e os registros vinculados de orçamentos e ordens de serviço ajudam a consultar os atendimentos anteriores.',
      },
    ],
  },
  {
    slug: 'tecnicos-de-manutencao',
    label: 'Técnicos de manutenção',
    title: 'Sistema de gestão para técnicos de manutenção',
    headline: 'Planeje manutenções, acompanhe a execução e organize os retornos.',
    description:
      'Controle ordens de serviço, agenda, manutenção recorrente, checklist, estoque de peças e recebimentos com o Bom Trato.',
    summary: 'Manutenção preventiva e corretiva, retornos periódicos e histórico de execução.',
    workflowTitle: 'Uma rotina de manutenção com etapas claras',
    steps: [
      {
        title: 'Programe atendimentos preventivos',
        description:
          'Organize visitas periódicas com os recursos de recorrência disponíveis no seu plano. Consulte a agenda para acompanhar os atendimentos previstos.',
      },
      {
        title: 'Acompanhe cada ordem de serviço',
        description:
          'Utilize ordens de serviço e checklists para registrar a execução. Consulte os dados do cliente e documente as etapas relevantes do atendimento.',
      },
      {
        title: 'Controle peças, recebíveis e retornos',
        description:
          'Mantenha o catálogo de peças e serviços organizado. Consulte pagamentos pendentes e use os lembretes disponíveis para acompanhar a relação com o cliente.',
      },
    ],
    questions: [
      {
        question: 'O sistema ajuda a organizar manutenções periódicas?',
        answer:
          'Sim. Os serviços recorrentes permitem planejar atendimentos periódicos conforme os recursos disponíveis no plano.',
      },
      {
        question: 'É possível compartilhar o andamento do atendimento?',
        answer:
          'As ordens de serviço oferecem um link de acompanhamento para compartilhar informações autorizadas com o cliente.',
      },
    ],
  },
  {
    slug: 'limpeza-e-conservacao',
    label: 'Limpeza e conservação',
    title: 'Sistema de gestão para empresas de limpeza',
    headline: 'Organize sua agenda de limpeza e acompanhe cada atendimento.',
    description:
      'Gerencie orçamentos de limpeza, clientes, agenda de visitas, serviços recorrentes e recebimentos para profissionais e pequenas equipes.',
    summary: 'Limpezas avulsas, atendimentos periódicos e organização de pequenas equipes.',
    workflowTitle: 'Planeje a semana e acompanhe os serviços realizados',
    steps: [
      {
        title: 'Padronize os serviços que você oferece',
        description:
          'Monte um catálogo de serviços de limpeza avulsa, conservação e outras atividades do negócio. Reutilize esses itens para preparar novos orçamentos.',
      },
      {
        title: 'Organize a agenda e os atendimentos recorrentes',
        description:
          'Programe visitas e consulte os horários dos serviços. Nos planos com gestão de equipe, acompanhe os responsáveis pelos atendimentos.',
      },
      {
        title: 'Acompanhe a conclusão e os recebimentos',
        description:
          'Registre os serviços realizados, consulte os valores pendentes e, quando habilitado, solicite avaliações após a conclusão dos atendimentos.',
      },
    ],
    questions: [
      {
        question: 'Posso organizar clientes que precisam de limpeza toda semana?',
        answer:
          'Os recursos de recorrência disponíveis no plano ajudam a planejar visitas periódicas e acompanhar os atendimentos na agenda.',
      },
      {
        question: 'Consigo divulgar os serviços de limpeza que ofereço?',
        answer:
          'Sim. A vitrine profissional permite publicar os serviços selecionados do catálogo, receber solicitações de orçamento e divulgar avaliações de atendimentos realizados.',
      },
    ],
  },
];

export function findMarketingSegment(slug: string): MarketingSegment | undefined {
  return marketingSegments.find((segment) => segment.slug === slug);
}

export function marketingSegmentHref(slug: string): string {
  return `/solucoes/${slug}`;
}
