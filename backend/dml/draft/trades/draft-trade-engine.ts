import {validateDraftTrade,type DraftTradeOffer,type DraftTradeState} from "./draft-trade-validation";
export type DraftTradeEvent=Readonly<{eventId:string;idempotencyKey:string;leagueId:string;offerId:string;fromFranchiseId:string;toFranchiseId:string;outgoingPlayerIds:readonly string[];incomingPlayerIds:readonly string[];occurredAt:string}>;
export function executeDraftTrade(input:{offer:DraftTradeOffer;state:DraftTradeState;consents:Readonly<{fromParty:boolean;toParty:boolean}>;idempotencyKey:string;eventId:string;history:readonly DraftTradeEvent[]}):
 |Readonly<{status:"executed";event:DraftTradeEvent;nextState:DraftTradeState}>
 |Readonly<{status:"duplicate";event:DraftTradeEvent;nextState:DraftTradeState}>
 |Readonly<{status:"rejected";reason:string}>{
 if(!input.idempotencyKey.trim()||!input.eventId.trim())return{status:"rejected",reason:"Trade event identity is incomplete"};
 const prior=input.history.find(e=>e.idempotencyKey===input.idempotencyKey);if(prior)return{status:"duplicate",event:prior,nextState:input.state};
 const decision=validateDraftTrade(input.offer,input.state,input.consents);if(!decision.valid)return{status:"rejected",reason:decision.reason};
 const event:DraftTradeEvent={eventId:input.eventId,idempotencyKey:input.idempotencyKey,leagueId:input.offer.leagueId,offerId:input.offer.offerId,fromFranchiseId:input.offer.fromFranchiseId,toFranchiseId:input.offer.toFranchiseId,outgoingPlayerIds:[...input.offer.outgoingPlayerIds],incomingPlayerIds:[...input.offer.incomingPlayerIds],occurredAt:input.state.now};
 const nextState:DraftTradeState={...input.state,currentOwnerByPlayerId:{...input.state.currentOwnerByPlayerId,...Object.fromEntries(input.offer.outgoingPlayerIds.map(id=>[id,input.offer.toFranchiseId])),...Object.fromEntries(input.offer.incomingPlayerIds.map(id=>[id,input.offer.fromFranchiseId]))}};
 return{status:"executed",event,nextState};
}
