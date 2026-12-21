export const marketingCategories = [
  {
    id: 'servicos-tecnicos',
    label: 'Serviços técnicos e manutenção',
    examples: 'Eletricistas, encanadores, instaladores e técnicos de informática.',
    description: 'Organize propostas, visitas, materiais, checklists e pagamentos de cada serviço.',
  },
  {
    id: 'servicos-residenciais',
    label: 'Serviços residenciais e conservação',
    examples: 'Profissionais de limpeza, jardineiros, pintores e montadores.',
    description: 'Planeje atendimentos avulsos ou recorrentes e acompanhe o trabalho realizado.',
  },
  {
    id: 'fotografia-e-criatividade',
    label: 'Fotografia e serviços criativos',
    examples: 'Fotógrafos, videomakers, designers e outros criativos.',
    description: 'Envie propostas, organize projetos e ensaios, acompanhe prazos e recebimentos.',
  },
  {
    id: 'esporte-e-bem-estar',
    label: 'Esporte e bem-estar',
    examples: 'Personal trainers, instrutores e profissionais de educação física.',
    description: 'Organize horários, serviços recorrentes, propostas de acompanhamento e valores a receber.',
  },
  {
    id: 'beleza-e-cuidados',
    label: 'Beleza e cuidados pessoais',
    examples: 'Cabeleireiros, barbeiros, manicures e profissionais de estética.',
    description: 'Mantenha clientes, catálogo de serviços, agenda e pagamentos organizados.',
  },
  {
    id: 'consultoria-e-educacao',
    label: 'Consultoria e educação',
    examples: 'Consultores, mentores, professores particulares e freelancers.',
    description: 'Acompanhe propostas, projetos, aulas e encontros recorrentes, sem perder os recebimentos.',
  },
  {
    id: 'saude-administrativa',
    label: 'Saúde e gestão administrativa',
    examples: 'Nutricionistas e outros profissionais de saúde.',
    description:
      'Organize horários, contatos administrativos e recebimentos. Não substitui prontuário nem sistema clínico.',
  },
  {
    id: 'outros-servicos',
    label: 'Outros prestadores de serviços',
    examples: 'Profissionais autônomos, liberais e pequenas empresas de diversas áreas.',
    description:
      'Use os recursos que fazem sentido para a rotina do seu negócio, mesmo que sua profissão não esteja listada.',
  },
] as const;

export type MarketingCategoryId = (typeof marketingCategories)[number]['id'];

