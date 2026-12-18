# DRL historical player statistics and ingestion pipeline

## Purpose and ownership

The ingestion pipeline is a shared DRL service. It prepares canonical player-match statistics for the shared Points Engine. Classic and Draft consume the same normalised statistics and score results; the pipeline does not own mode-specific rosters, leagues, pricing or Draft operations.

## Pipeline stages

1. Validate the snapshot envelope and each provider record.
2. Resolve the provider's external player ID to a canonical DFM player ID using an effective-dated mapping.
3. Resolve the provider event name to a canonical scoring event code using an explicit effective-dated mapping.
4. Detect duplicate provider record IDs. If no stable source ID exists, use a deterministic record fingerprint and quarantine exact duplicates.
5. Emit accepted canonical statistic rows and a quarantine collection with explicit reasons.
6. Associate the output with an immutable snapshot ID, revision, capture timestamp, publication status and optional superseded snapshot ID.

## Provider independence

Provider event names and player identifiers are data supplied by an approved adapter/mapping registry. The normaliser does not guess aliases, silently map unknown event names, fetch provider data, or assume permission to use a provider feed. No provider integration or external data source is included in this implementation.

## Historical preservation and corrections

The pipeline is pure and does not write to storage. A caller must persist each accepted snapshot as an immutable record. Corrections are represented by a new snapshot ID and incremented revision with `supersedesSnapshotId` referencing the prior snapshot. Historical snapshots must not be overwritten. The pipeline validates revision shape but the durable repository must enforce monotonic revisions and valid parent relationships.

## Data quality

- Unknown player mappings, ambiguous player mappings, unknown event mappings, ambiguous event mappings, invalid records and duplicate rows are quarantined.
- A provider event mapping must be explicit and effective at the record's occurrence time (or snapshot capture time when no occurrence time is supplied).
- Mapping conflicts across overlapping effective periods must be resolved before activation.
- Source IDs are provider-scoped in the pipeline invocation; ingestion batches should be partitioned by provider and match.
- No statistic is silently converted to zero.

## Publication and downstream scoring

The snapshot carries provisional/final state from the trusted ingestion caller. The pipeline does not determine provider finality. Accepted rows are compatible with the shared Points Engine's canonical event code, quantity and optional source record ID inputs. Scoring and publication are separate steps.

## Activation boundary

This implementation contains no database persistence, Supabase writes, API endpoint, scheduled job, provider credentials or Cloudflare Worker. Historical data must come from an authorised source with confirmed permitted use. All current tests use synthetic fixtures and do not represent real player or match history.
