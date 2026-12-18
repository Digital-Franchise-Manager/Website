import type{CanonicalPlayer,ExternalPlayerMapping}from"./player.types.js";import type{PlayerCatalogueSnapshot}from"./player.catalogue.js";
export interface PlayerRegistryReader{getCatalogue(asOf:string):Promise<PlayerCatalogueSnapshot>;getPlayer(playerId:string,asOf:string):Promise<CanonicalPlayer|null>;getMappings(providerCode:string,externalPlayerId:string,asOf:string):Promise<readonly ExternalPlayerMapping[]>}
export interface PlayerRegistryWriter{replaceCatalogue(snapshot:PlayerCatalogueSnapshot,idempotencyKey:string):Promise<{readonly revision:string;readonly inserted:number}>}
export function assertIdempotencyKey(v:string):void{if(!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/.test(v))throw new TypeError("Invalid idempotency key")}
