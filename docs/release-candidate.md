# Current release candidate review — 2026-12-02

## Verified merged application candidate

| Repository | Merged revision                            | Tested head                                | Evidence                                                                                                                                          |
| ---------- | ------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend   | `fa807424bb34ec2f0fe8de93e27ba49f75ce941b` | `4b394b60432323adeb9e12ebd967eef4aea51f40` | [CI](https://github.com/mbsegalla/bom-trato/actions/runs/46891638239), [browser](https://github.com/mbsegalla/bom-trato/actions/runs/46891638365) |
| Backend    | `1e33919b9b29b1e36e1f9ee83636f2149b7203d3` | `aac287dcbcbfdd707db55a4796a25b499d3fb9ee` | [CI](https://github.com/mbsegalla/bom-trato-api/actions/runs/46725469846)                                                                         |

Verified exact Git tree equality between the merged application revisions and
their respective tested heads. Frontend PR 160 was merged after all checks
passed. The backend CI passed Prisma validation, disposable database migrations,
typecheck, 2,622 tests and build. Frontend CI passed typecheck, 617 tests and
build; browser regression passed 254 tests.

The [full-stack workflow](https://github.com/mbsegalla/bom-trato/actions/runs/46891627446)
tested frontend `4b394b60432323adeb9e12ebd967eef4aea51f40` against backend
`1e33919b9b29b1e36e1f9ee83636f2149b7203d3`. All 13 desktop and 13 mobile
executions passed. The new showcase and anonymous lead journey passed in both
projects, as did the PostgreSQL backup/restore comparison. The restored
synthetic datasets contained 16 organizations, 6 customers, 3 quotes, 2 work
orders, 2 receivables, 2 products, 6 inventory movements, 1 reversal, 1 public
profile and 1 lead in each isolated database. This is not a row-by-row restore
audit or a production recovery exercise.

Coverage from the verified individual CI runs (lines / branches / functions):
backend 86.61% / 78.88% / 84.34%; frontend 96.63% / 91.28% / 96.81% of observed
files, excluding browser coverage. These figures are diagnostic. The isolated
read regression is not representative load or a production capacity estimate.

## Deployment preflight

Run the expanded read-only smoke command against the intended, authorized
HTTPS origins:

```bash
pnpm release:smoke https://staging.example.invalid https://api-staging.example.invalid preview
```

The default mode is `preview`. For the explicitly approved live publication
environment, select `live` instead. This argument only checks the expected
publication behavior; it never changes server configuration or activates
billing.

The command checks 20 HTTP contracts: canonical URLs and effective indexing
directives for public pages (including all four solutions), the filtered
professional directory, robots.txt, sitemap membership and origin, published
BRL prices, legal registry fields, directory pagination, sensitive-page
headers, API health, CORS and anonymous session rejection. It uses unauthenticated
GET requests, does not follow redirects, and never logs response bodies or
credentials. A nonzero exit code blocks acceptance until the finding is
investigated. The HTML and XML checks target the application's generated
markup, not arbitrary HTML/XML or browser rendering.

The new smoke-tool regression suite passed six focused tests locally with
synthetic HTTP responses. Its PR checks are still required. The actual deployed
origins have not been supplied or contacted. The smoke command does not compare
the legal text or approved versions against legal advice, validate provider
accounts, or prove that no sensitive data is present in all responses.

**Decision: automated application acceptance passed; production is not yet
approved.** Staging URLs, operator review, provider acceptance, restored real
backup, representative load, monitoring, and final legal publication remain
unresolved. Do not activate live billing or live Pix based on automated CI
alone.

---

# Historical release candidate acceptance — 2026-12-01

Use this record for a single explicitly identified candidate. Do not interpret a passing CI run as approval to deploy or activate real payments.

## Candidate record

- Frontend merged SHA: `cb131213d228cfeabba8aa688ca6bbdf23328543` (tested head `eb05c585863e0e4fee7f97f8400048e532128c08`).
- Backend merged SHA: `6cd720ad5f18bef20e0e342ee70d7ed035292e94` (tested head `cf5ec3f0192665bddb7689c7a925ad85f86220bd`).
- Both merged Git trees match their respective tested heads exactly.
- Automated acceptance evidence recorded 2026-12-01; staging and production approval remain open.
- Intended staging and production environment: pending operator confirmation.
- Release owner and reviewer: pending.
- Decision: not yet approved for production.

## Verified CI evidence

| Suite       | Run                                                                                | Outcome                                            |
| ----------- | ---------------------------------------------------------------------------------- | -------------------------------------------------- |
| Backend CI  | [46709796475](https://github.com/mbsegalla/bom-trato-api/actions/runs/46709796475) | Passed                                             |
| Frontend CI | [46709889940](https://github.com/mbsegalla/bom-trato/actions/runs/46709889940)     | Passed                                             |
| Browser     | [46709890052](https://github.com/mbsegalla/bom-trato/actions/runs/46709890052)     | Passed                                             |
| Full stack  | [46709874613](https://github.com/mbsegalla/bom-trato/actions/runs/46709874613)     | Passed in isolated desktop and mobile environments |

This record pins the application candidate tested by those runs. Subsequent release-tooling or application changes require reviewing the resulting revision and its checks before deployment.

## Read-only staging smoke check

With the intended HTTPS staging frontend and API deployed, run:

```bash
pnpm release:smoke https://staging.example.invalid https://api-staging.example.invalid
```

Replace the two example origins with the actual authorized staging origins. No credentials, user tokens, database URL, provider calls or mutation requests are needed by the script. It performs bounded GET requests, rejects redirects, validates public and sensitive page headers, API health, unauthenticated access rejection and cross-origin headers. It returns a nonzero exit code if any check fails. The checks are intentionally conservative; document any reverse-proxy policy that differs and investigate before approving the release.

A passing smoke check only verifies these public HTTP contracts from the operator's network. It does not verify private business journeys, real provider delivery, workload capacity, backups, full TLS configuration or security compliance. No environment is contacted automatically by CI.

## Acceptance gates

| Gate                      | Automated evidence                                                       | Remaining environment evidence                                                                                  |
| ------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Core business flows       | Latest verified integrated regression in release-baseline.md             | Critical user journey smoke tests in staging                                                                    |
| Security                  | HTTP headers, authentication and tenant isolation tests                  | HTTPS, trusted ingress, cookies, CSP review, secrets and provider callback configuration                        |
| Recovery                  | Disposable PostgreSQL backup/restore comparison                          | Restore an actual encrypted backup in isolation; agree RTO/RPO; verify critical reads/writes                    |
| Performance               | Bounded authenticated-read regression in CI                              | Representative sustained load, database/pool saturation, worker backlog and target latency/error rate           |
| Stripe                    | Simulated gateway/worker tests and signed webhook ingestion tests passed | Authorized Stripe test account: checkout, renewal, failed payment, plan change, cancellation and reconciliation |
| Google                    | Existing identity/session tests                                          | Authorized test identities and exact HTTPS origins                                                              |
| Resend                    | Outbox/template and token tests                                          | Verify sender, domain, templates and receipt in controlled mailboxes                                            |
| Storage                   | Application access and upload policy tests                               | Verify actual public/private buckets and synthetic photo round trip                                             |
| Mercado Pago              | Existing sandbox/live-mode guards and ledger tests                       | Complete sandbox runbook; keep live Pix off unless the bounded production pilot is approved                     |
| Operations and compliance | Readiness/liveness and structured logs                                   | Monitoring, incident contacts, alert delivery, legal/privacy review and release-owner signoff                   |

## Final verification and rollout

1. Merge only reviewed passing PRs; record the exact deployed revisions.
2. Provision staging with isolated data and authorized provider test credentials. Never reuse customer production data in CI.
3. Execute the backend production-readiness provider acceptance matrix and attach redacted evidence to the release record.
4. Record actual restore and load-test outcomes, alert routing and the reviewed deployment/rollback procedure.
5. Approve or reject the candidate explicitly. Deploy only after approval; start with a limited pilot and review observed errors and reconciliation before expanding.

Keep optional live payment features disabled during initial acceptance. Do not rotate or change production secrets, perform real charges, or run destructive migrations as part of the automated verification. This record is not a substitute for provider documentation or the operator's review.
