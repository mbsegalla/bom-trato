import { ArrowRight, Check, Gift } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  getAnnualSavingsPercentage,
  getMonthlyEquivalentAmount,
  getPlanPriceByInterval,
  getPricePeriodLabel,
} from '@/modules/plans/helpers/planPrice.helper';
import type { Plan, PricingInterval } from '@/modules/plans/types/plan.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';

import { marketingTrial } from '../../../data/marketing.data';
import { MarketingLink } from '../../marketingLink';
import { getPlanFeatures } from '../helpers/pricingSection.helper';

interface PricingCardProps {
  plan: Plan;
  interval: PricingInterval;
}

export function PricingCard({ plan, interval }: PricingCardProps) {
  const price = getPlanPriceByInterval(plan, interval);
  const featured = plan.teamManagementEnabled && plan.code === 'TEAM';

  const monthlyEquivalent = price ? getMonthlyEquivalentAmount(price) : null;
  const annualSavings = interval === 'YEAR' ? getAnnualSavingsPercentage(plan) : null;

  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-3xl border bg-card p-7 text-card-foreground sm:p-8',
        'hover:shadow-lg hover:shadow-primary/5 motion-safe:transition-shadow',
        featured && 'border-primary shadow-lg shadow-primary/10',
      )}
    >
      <div className="min-h-7">
        {featured && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Para trabalhar em equipe
          </span>
        )}
      </div>

      <h3 className="mt-5 font-heading text-xl font-semibold">{plan.name}</h3>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>

      <div className="mt-7">
        {price ? (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {formatBrlCurrency(price.amountInCents)}
              </span>

              <span className="text-sm whitespace-nowrap text-muted-foreground">{getPricePeriodLabel(price)}</span>
            </div>

            <p className="mt-2 text-xs text-muted-foreground">Mediante contratação do plano</p>

            {monthlyEquivalent !== null && (
              <p className="mt-2 text-sm text-muted-foreground">
                Equivale a {formatBrlCurrency(monthlyEquivalent)} por mês
              </p>
            )}

            {annualSavings !== null && (
              <p className="mt-2 text-sm font-semibold text-primary">Economize {annualSavings}% no anual</p>
            )}
          </>
        ) : (
          <p className="text-lg font-medium text-muted-foreground">Indisponível neste período</p>
        )}
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-xl border border-primary/10 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
        <Gift aria-hidden="true" className="size-4 shrink-0" />
        Experimente por {marketingTrial.durationDays} dias grátis
      </div>

      <ul className="my-8 space-y-3">
        {getPlanFeatures(plan).map((feature) => (
          <li key={feature} className="flex gap-3 text-sm">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />

            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {!plan.teamManagementEnabled && (
        <p className="mb-6 text-sm text-muted-foreground">Gestão de equipe não incluída neste plano.</p>
      )}

      <div className="mt-auto">
        {price ? (
          <MarketingLink
            href={{
              pathname: marketingTrial.href,
              query: {
                planPriceId: price.id,
              },
            }}
            variant={featured ? 'primary' : 'outline'}
            className="min-h-14 w-full"
          >
            {marketingTrial.shortLabel}

            <ArrowRight aria-hidden="true" className="size-4" />
          </MarketingLink>
        ) : (
          <Button type="button" variant="outline" disabled className="min-h-14 w-full rounded-xl">
            Sem opção {interval === 'YEAR' ? 'anual' : 'mensal'}
          </Button>
        )}

        <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
          Avaliação individual, sem cartão e sem cobrança automática.
        </p>
      </div>
    </article>
  );
}
