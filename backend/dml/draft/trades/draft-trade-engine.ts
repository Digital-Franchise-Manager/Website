import {validateDraftTrade,type DraftTradeOffer,type DraftTradeState} from "./draft-trade-validation.js";
export type DraftTradeConsent=Readonly<{fromParty:boolean;toParty:boolean}>;
export type DraftTradeCommitDecision=ReturnType<typeof validateDraftTrade>;
export function validateDraftTradeCommit(offer:DraftTradeOffer,state:DraftTradeState,consents:DraftTradeConsent):DraftTradeCommitDecision {
 if(!Number.isFinite(Date.parse(offer.submittedAt))||!Number.isFinite(Date.parse(offer.expiresAt))||!Number.isFinite(Date.parse(state.now)))return {valid:false,reason:"Trade dates are invalid"};
 if(Date.parse(offer.submittedAt)>Date.parse(state.now))return {valid:false,reason:"Trade submission cannot be in the future"};
 return validateDraftTrade(offer,state,consents);
}
