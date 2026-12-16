# Functional regression baseline

Recorded 2026-11-29 after the consolidated authentication, customer, catalog, quote, work order, financial, team and notification regression increments. This closes the dedicated functional regression expansion, not the production release approval.

## Verified evidence

| Suite       | Run                                                                                | Result                         |
| ----------- | ---------------------------------------------------------------------------------- | ------------------------------ |
| Backend CI  | [46200115650](https://github.com/mbsegalla/bom-trato-api/actions/runs/46200115650) | 2,584 tests passed             |
| Frontend CI | [46247435209](https://github.com/mbsegalla/bom-trato/actions/runs/46247435209)     | 588 tests executed; job passed |
| Browser     | [46247435179](https://github.com/mbsegalla/bom-trato/actions/runs/46247435179)     | 224 passed                     |
| Full stack  | [46247430213](https://github.com/mbsegalla/bom-trato/actions/runs/46247430213)     | 9 desktop and 9 mobile passed  |

Backend revision: `cfb6b824c488dd9ee3655fb348d164ed4dcdc272`. Frontend tested head: `a230dcaaede57f130db102a5f92433be3b3278a7` (merged in PR 139). These are execution counts, not unique scenarios.

Backend line, branch and function coverage: 88.18%, 80.16%, 85.91%. Frontend observed-file line, branch and function coverage: 96.44%, 90.79%, 96.81%. The frontend numbers exclude unobserved source files and browser coverage. Coverage is diagnostic, not a release gate or evidence of complete behavior.

## Verified integrated candidate — 2026-12-01

| Suite                           | Run                                                                                | Result |
| ------------------------------- | ---------------------------------------------------------------------------------- | ------ |
| Backend CI                      | [46699097115](https://github.com/mbsegalla/bom-trato-api/actions/runs/46699097115) | Passed |
| Frontend CI                     | [46699231858](https://github.com/mbsegalla/bom-trato/actions/runs/46699231858)     | Passed |
| Browser                         | [46699231886](https://github.com/mbsegalla/bom-trato/actions/runs/46699231886)     | Passed |
| Full stack (desktop and mobile) | [46699218546](https://github.com/mbsegalla/bom-trato/actions/runs/46699218546)     | Passed |

Verified backend head: `20617595db9dff3ce103937b8ebe5d0adbc1f333`. Verified frontend head: `65f28cc4a6e4dd5d70c76f79a949d0d88239e049`. This candidate includes product catalog, stock movements and reversals, atomic work-order deductions, unit protection, historical material contribution, and tenant and expired-trial boundary tests. The older counts and coverage above are historical, not current measurements.

The next candidate introduces public liveness/readiness checks and an isolated PostgreSQL backup/restore exercise. Record their actual successful workflow evidence separately; the exercise does not validate a production backup or establish production recovery objectives.

## Verified operational candidate — 2026-12-01

| Suite                                    | Run                                                                                | Result                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Backend CI                               | [46701098277](https://github.com/mbsegalla/bom-trato-api/actions/runs/46701098277) | Passed                                                         |
| Frontend CI                              | [46701316385](https://github.com/mbsegalla/bom-trato/actions/runs/46701316385)     | Passed                                                         |
| Browser                                  | [46701316318](https://github.com/mbsegalla/bom-trato/actions/runs/46701316318)     | Passed                                                         |
| Full stack and synthetic backup recovery | [46701307061](https://github.com/mbsegalla/bom-trato/actions/runs/46701307061)     | Both desktop and mobile passed, including restore verification |

Backend tested head: `01f1144fd8d836ad509b62ff7d7d4f5e1a7f4c3d`. Frontend tested head: `76ad35bddc4ccd8804c4f4e9ada96941af5643d7`. Restoration used only disposable synthetic data and compared record counts and selected aggregate totals. This is not evidence of a production backup, a full row-by-row comparison, or a production RTO/RPO.

The following candidate extends HTTP security headers and adds a bounded authenticated read regression (48 requests in six bursts of eight, measured per resource). The provisional p95 threshold is 5 seconds in the shared CI environment; it is a regression ceiling, not a production SLO or capacity estimate. Auth, onboarding, public quote/review and invitation-return pages are explicitly dynamic to preserve no-store behavior in the production Next.js build. New results must be verified separately.

## Verified security candidate — 2026-12-01

| Suite       | Run                                                                                | Result                                                                       |
| ----------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Backend CI  | [46703499989](https://github.com/mbsegalla/bom-trato-api/actions/runs/46703499989) | Passed                                                                       |
| Frontend CI | [46703754860](https://github.com/mbsegalla/bom-trato/actions/runs/46703754860)     | Passed                                                                       |
| Browser     | [46703754841](https://github.com/mbsegalla/bom-trato/actions/runs/46703754841)     | Passed                                                                       |
| Full stack  | [46703743625](https://github.com/mbsegalla/bom-trato/actions/runs/46703743625)     | Passed on desktop and mobile, including security and bounded read regression |

Backend tested head: `e8d683509d9c811868508e22d117052c1d3e49d4`. Frontend tested head: `471d92ec6e718de3380af97d71ef9fe8b5f80a9c`.

The next candidate checks signed Stripe webhook delivery through the real HTTP endpoint and PostgreSQL inbox, including rejection of opposite-mode events, tampering, expired signatures and duplicate concurrent deliveries. The Stripe worker remains disabled, and no real Stripe request, charge or subscription is created. This verifies ingestion and persistence, not provider delivery or live billing reconciliation.

## Verified billing and release candidate — 2026-12-01

| Suite       | Run                                                                                | Result |
| ----------- | ---------------------------------------------------------------------------------- | ------ |
| Backend CI  | [46709796475](https://github.com/mbsegalla/bom-trato-api/actions/runs/46709796475) | Passed |
| Frontend CI | [46709889940](https://github.com/mbsegalla/bom-trato/actions/runs/46709889940)     | Passed |
| Browser     | [46709890052](https://github.com/mbsegalla/bom-trato/actions/runs/46709890052)     | Passed |
| Full stack  | [46709874613](https://github.com/mbsegalla/bom-trato/actions/runs/46709874613)     | Passed |

Backend tested head: `cf5ec3f0192665bddb7689c7a925ad85f86220bd` (merged `6cd720ad5f18bef20e0e342ee70d7ed035292e94`). Frontend tested head: `eb05c585863e0e4fee7f97f8400048e532128c08` (merged `cb131213d228cfeabba8aa688ca6bbdf23328543`). Git tree equality was checked for both merged revisions. The full-stack suite includes signed synthetic Stripe webhook ingestion and deduplication. It does not run real payments or live providers.

See [release candidate acceptance](release-candidate.md) for the staged handoff, remaining external gates and read-only smoke command.

## Verified UI, showcase and SEO candidate — 2026-12-02

| Suite                            | Run                                                                                | Result                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Backend CI                       | [46725469846](https://github.com/mbsegalla/bom-trato-api/actions/runs/46725469846) | 2,622 tests passed                                        |
| Frontend CI                      | [46891638239](https://github.com/mbsegalla/bom-trato/actions/runs/46891638239)     | 617 tests passed                                          |
| Browser                          | [46891638365](https://github.com/mbsegalla/bom-trato/actions/runs/46891638365)     | 254 passed                                                |
| Full stack and synthetic restore | [46891627446](https://github.com/mbsegalla/bom-trato/actions/runs/46891627446)     | 13 desktop and 13 mobile passed; both restorations passed |

Frontend tested head: `4b394b60432323adeb9e12ebd967eef4aea51f40` (PR 160,
merged `fa807424bb34ec2f0fe8de93e27ba49f75ce941b`). Backend tested CI head:
`aac287dcbcbfdd707db55a4796a25b499d3fb9ee` (merged and pinned for integrated
tests: `1e33919b9b29b1e36e1f9ee83636f2149b7203d3`). Both merged Git trees
match their respective tested heads. This supersedes the older automated
candidate measurements, not the open external release gates.

The verified full-stack journey includes public profile publication, location
search, anonymous quote request, idempotent replay, private owner access,
unpublication and restored profile/lead counts. No actual payment provider or
production database was used. See [current release candidate](release-candidate.md)
for the deployment preflight and outstanding acceptance gates.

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
