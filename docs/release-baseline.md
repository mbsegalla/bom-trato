# Functional regression baseline

Recorded 2026-11-29 after the consolidated authentication, customer, catalog, quote, work order, financial, team and notification regression increments. This closes the dedicated functional regression expansion, not the production release approval.

## Verified evidence

| Suite | Run | Result |
| --- | --- | --- |
| Backend CI | [46200115650](https://github.com/mbsegalla/bom-trato-api/actions/runs/46200115650) | 2,584 tests passed |
| Frontend CI | [46247435209](https://github.com/mbsegalla/bom-trato/actions/runs/46247435209) | 588 tests executed; job passed |
| Browser | [46247435179](https://github.com/mbsegalla/bom-trato/actions/runs/46247435179) | 224 passed |
| Full stack | [46247430213](https://github.com/mbsegalla/bom-trato/actions/runs/46247430213) | 9 desktop and 9 mobile passed |

Backend revision: `cfb6b824c488dd9ee3655fb348d164ed4dcdc272`. Frontend tested head: `a230dcaaede57f130db102a5f92433be3b3278a7` (merged in PR 139). These are execution counts, not unique scenarios.

Backend line, branch and function coverage: 88.18%, 80.16%, 85.91%. Frontend observed-file line, branch and function coverage: 96.44%, 90.79%, 96.81%. The frontend numbers exclude unobserved source files and browser coverage. Coverage is diagnostic, not a release gate or evidence of complete behavior.

## Release gates still requiring evidence

- Deployment: verify HTTPS, production environment and secrets, migration history, health checks and rollback in the intended environment.
- Data durability: demonstrate backup restoration on an isolated database and document recovery objectives.
- Operations: verify monitoring, alerts, worker backlog recovery and database pool behavior under representative sustained load.
- External integrations: homologate Stripe subscription lifecycle, Google OAuth, email delivery and Mercado Pago with authorized test accounts; keep live Pix disabled until the backend production pilot runbook is satisfied.
- Privacy and security: review access, retention, incident response and legal documents for the actual deployment.
- Paid team invitation acceptance, specialized recurrence/document workflows and accessibility remain targeted regression opportunities, not claims of exhaustive coverage.

No production deployment, real provider transactions or secret changes are authorized by this record. Passing automated checks is not approval to enable live payments.

## Development policy

Resume feature delivery. Add targeted tests with each feature or defect fix, prioritizing money, authorization, tenant boundaries, concurrency and critical journeys. Reuse existing fixtures and suites. Avoid separate repetitive coverage increments unless a concrete release risk requires them. Keep production activation separate from functional CI.
