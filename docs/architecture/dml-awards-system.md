# DML Awards System

Status: initial implementation foundation; owner decisions remain outstanding.

## Competition isolation
Draft and Fantasy award calculations, standings and ledgers are separate. A combined DML presentation may aggregate approved franchise results but must not merge source competition records.

## Base-score normalisation
Award comparisons use base scores. A ×2 multiplier is divided by two only when source metadata confirms it was applied. Original scores are retained; normalisation is non-destructive.

## Coach Awards
- PotW (1 CAP): highest Captain + Vice-Captain base score across all completed H2H games in the round.
- CotM (2 CAP): largest winning margin across all completed H2H games in the round.
- CotR (3 CAP): highest franchise team base score across the round.
- Exact ties receive full points for every tied franchise.

## Player Awards
- MotR (3 PAP): highest individual player base score across the round.
- MotM (2 PAP): highest individual player base score in the match.
- TotW: global competition-wide positional selection, independent of franchise ownership.
- Every TotW selection earns 1 PAP and 1 FP for that player's franchise, including additional interchange selections created by a tie at the cutoff.
- MotR/MotM ties recognise every tied player; franchise credits follow the award weight.

## Team of the Week
Required starting formation: HOK 1, MID 3, EDG 2, HLF 2, CTR 2, WFB 3 (13 total).
Display order: WFB, WFB, CTR, CTR, WFB, HLF, HLF, MID, HOK, MID, EDG, EDG, MID.
Players are ranked globally within their eligible position. A tie at the final slot qualifies all tied players; the starting XIII remains 13 and additional qualifiers are interchange selections. Each qualifying selection earns 1 PAP + 1 FP.

## Award-to-Franchise-Points conversion
Every confirmed weekly PAP/CAP award credit generates an equal FP credit (1:1). This applies to PotW, CotM, CotR, MotR and MotM. TotW is credited per selected player at 1 PAP + 1 FP.
Annual awards each award 5 FP:
- Benny M Medalist — Draft Player of the Year.
- Peter Barlow Award — Draft Coach of the Year.
- Dennis M Medalist — Fantasy Cup Player of the Year.
- Tyson Johnson Award — Fantasy Cup Coach of the Year.

## Other supplied FP rules
- Fantasy trade: 1 FP to each participating franchise.
- Regular-season win/draw/loss: 3/2/1 FP respectively.
- Competition achievement values are recorded in point-rules.ts.
- Draft trade recipient allocation remains unconfirmed.

## Corrections and idempotency
Persistence must enforce one transaction per source award event and recipient. Corrections create reversal entries and replacement entries; do not overwrite confirmed history. The helper functions in this initial foundation are not a substitute for database uniqueness constraints or transactional persistence.

## Explicitly unresolved owner decisions
- Overall DML ladder Total formula.
- Overall ladder sort priority.
- Season-end player award tie-break.
- Annual award winner-selection formulas.
- Draft trade FP recipients.
- Coach/player annual award nomination and confirmation workflow.

Do not invent defaults for unresolved rules. Do not deploy or create database migrations without separate approval.
