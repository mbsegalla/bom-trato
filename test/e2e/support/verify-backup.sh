#!/usr/bin/env bash
set -euo pipefail

expected_url='postgresql://bom_trato_e2e:e2e_only_password@127.0.0.1:5432/bom_trato_e2e?schema=public'
if [[ "${BOM_TRATO_E2E:-}" != '1' || "${DATABASE_URL:-}" != "$expected_url" ]]; then
  echo 'Backup exercise requires the dedicated full-stack E2E database.' >&2
  exit 1
fi

container="${E2E_POSTGRES_CONTAINER:-}"
if [[ ! "$container" =~ ^[0-9a-f]{64}$ ]]; then
  echo 'Missing or invalid isolated PostgreSQL service container ID.' >&2
  exit 1
fi

if [[ "$(docker inspect --format '{{.Config.Image}}' "$container")" != 'postgres:17' ]]; then
  echo 'Unexpected PostgreSQL service image.' >&2
  exit 1
fi

source_db='bom_trato_e2e'
restore_db='bom_trato_restore_check'
db_user='bom_trato_e2e'
temp_dir="$(mktemp -d)"
created=0

cleanup() {
  if [[ "$created" == '1' ]]; then
    docker exec "$container" dropdb --if-exists -U "$db_user" "$restore_db" >/dev/null || true
  fi
  rm -rf -- "$temp_dir"
}
trap cleanup EXIT

# Run only inside the ephemeral CI service. Never publish or retain the dump.
started="$(date +%s)"
docker exec "$container" pg_dump -U "$db_user" --format=custom --no-owner --no-acl "$source_db" > "$temp_dir/backup.dump"
test -s "$temp_dir/backup.dump"
docker exec "$container" createdb -U "$db_user" "$restore_db"
created=1
docker exec -i "$container" pg_restore -U "$db_user" --exit-on-error --no-owner --no-acl \
  --dbname="$restore_db" < "$temp_dir/backup.dump"

snapshot() {
  docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U "$db_user" -d "$1" -At <<'SQL'
SELECT 'organizations', count(*) FROM "Organization"
UNION ALL SELECT 'customers', count(*) FROM "Customer"
UNION ALL SELECT 'public_profiles', count(*) FROM "PublicBusinessProfile"
UNION ALL SELECT 'leads', count(*) FROM "Lead"
UNION ALL SELECT 'quotes', count(*) FROM "Quote"
UNION ALL SELECT 'orders', count(*) FROM "WorkOrder"
UNION ALL SELECT 'receivables', count(*) FROM "Receivable"
UNION ALL SELECT 'receivable_total', coalesce(sum("amountInCents"), 0) FROM "Receivable"
UNION ALL SELECT 'products', count(*) FROM "CatalogProduct"
UNION ALL SELECT 'inventory', count(*) FROM "ProductInventory"
UNION ALL SELECT 'stock_total', coalesce(sum("balanceInThousandths"), 0) FROM "ProductInventory"
UNION ALL SELECT 'movements', count(*) FROM "InventoryMovement"
UNION ALL SELECT 'reversals', count(*) FROM "InventoryMovement" WHERE "reversalOfId" IS NOT NULL
ORDER BY 1;
SQL
}

snapshot "$source_db" > "$temp_dir/source.txt"
snapshot "$restore_db" > "$temp_dir/restored.txt"
diff -u "$temp_dir/source.txt" "$temp_dir/restored.txt"

# A schema-only or empty exercise is not acceptable.
grep -Eq '^public_profiles\|[1-9][0-9]*
grep -Eq '^receivables\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^movements\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^reversals\|[1-9][0-9]*$' "$temp_dir/restored.txt"

elapsed="$(( $(date +%s) - started ))"
echo "Synthetic backup restored and aggregate checks matched in ${elapsed}s."
cat "$temp_dir/restored.txt"
echo 'This exercise does not establish production RTO or RPO.'
 "$temp_dir/restored.txt"
grep -Eq '^leads\|[1-9][0-9]*
grep -Eq '^receivables\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^movements\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^reversals\|[1-9][0-9]*$' "$temp_dir/restored.txt"

elapsed="$(( $(date +%s) - started ))"
echo "Synthetic backup restored and aggregate checks matched in ${elapsed}s."
cat "$temp_dir/restored.txt"
echo 'This exercise does not establish production RTO or RPO.'
 "$temp_dir/restored.txt"
grep -Eq '^orders\|[1-9][0-9]*
grep -Eq '^receivables\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^movements\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^reversals\|[1-9][0-9]*$' "$temp_dir/restored.txt"

elapsed="$(( $(date +%s) - started ))"
echo "Synthetic backup restored and aggregate checks matched in ${elapsed}s."
cat "$temp_dir/restored.txt"
echo 'This exercise does not establish production RTO or RPO.'
 "$temp_dir/restored.txt"
grep -Eq '^receivables\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^movements\|[1-9][0-9]*$' "$temp_dir/restored.txt"
grep -Eq '^reversals\|[1-9][0-9]*$' "$temp_dir/restored.txt"

elapsed="$(( $(date +%s) - started ))"
echo "Synthetic backup restored and aggregate checks matched in ${elapsed}s."
cat "$temp_dir/restored.txt"
echo 'This exercise does not establish production RTO or RPO.'
