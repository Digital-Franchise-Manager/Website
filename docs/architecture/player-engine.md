# Player Engine

## Purpose and role
Maintains canonical DRL player identity for profiles, statistics, scoring, ratings and both competition modes.

## Operation
DFM player UUID is the internal key; provider code plus stable provider player ID is mapped over effective dates. Ambiguous or missing mappings are not guessed. Player active dates and provider mapping history are retained; inactive players remain addressable.

## Boundaries
Display names are not identity keys. Classic and Draft ownership remain separate. This engine does not connect to a provider or persist records.
