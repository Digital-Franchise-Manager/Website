# DRL player registry and eligibility
## Authority
Canonical player IDs are stable internal identities. Provider IDs are effective-dated mappings; names alone are never sufficient for identity resolution. Every import batch records source, revision, capture time and effective time. A historical reference snapshot is not a live feed and must not be described as current authoritative data.
## Eligibility
Resolve position, club and availability against an explicit as-of timestamp. Missing or conflicting source records fail closed as unknown. Unknown is not eligible. Position results remain bounded by the existing DRL position catalogue and dual-position rules.
## Source approval
Import only from sources whose access rights and usage licence are verified. No scraping or external feed is presumed authorised. No approved live player feed is currently included in this repository.
