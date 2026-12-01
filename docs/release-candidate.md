# Bom Trato release candidate acceptance

Use this record for a single explicitly identified candidate. Do not interpret a passing CI run as approval to deploy or activate real payments.

## Candidate record

- Frontend SHA: pending selection after current CI.
- Backend SHA: pending selection after current CI.
- Intended staging and production environment: pending operator confirmation.
- Release owner and reviewer: pending.
- Decision: not yet approved for production.

## Acceptance gates

| Gate | Automated evidence | Remaining environment evidence |
| --- | --- | --- |
| Core business flows | Latest verified integrated regression in release-baseline.md | Critical user journey smoke tests in staging |
| Security | HTTP headers, authentication and tenant isolation tests | HTTPS, trusted ingress, cookies, CSP review, secrets and provider callback configuration |
| Recovery | Disposable PostgreSQL backup/restore comparison | Restore an actual encrypted backup in isolation; agree RTO/RPO; verify critical reads/writes |
| Performance | Bounded authenticated-read regression in CI | Representative sustained load, database/pool saturation, worker backlog and target latency/error rate |
| Stripe | Simulated gateway/worker tests and signed webhook ingestion tests; latest candidate result pending | Authorized Stripe test account: checkout, renewal, failed payment, plan change, cancellation and reconciliation |
| Google | Existing identity/session tests | Authorized test identities and exact HTTPS origins |
| Resend | Outbox/template and token tests | Verify sender, domain, templates and receipt in controlled mailboxes |
| Storage | Application access and upload policy tests | Verify actual public/private buckets and synthetic photo round trip |
| Mercado Pago | Existing sandbox/live-mode guards and ledger tests | Complete sandbox runbook; keep live Pix off unless the bounded production pilot is approved |
| Operations and compliance | Readiness/liveness and structured logs | Monitoring, incident contacts, alert delivery, legal/privacy review and release-owner signoff |

## Final verification and rollout

1. Merge only reviewed passing PRs; record the exact deployed revisions.
2. Provision staging with isolated data and authorized provider test credentials. Never reuse customer production data in CI.
3. Execute the backend production-readiness provider acceptance matrix and attach redacted evidence to the release record.
4. Record actual restore and load-test outcomes, alert routing and the reviewed deployment/rollback procedure.
5. Approve or reject the candidate explicitly. Deploy only after approval; start with a limited pilot and review observed errors and reconciliation before expanding.

Keep optional live payment features disabled during initial acceptance. Do not rotate or change production secrets, perform real charges, or run destructive migrations as part of the automated verification. This record is not a substitute for provider documentation or the operator's review.
