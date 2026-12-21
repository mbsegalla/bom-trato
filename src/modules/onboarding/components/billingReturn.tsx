'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';

import { onboardingOrganizationIdSchema } from '../schemas/onboarding.schema';
import { PaymentConfirmation } from './paymentConfirmation';

export function BillingReturn() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const organizationId = useMemo(() => {
    const result = onboardingOrganizationIdSchema.safeParse(searchParams.get('organizationId'));

    return result.success ? result.data : null;
  }, [searchParams]);

  useEffect(() => {
    if (!organizationId) {
      router.replace('/onboarding');
    }
  }, [organizationId, router]);

  if (!organizationId) {
    return null;
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center">
      <PaymentConfirmation organizationId={organizationId} />
    </div>
  );
}
