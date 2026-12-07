# Database and migrations

The [Prisma schema](../prisma/schema.prisma) defines the PostgreSQL models, relations, indexes and constraints. The [migration history](../prisma/migrations) also covers data that predates the current client models.

## Migrations and recovery

- For development, run `npm run db:migrate`. To apply committed migrations to an existing installation, run `npm run db:migrate:deploy`.
- Migrations retain the legacy `MemoryBlob` table because it can still contain uploaded file bytes. A schema diff can propose dropping it because the generated client has no model for it. Preserve those bytes when reviewing schema changes.
- Older browser training records with no identified owner stay in that browser. The app skips them during automatic migration, so a PostgreSQL backup does not include them. Recovery requires identifying the owner. There is no in-app recovery screen for these records.
- To validate fresh and upgrade paths, point `TEST_DATABASE_URL` at an empty local PostgreSQL database named `rowing_migration_test` and run `npm run test:migrations`. Its role needs permission to create the disposable upgrade database.
- For recovery, back up PostgreSQL and the configured file storage. The [account summary](account-summary-export.md) covers a subset of account data and has no restore operation.

## Reading and maintaining data

- The session list returns summary rows, stroke counts and a revision. A session detail request loads its ordered strokes. Session and insight revisions invalidate client caches after mutations.
- MocapSession holds the capture metadata and paths. PostgreSQL stores derived stroke metrics and faults. The [pose stream and video](adr/0001-pose-frame-stream-as-binary-blob.md) live in file or object storage.
- Protected routes check account ownership. Password changes invalidate existing sessions through the user's [session version](adr/0006-session-revocation.md). The active BYOK path saves the OpenAI key in the rower's browser settings. [AI Settings](user-guide/11-settings.md#ai-settings)
- `npm run admin:promote -- <email>` grants the administrator role to an existing account.
- `npx tsx scripts/backfill-consistency.ts` fills missing consistency scores from stored stroke power. If it fills any scores, it increments the session cache revision for every user who has at least one scored workout.