export interface MarketingSegment {
  slug: string;
  categoryId: MarketingCategoryId;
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
    categoryId: 'servicos-tecnicos',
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
    categoryId: 'servicos-tecnicos',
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
    categoryId: 'servicos-tecnicos',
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
    categoryId: 'servicos-residenciais',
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
  {
    slug: 'fotografos',
    categoryId: 'fotografia-e-criatividade',
    label: 'Fotógrafos',
    title: 'Sistema de gestão para fotógrafos',
    headline: 'Organize ensaios, eventos e entregas sem perder o controle dos pagamentos.',
    description:
      'Gerencie clientes, propostas de ensaios e eventos, agenda de trabalhos, etapas de entrega e recebimentos com o Bom Trato.',
    summary: 'Ensaios, eventos, propostas, agenda e acompanhamento de entradas e saldos.',
    workflowTitle: 'Do primeiro contato à entrega das fotografias',
    steps: [
      {
        title: 'Monte propostas de ensaios e eventos',
        description:
          'Cadastre ensaios, coberturas e itens opcionais no catálogo. Crie orçamentos com as condições combinadas e compartilhe a proposta para aprovação pelo cliente.',
      },
      {
        title: 'Planeje o trabalho e as entregas',
        description:
          'Organize os atendimentos na agenda e use as ordens de serviço para acompanhar as etapas combinadas, como sessão, seleção e entrega.',
      },
      {
        title: 'Acompanhe entradas e saldos',
        description:
          'Consulte os recebíveis relacionados ao trabalho, registre pagamentos e utilize os lembretes disponíveis para acompanhar os vencimentos.',
      },
    ],
    questions: [
      {
        question: 'Posso organizar propostas com diferentes opções de ensaio?',
        answer:
          'Sim. Você pode cadastrar serviços e itens personalizados e montar uma proposta com quantidades, valores e condições de pagamento.',
      },
      {
        question: 'O Bom Trato substitui uma galeria de seleção e entrega de fotos?',
        answer:
          'Não. O Bom Trato ajuda na gestão comercial e operacional do trabalho. Use uma ferramenta especializada para seleção, edição, armazenamento e entrega de galerias de fotos.',
      },
    ],
  },
  {
    slug: 'personal-trainers',
    categoryId: 'esporte-e-bem-estar',
    label: 'Personal trainers',
    title: 'Sistema de gestão para personal trainers',
    headline: 'Organize a agenda de aulas e os recebimentos para dedicar mais tempo aos alunos.',
    description:
      'Gerencie contatos, propostas de acompanhamento, serviços recorrentes, horários e recebimentos de personal trainers e profissionais de educação física.',
    summary: 'Aulas individuais, acompanhamentos recorrentes e organização dos pagamentos.',
    workflowTitle: 'Uma rotina de atendimento mais organizada',
    steps: [
      {
        title: 'Cadastre seus serviços de acompanhamento',
        description:
          'Organize aulas individuais, consultorias e outros serviços no catálogo, com valores e duração estimada. Prepare propostas conforme as condições combinadas.',
      },
      {
        title: 'Planeje aulas e atendimentos periódicos',
        description:
          'Registre os horários de cada atendimento na agenda. Utilize os recursos de recorrência disponíveis no plano para organizar a rotina de aulas.',
      },
      {
        title: 'Acompanhe os valores combinados',
        description:
          'Consulte os recebíveis gerados pelos serviços, registre pagamentos e use lembretes de vencimento quando disponíveis.',
      },
    ],
    questions: [
      {
        question: 'Consigo organizar aulas semanais ou acompanhamentos mensais?',
        answer:
          'Sim. Os recursos de agenda e recorrência ajudam a planejar atendimentos periódicos de acordo com o plano. Os recebíveis ajudam a acompanhar os valores a receber.',
      },
      {
        question: 'Posso montar treinos ou registrar avaliações físicas?',
        answer:
          'O Bom Trato é uma ferramenta de gestão administrativa e não possui módulo de prescrição de treinos ou avaliação física. Utilize ferramentas especializadas e evite inserir dados sensíveis na plataforma.',
      },
    ],
  },
  {
    slug: 'beleza-e-cuidados-pessoais',
    categoryId: 'beleza-e-cuidados',
    label: 'Profissionais de beleza',
    title: 'Sistema de gestão para profissionais de beleza',
    headline: 'Organize seus horários, serviços e recebimentos em uma rotina mais simples.',
    description:
      'Gerencie contatos, catálogo de serviços, agenda de atendimentos e recebíveis para cabeleireiros, barbeiros, manicures e outros profissionais de beleza.',
    summary: 'Agenda de atendimentos, serviços do salão e controle de valores recebidos.',
    workflowTitle: 'Organize a rotina de atendimentos do seu negócio',
    steps: [
      {
        title: 'Monte um catálogo de serviços',
        description:
          'Cadastre cortes, penteados e outros serviços oferecidos, com preço e duração estimada, para reutilizá-los nas propostas e nos atendimentos.',
      },
      {
        title: 'Planeje os horários de atendimento',
        description:
          'Consulte sua agenda e organize os serviços previstos. Quando o plano permite, atribua responsáveis da equipe aos atendimentos.',
      },
      {
        title: 'Acompanhe seus recebimentos',
        description:
          'Registre os valores recebidos pelos serviços, consulte pendências e use os lembretes disponíveis para facilitar o acompanhamento.',
      },
    ],
    questions: [
      {
        question: 'O sistema ajuda a organizar os horários de uma pequena equipe?',
        answer:
          'Sim. A agenda reúne os serviços agendados, e os planos com gestão de equipe permitem atribuir responsáveis respeitando os limites de usuários.',
      },
      {
        question: 'O Bom Trato é uma agenda de reservas online para salões?',
        answer:
          'A plataforma ajuda o profissional a organizar seus agendamentos. A vitrine permite receber solicitações de orçamento, mas não substitui uma ferramenta especializada de reservas online com escolha automática de horários.',
      },
    ],
  },
  {
    slug: 'consultores',
    categoryId: 'consultoria-e-educacao',
    label: 'Consultores',
    title: 'Sistema de gestão para consultores',
    headline: 'Acompanhe propostas, reuniões, projetos e pagamentos no mesmo fluxo.',
    description:
      'Organize clientes, propostas comerciais, agenda, serviços recorrentes e recebimentos de consultores e prestadores de serviços profissionais.',
    summary: 'Propostas comerciais, projetos, reuniões e acompanhamento dos pagamentos.',
    workflowTitle: 'Da proposta de consultoria ao recebimento',
    steps: [
      {
        title: 'Defina os serviços e prepare a proposta',
        description:
          'Cadastre consultorias, sessões e entregas no catálogo. Envie propostas com valores e condições combinadas para facilitar a aprovação do cliente.',
      },
      {
        title: 'Acompanhe os compromissos do projeto',
        description:
          'Organize reuniões e atendimentos na agenda. Utilize a ordem de serviço e seu checklist para registrar etapas administrativas e acompanhar a execução do trabalho.',
      },
      {
        title: 'Controle os valores a receber',
        description:
          'Consulte os recebíveis associados aos serviços e registre entradas, saldos e pagamentos conforme as condições combinadas.',
      },
    ],
    questions: [
      {
        question: 'Posso compartilhar uma proposta comercial pelo navegador?',
        answer:
          'Sim. O cliente pode consultar a proposta compartilhada, aprovar, recusar ou solicitar uma alteração sem instalar um aplicativo.',
      },
      {
        question: 'Posso organizar reuniões recorrentes de acompanhamento?',
        answer:
          'Sim. Use os recursos de agenda e recorrência disponíveis no plano para organizar atendimentos periódicos e consultar os próximos compromissos.',
      },
    ],
  },
  {
    slug: 'professores-particulares',
    categoryId: 'consultoria-e-educacao',
    label: 'Professores particulares',
    title: 'Sistema de gestão para professores particulares',
    headline: 'Organize aulas, horários e pagamentos para focar no ensino.',
    description:
      'Acompanhe contatos, propostas de aulas, agenda, atendimentos recorrentes e recebíveis de professores particulares e instrutores.',
    summary: 'Aulas avulsas, horários recorrentes e acompanhamento administrativo dos pagamentos.',
    workflowTitle: 'Da organização das aulas ao controle dos recebimentos',
    steps: [
      {
        title: 'Cadastre as modalidades de aula',
        description:
          'Monte um catálogo com aulas avulsas, acompanhamento e outros serviços. Prepare propostas com valores e condições acordadas.',
      },
      {
        title: 'Planeje sua semana',
        description:
          'Utilize a agenda para organizar os horários de atendimento. Os recursos de recorrência disponíveis ajudam a planejar aulas periódicas.',
      },
      {
        title: 'Acompanhe pagamentos e vencimentos',
        description:
          'Consulte os valores vinculados aos serviços contratados, registre pagamentos e use os lembretes disponíveis para acompanhar pendências.',
      },
    ],
    questions: [
      {
        question: 'Posso organizar aulas em horários recorrentes?',
        answer:
          'Sim. Os recursos de recorrência e agenda ajudam a acompanhar aulas periódicas conforme o plano contratado.',
      },
      {
        question: 'O sistema oferece boletins, provas ou gestão pedagógica?',
        answer:
          'Não. O Bom Trato organiza a gestão administrativa da prestação de serviços, não substitui uma plataforma de ensino ou gestão pedagógica.',
      },
    ],
  },
  {
    slug: 'nutricionistas',
    categoryId: 'saude-administrativa',
    label: 'Nutricionistas',
    title: 'Gestão administrativa para nutricionistas',
    headline: 'Organize horários, serviços administrativos e recebimentos de sua rotina profissional.',
    description:
      'Use o Bom Trato para organizar a agenda, contatos administrativos e recebimentos de serviços de nutrição, sem substituir sistemas clínicos ou prontuários.',
    summary: 'Gestão administrativa de horários e pagamentos, sem informações clínicas.',
    workflowTitle: 'Organize a parte administrativa dos seus atendimentos',
    steps: [
      {
        title: 'Organize os serviços oferecidos',
        description:
          'Cadastre modalidades administrativas de atendimento e condições comerciais, sem incluir informações clínicas, diagnósticos ou dados de saúde.',
      },
      {
        title: 'Planeje seus horários',
        description:
          'Consulte os compromissos na agenda e organize retornos conforme os recursos disponíveis no plano. Use descrições administrativas e evite registrar dados sensíveis.',
      },
      {
        title: 'Acompanhe os recebimentos',
        description:
          'Consulte valores e vencimentos dos serviços e registre os pagamentos recebidos, sem utilizar a plataforma como prontuário.',
      },
    ],
    questions: [
      {
        question: 'O Bom Trato substitui um prontuário nutricional?',
        answer:
          'Não. O Bom Trato não oferece anamnese, prontuário, prescrição alimentar nem avaliação clínica. Não utilize a plataforma para registrar dados de saúde ou informações clínicas.',
      },
      {
        question: 'Posso organizar a agenda e os pagamentos dos atendimentos?',
        answer:
          'Sim. A plataforma oferece recursos administrativos de agenda, cadastro de serviços e recebíveis. Respeite as obrigações profissionais e utilize ferramentas especializadas para informações clínicas.',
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

export function marketingCategoryHref(categoryId: MarketingCategoryId): string {
  return `/solucoes#area-${categoryId}`;
}
