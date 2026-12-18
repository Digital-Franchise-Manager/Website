# DML Awards System

Status: initial calculation and rules foundation committed. Live competition integration, persistence and executed test verification remain outstanding.

## Competition isolation
Draft and Fantasy award calculations, standings and ledgers are separate. Every calculation must be explicitly scoped to one competition mode. A combined DML presentation may aggregate approved franchise results but must not merge source competition records.

## Base-score normalisation
Award comparisons use base scores. A ×2 multiplier is divided by two only when source metadata confirms it was applied. Original scores are retained; normalisation is non-destructive.

## Coach Awards
- PotW (1 CAP): highest Captain + Vice-Captain base score across all completed H2H games in the round.
- CotM (2 CAP): largest winning margin across all completed H2H games in the round.
- CotR (3 CAP): highest franchise team base score across the round.
- Exact ties receive full points for every tied franchise.
- Coach calculations are isolated by Draft/Fantasy mode and round.

## Player Awards
- MotR (3 PAP): highest individual player base score across the round.
- MotM (2 PAP): highest individual player base score in the match.
- TotW: global competition-wide positional selection, independently calculated for Draft and Fantasy.
- Every TotW selection earns 1 PAP and 1 FP for that player's franchise, including additional interchange selections created by a tie at the cutoff.
- MotR/MotM ties recognise every tied player; franchise credits follow the award weight.

## Team of the Week
Required starting formation: HOK 1, MID 3, EDG 2, HLF 2, CTR 2, WFB 3 (13 total).
Display order: WFB, WFB, CTR, CTR, WFB, HLF, HLF, MID, HOK, MID, EDG, EDG, MID.
Players are ranked globally within their eligible position. A tie at the final slot qualifies all tied players; the starting XIII remains 13 and additional qualifiers are interchange selections. Each qualifying selection earns 1 PAP + 1 FP. The calculation rejects a round/mode with insufficient eligible players for any required position.

## Award-to-Franchise-Points conversion
Every confirmed weekly PAP/CAP award credit generates an equal FP credit (1:1). This applies to PotW, CotM, CotR, MotR and MotM. TotW is credited per selected player at 1 PAP + 1 FP.
Annual award values are each 5 FP:
- Benny M Medalist — Draft Player of the Year.
- Peter Barlow Award — Draft Coach of the Year.
- Dennis M Medalist — Fantasy Cup Player of the Year.
- Tyson Johnson Award — Fantasy Cup Coach of the Year.
Annual winner-selection formulas and the player season-end tie-break remain owner-defined and are not implemented.

## Other Franchise Points rules
- Fantasy trade: 1 FP to each participating franchise.
- Draft franchise-to-franchise trade: 3 FP to each participating franchise.
- Draft restricted free-agent trade: 2 FP to each participating franchise.
- Draft free-agent trade: 1 FP to each participating franchise.
- Regular-season win/draw/loss values: 3/2/1 FP. Draw recipient allocation remains unconfirmed.
- Competition achievement values are recorded in point-rules.ts.

## Coach season-end tie-break
The confirmed final tie-break is highest-ranked franchise (better/lower numerical ladder rank wins) after the coach award-count criteria are exhausted. The reusable comparator applies CotR count, then CotM count, then PotW count, then franchise rank. This does not define the annual Coach of the Year selection formula. The repeated PotW entry in the earlier supplied tie-break sequence is treated as one criterion, not double-counted.

## Overall DML franchise ladder
PAP, CAP, DPP and FCP are retained as separate columns. The owner has not defined the Total formula or ranking priority. The ladder snapshot deliberately does not calculate Total or sort rows.

## Corrections, idempotency and persistence
Persistence must enforce one transaction per source award event and recipient. Corrections create reversal entries and replacement entries; do not overwrite confirmed history. The current transaction helper is a calculation-layer utility, not a database-backed idempotency guarantee. Unique constraints, atomic writes and audit history require a separately approved persistence design.

## Outstanding owner decisions
- Annual award winner-selection formulas.
- Player season-end tie-break.
- Overall ladder Total formula and ranking priority.
- Regular-season draw FP recipient allocation.
- Coach/player annual award nomination, validation and confirmation workflow.

## Integration and verification limitations
The repository currently contains only the README and this initial awards foundation; no production scoring source, franchise records, package manifest or test-runner configuration was present at initial inspection. These files are not yet wired into a live competition engine. Unit test files have been authored but have not been executed. Do not claim live integration, database persistence, deployment or successful test execution until those tasks are separately completed and verified.

No Supabase, Cloudflare or deployment changes are part of this implementation.
