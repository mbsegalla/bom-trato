# Legal identity and publication

The public website supports individual (CPF) and company (CNPJ) identities. The
brand remains Bom Trato in both cases. Do not commit the operator's personal
document, address or provider details to the repository.

For local development and isolated staging, set `LEGAL_PUBLICATION_MODE=preview`.
Development defaults to preview. Production builds default to live and require
the following server-side environment variables. CI and browser test builds
explicitly opt into preview.

| Variable                  | Purpose                                                          |
| ------------------------- | ---------------------------------------------------------------- |
| `LEGAL_PUBLICATION_MODE`  | `live` for real public deployment; `preview` for isolated review |
| `LEGAL_ENTITY_TYPE`       | `INDIVIDUAL` or `COMPANY`                                        |
| `LEGAL_PROVIDER_NAME`     | Actual legal name                                                |
| `LEGAL_PROVIDER_DOCUMENT` | Actual CPF or CNPJ, without label                                |
| `LEGAL_PROVIDER_ADDRESS`  | Actual address authorized for public disclosure                  |
| `LEGAL_SUPPORT_EMAIL`     | Active support email                                             |
| `LEGAL_PRIVACY_EMAIL`     | Active privacy contact email                                     |

These values are deliberately not prefixed with `NEXT_PUBLIC_`. However, live
publication displays the legal identity and contacts in public HTML; the
variables are not a mechanism to conceal legally required information.
Validation checks presence and document format, not ownership or registration.

Preview publishes noindex/nofollow metadata on public pages, omits the sitemap
from robots.txt and returns an empty sitemap. This is a crawler directive, not
an access-control or guaranteed de-indexing mechanism. Keep staging isolated,
with test-mode providers and no real customers. Do not activate live billing
until legal, fiscal and operational requirements are confirmed.

Before release:

- Confirm the actual legal operator, document, commercial address, tax status,
  domain and working support/privacy channels with appropriate professionals.
- Review the terms and privacy notice against the real Stripe and Mercado Pago
  flows, data retention, cookies and deployed processors.
- Coordinate the approved document versions and effective dates with the
  backend legal-document registry and acceptance records before activation.
  The current frontend versions are deliberately unchanged pending approval.
- Build with live settings, verify both documents and the footer, test the
  enrollment and cancellation flow, and complete mobile and desktop review.
- If transitioning from CPF to CNPJ, review the payment-account migration and
  customer notices before changing legal identity or provider account.

No migrations or new dependencies are required by this frontend change.
