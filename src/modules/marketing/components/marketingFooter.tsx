import Link from 'next/link';

import { BrandLogo } from '@/components/brandLogo';
import { legalIdentity } from '@/modules/legal/data/legal.data';

import { marketingTrial } from '../data/marketing.data';

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-muted/20 px-6 py-10 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Bom Trato — página inicial">
              <BrandLogo alt="" className="w-36" />
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Gestão para autônomos, profissionais liberais e pequenas empresas prestadoras de serviços.
            </p>
          </div>

          <nav aria-label="Produto" className="grid content-start gap-3 text-sm">
            <h2 className="font-semibold">Produto</h2>

            <Link href="/#features" className="text-muted-foreground hover:text-foreground">
              Funcionalidades
            </Link>

            <Link href="/#product-tour" className="text-muted-foreground hover:text-foreground">
              Conhecer o sistema
            </Link>

            <Link href="/#pricing" className="text-muted-foreground hover:text-foreground">
              Planos
            </Link>

            <Link href="/solucoes" className="text-muted-foreground hover:text-foreground">
              Soluções por área de atuação
            </Link>

            <Link href="/profissionais" className="text-muted-foreground hover:text-foreground">
              Vitrine profissional
            </Link>
          </nav>

          <nav aria-label="Ajuda e documentos legais" className="grid content-start gap-3 text-sm">
            <h2 className="font-semibold">Ajuda e transparência</h2>

            <Link href="/#faq" className="text-muted-foreground hover:text-foreground">
              Perguntas frequentes
            </Link>

            <Link href="/termos" className="text-muted-foreground hover:text-foreground">
              Termos de Uso
            </Link>

            <Link href="/privacidade" className="text-muted-foreground hover:text-foreground">
              Privacidade
            </Link>

            {!legalIdentity.isPreview && (
              <a
                href={`mailto:${legalIdentity.supportEmail}`}
                className="break-all text-muted-foreground hover:text-foreground"
              >
                Contato: {legalIdentity.supportEmail}
              </a>
            )}
          </nav>

          <nav aria-label="Conta" className="grid content-start gap-3 text-sm">
            <h2 className="font-semibold">Sua conta</h2>

            <Link href="/login" className="text-muted-foreground hover:text-foreground">
              Entrar
            </Link>

            <Link href={marketingTrial.href} className="font-semibold text-primary hover:underline">
              Começar avaliação gratuita
            </Link>

            <p className="text-xs leading-relaxed text-muted-foreground">14 dias grátis, sem cartão de crédito.</p>
          </nav>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
          {legalIdentity.isPreview ? (
            <p>Ambiente de demonstração. Identificação jurídica pendente de publicação comercial.</p>
          ) : (
            <>
              <p>
                {legalIdentity.providerName} · {legalIdentity.document}
              </p>
              <p className="mt-1">{legalIdentity.address}</p>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
