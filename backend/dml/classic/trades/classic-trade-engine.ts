import { validateClassicTrade, type ClassicTradeOffer, type ClassicTradeState } from "./classic-trade-validation";
export type ClassicTradeEvent = Readonly<{ eventId:string; idempotencyKey:string; leagueId:string; offerId:string; fromFranchiseId:string; toFranchiseId:string; outgoingPlayerIds:readonly string[]; incomingPlayerIds:readonly string[]; occurredAt:string }>;
export type ClassicTradeResult = Readonly<{status:"executed";event:ClassicTradeEvent;nextState:ClassicTradeState}|{status:"duplicate";event:ClassicTradeEvent;nextState:ClassicTradeState}|{status:"rejected";reason:string}>;
export function executeClassicTrade(command:{offer:ClassicTradeOffer;idempotencyKey:string;executedAt:string;consents:{fromParty:boolean;toParty:boolean}},state:ClassicTradeState,history:readonly ClassicTradeEvent[]):ClassicTradeResult{
 if(!command.idempotencyKey.trim()||!Number.isFinite(Date.parse(command.executedAt)))return{status:"rejected",reason:"A valid idempotency key and execution time are required"};
 const prior=history.find(e=>e.idempotencyKey===command.idempotencyKey);if(prior)return{status:"duplicate",event:prior,nextState:state};
 const decision=validateClassicTrade(command.offer,state,command.consents);if(!decision.valid)return{status:"rejected",reason:decision.reason};
 const event:ClassicTradeEvent={eventId:command.offer.offerId,idempotencyKey:command.idempotencyKey,leagueId:command.offer.leagueId,offerId:command.offer.offerId,fromFranchiseId:command.offer.fromFranchiseId,toFranchiseId:command.offer.toFranchiseId,outgoingPlayerIds:[...command.offer.outgoingPlayerIds],incomingPlayerIds:[...command.offer.incomingPlayerIds],occurredAt:command.executedAt};
 const from=state.playerIdsByFranchiseId[command.offer.fromFranchiseId]??[],to=state.playerIdsByFranchiseId[command.offer.toFranchiseId]??[];
 const nextState:ClassicTradeState={...state,playerIdsByFranchiseId:{...state.playerIdsByFranchiseId,[command.offer.fromFranchiseId]:[...from.filter(id=>!command.offer.outgoingPlayerIds.includes(id)),...command.offer.incomingPlayerIds],[command.offer.toFranchiseId]:[...to.filter(id=>!command.offer.incomingPlayerIds.includes(id)),...command.offer.outgoingPlayerIds]}};
 return{status:"executed",event,nextState};
}
