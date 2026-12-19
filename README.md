# Digital Franchise Manager (DFM)

A mobile-first multi-sport franchise and competition management platform.

## Project status

The repository is in the M0 foundation stage. The current application is a responsive frontend shell with workspace entry points for Franchise HQ, Digital Rugby League, stadium management and account identity. The frontend includes a Supabase browser authentication foundation with session handling, email-confirmation gating, MFA assurance checks and private account-profile gating. These foundations do not establish that every protected operation is backed by a production API or that the platform is production-ready. Franchise operations, provider ingestion, competition persistence and full end-to-end security verification remain incomplete.

## Technology

- React 19
- TypeScript
- Vite
- Node.js 22.0.0+

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm run build
npm run test:engines
```

The DML engine test suite uses Node's built-in test runner and compiles the backend first. The original Vitest-based files under `tests/unit/dml/` are not part of this runner.

## Architecture

See [docs/architecture/repository-structure.md](docs/architecture/repository-structure.md) for the canonical domain boundaries and delivery sequence.

## Security and project constraints

- Never commit credentials, service-role keys, tokens or private provider data.
- Frontend code is not authoritative for permissions, scoring, prices or balances.
- Classic Cup and Draft Premiership have independent competition ownership and operations.
- Franchise treasury is separate from Classic fantasy Bank.
- Supabase schema changes require inspection, a migration proposal and Project Owner approval.
- Development and operation must remain within the approved $0 AUD budget, excluding authorised domain costs.
- NRL data ingestion remains blocked until a lawful, permitted $0 source is confirmed.
