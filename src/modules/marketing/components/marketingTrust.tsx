import { KeyRound, ShieldCheck, UserRoundCheck } from 'lucide-react';
import Link from 'next/link';

const topics = [
  {
    icon: KeyRound,
    title: 'Acesso à sua conta',
    description: 'Confirmação de e-mail e recursos de segurança para gerenciar o acesso à plataforma.',
  },
  {
    icon: UserRoundCheck,
    title: 'Controle da sua equipe',
    description: 'Convide pessoas conforme seu plano e administre quem tem acesso ao seu negócio.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparência no tratamento de dados',
    description: 'Entenda como as informações são utilizadas e quais são seus direitos.',
  },
];

export function MarketingTrust() {
  return (
    <section
      aria-labelledby="marketing-trust-title"
      className="border-y border-border bg-muted/20 px-6 py-12 sm:py-16 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <h2 id="marketing-trust-title" className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Confiança para organizar seu negócio.
        </h2>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {topics.map(({ icon: Icon, title, description }) => (
            <article key={title} className="border-t border-border pt-5">
              <Icon aria-hidden="true" className="size-6 text-primary" />

              <h3 className="mt-4 text-lg font-semibold">{title}</h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>

        <Link
          href="/privacidade"
          className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
        >
          Conheça nosso Aviso de Privacidade
        </Link>
      </div>
    </section>
  );
}
