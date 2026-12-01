# Bom Trato release candidate acceptance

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
