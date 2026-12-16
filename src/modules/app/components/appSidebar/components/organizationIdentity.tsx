import { OrganizationLogo } from '@/modules/organizations/components/organizationLogo';
import type { JoinedOrganization } from '@/modules/organizations/types/organization.types';

interface OrganizationIdentityProps {
  organization: JoinedOrganization;
}

export function OrganizationIdentity({ organization }: OrganizationIdentityProps) {
  return (
    <div className="shrink-0 px-4 pb-3">
      <div className="flex items-center gap-3 rounded-xl border border-sidebar-border px-3 py-3">
        <OrganizationLogo name={organization.name} logoUrl={organization.logoUrl} variant="store" />

        <div className="min-w-0">
          <p title={organization.name} className="truncate text-sm font-semibold">
            {organization.name}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">Empresa</p>
        </div>
      </div>
    </div>
  );
}
