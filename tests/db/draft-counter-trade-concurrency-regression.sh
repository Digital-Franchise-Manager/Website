#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to the disposable CI PostgreSQL service}"

first_out="$(mktemp)"
second_out="$(mktemp)"
first_err="$(mktemp)"
second_err="$(mktemp)"
cleanup() {
  rm -f "$first_out" "$second_out" "$first_err" "$second_err"
}
trap cleanup EXIT

counter_sql="select draft_counter_contract.counter_trade(103, 202, array['P-OWNED-B'], array['P-OWNED-A'], now() + interval '1 hour');"

# Session one acquires the original proposal row lock, inserts its counter,
# and deliberately holds the transaction open in the test-only INSERT trigger.
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -Atc "$counter_sql" >"$first_out" 2>"$first_err" &
first_pid=$!

# The INSERT trigger sleeps for two seconds, ensuring session two contends
# while session one still owns the original proposal row lock.
sleep 0.3
set +e
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -Atc "$counter_sql" >"$second_out" 2>"$second_err" &
second_pid=$!
wait "$first_pid"
first_rc=$?
wait "$second_pid"
second_rc=$?
set -e

if [[ "$first_rc" -ne 0 ]]; then
  cat "$first_err" >&2
  echo "First counter transaction unexpectedly failed." >&2
  exit 1
fi
if [[ "$second_rc" -eq 0 ]]; then
  echo "Both concurrent counter attempts succeeded; expected one winner." >&2
  exit 1
fi
if ! grep -q "trade_not_pending" "$second_err"; then
  cat "$second_err" >&2
  echo "Second session failed for an unexpected reason." >&2
  exit 1
fi
if [[ "$(tr -d '[:space:]' < "$first_out")" != "pending" ]]; then
  cat "$first_out" >&2
  echo "First counter did not return pending." >&2
  exit 1
fi

state="$(psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -Atc "
  select status || ':' ||
         (select count(*) from draft_counter_contract.proposals where countered_by_trade_id = 103)
  from draft_counter_contract.proposals where id = 103;
")"
if [[ "$state" != "countered:1" ]]; then
  echo "Unexpected post-race state: $state" >&2
  exit 1
fi

echo "Draft counter-trade concurrent race regression passed: one winner, one rejection, one counter row."
