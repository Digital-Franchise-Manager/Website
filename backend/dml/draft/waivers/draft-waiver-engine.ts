import {resolveWaiverClaims,type WaiverClaim,type WaiverPriority} from "./draft-waiver-priority.js";
export type DraftWaiverPolicy=Readonly<{higherPriorityWins:boolean;allowMultipleClaimsPerFranchise:boolean;processingBatchId:string}>;
export type DraftWaiverOutcome=Readonly<{claim:WaiverClaim;batchId:string;priority:number;outcome:"awarded"|"unsuccessful"}>;
export function processDraftWaiverClaims(claims:readonly WaiverClaim[],priorities:readonly WaiverPriority[],policy:DraftWaiverPolicy):DraftWaiverOutcome[]{
 if(!policy.processingBatchId.trim())throw new Error("A waiver processing batch ID is required");
 const ids=new Set<string>(),claimants=new Set<string>(),players=new Set<string>();
 for(const c of claims){if(!c.claimId.trim()||!c.franchiseId.trim()||!c.playerId.trim()||!Number.isFinite(Date.parse(c.submittedAt)))throw new Error("Waiver claim identity or submission time is invalid");if(ids.has(c.claimId))throw new Error("Duplicate waiver claim ID");ids.add(c.claimId);if(!policy.allowMultipleClaimsPerFranchise&&claimants.has(c.franchiseId))throw new Error("Policy permits only one claim per franchise in a processing batch");claimants.add(c.franchiseId);players.add(c.playerId);}
 const priorityByFranchise=new Map<string,number>();for(const p of priorities){if(!p.franchiseId.trim()||!Number.isFinite(p.priority)||priorityByFranchise.has(p.franchiseId))throw new Error("Waiver priority snapshot is invalid");priorityByFranchise.set(p.franchiseId,p.priority);}
 const ordered=resolveWaiverClaims(claims,priorities,policy.higherPriorityWins),winnerIds=new Set(ordered.map(c=>c.claimId));
 const winningPlayerByClaim=new Map<string,string>();for(const c of ordered)winningPlayerByClaim.set(c.claimId,c.playerId);
 return [...claims].sort((a,b)=>Date.parse(a.submittedAt)-Date.parse(b.submittedAt)||a.claimId.localeCompare(b.claimId)).map(claim=>({claim,batchId:policy.processingBatchId,priority:priorityByFranchise.get(claim.franchiseId)!,outcome:winnerIds.has(claim.claimId)?"awarded":"unsuccessful"}));
}
