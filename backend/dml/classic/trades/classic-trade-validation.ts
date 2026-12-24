export type ClassicTradeOffer=Readonly<{leagueId:string;offerId:string;fromFranchiseId:string;toFranchiseId:string;outgoingPlayerIds:readonly string[];incomingPlayerIds:readonly string[];submittedAt:string;expiresAt:string}>;
export type ClassicTradeState=Readonly<{playerIdsByFranchiseId:Readonly<Record<string,readonly string[]>>;priceByPlayerId:Readonly<Record<string,number>>;salaryCapByFranchiseId:Readonly<Record<string,number>>;tradeLockedByFranchiseId?:Readonly<Record<string,boolean>>;now:string}>;
export type ClassicTradeDecision=Readonly<{valid:true;fromTeamValueAfter:number;toTeamValueAfter:number}|{valid:false;reason:string}>;
function unique(ids:readonly string[]):boolean{return ids.every(id=>typeof id==="string"&&id.trim().length>0)&&new Set(ids).size===ids.length;}
/** Validates Classic ownership and salary-cap effects without changing rosters or Bank balances. */
export function validateClassicTrade(offer:ClassicTradeOffer,state:ClassicTradeState,consents:Readonly<{fromParty:boolean;toParty:boolean}>):ClassicTradeDecision{
 if(![offer.leagueId,offer.offerId,offer.fromFranchiseId,offer.toFranchiseId].every(v=>typeof v==="string"&&v.trim()))return{valid:false,reason:"Trade identity is incomplete"};
 if(offer.fromFranchiseId===offer.toFranchiseId)return{valid:false,reason:"A franchise cannot trade with itself"};
 if(!consents.fromParty||!consents.toParty)return{valid:false,reason:"Both franchises must consent"};
 if(!offer.outgoingPlayerIds.length||!offer.incomingPlayerIds.length||!unique(offer.outgoingPlayerIds)||!unique(offer.incomingPlayerIds))return{valid:false,reason:"Both sides require unique player selections"};
 if(offer.outgoingPlayerIds.some(id=>offer.incomingPlayerIds.includes(id)))return{valid:false,reason:"A player cannot appear on both sides of a trade"};
 const now=Date.parse(state.now),expires=Date.parse(offer.expiresAt),submitted=Date.parse(offer.submittedAt);
 if(![now,expires,submitted].every(Number.isFinite)||expires<=now||submitted>now||expires<=submitted)return{valid:false,reason:"Trade dates are invalid or the offer has expired"};
 if(state.tradeLockedByFranchiseId?.[offer.fromFranchiseId]||state.tradeLockedByFranchiseId?.[offer.toFranchiseId])return{valid:false,reason:"Trading is locked for one of these franchises"};
 const from=state.playerIdsByFranchiseId[offer.fromFranchiseId]??[],to=state.playerIdsByFranchiseId[offer.toFranchiseId]??[];
 if(new Set(from).size!==from.length||new Set(to).size!==to.length)return{valid:false,reason:"Current roster contains duplicate ownership"};
 if(offer.outgoingPlayerIds.some(id=>!from.includes(id)))return{valid:false,reason:"An outgoing player is not owned by the offering franchise"};
 if(offer.incomingPlayerIds.some(id=>!to.includes(id)))return{valid:false,reason:"An incoming player is not owned by the receiving franchise"};
 if(from.some(id=>to.includes(id)))return{valid:false,reason:"Player ownership is duplicated across the two franchises"};
 const fromAfter=[...from.filter(id=>!offer.outgoingPlayerIds.includes(id)),...offer.incomingPlayerIds],toAfter=[...to.filter(id=>!offer.incomingPlayerIds.includes(id)),...offer.outgoingPlayerIds];
 const ids=[...fromAfter,...toAfter];if(ids.some(id=>!Number.isFinite(state.priceByPlayerId[id])||state.priceByPlayerId[id]<=0))return{valid:false,reason:"A trusted current price is unavailable for every rostered player"};
 const fromValue=fromAfter.reduce((sum,id)=>sum+state.priceByPlayerId[id],0),toValue=toAfter.reduce((sum,id)=>sum+state.priceByPlayerId[id],0),fromCap=state.salaryCapByFranchiseId[offer.fromFranchiseId],toCap=state.salaryCapByFranchiseId[offer.toFranchiseId];
 if(![fromCap,toCap].every(cap=>Number.isFinite(cap)&&cap>0))return{valid:false,reason:"Approved salary-cap configuration is unavailable"};
 if(fromValue>fromCap||toValue>toCap)return{valid:false,reason:"Trade would exceed a franchise salary cap"};
 return{valid:true,fromTeamValueAfter:fromValue,toTeamValueAfter:toValue};
}
