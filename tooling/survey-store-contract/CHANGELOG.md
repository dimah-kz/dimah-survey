## @workspace/survey-store-contract@0.6.0

### Generate the tables in your app

`@dimah-survey/db` no longer ships ready-made schemas. The `@dimah-survey/db/schema/drizzle.ts`, `schema/tables.sql`, `schema/indexes.sql`, and `schema/schema.prisma` exports are removed. Write the tables into your application instead:

```ts
import { DimahSurveyDB } from "@dimah-survey/db";
import { drizzleAdapter } from "@dimah-survey/db/adapters/drizzle";
import { runCli } from "@dimah-survey/db/cli";

await runCli(
  DimahSurveyDB.client(drizzleAdapter({ db: undefined, provider: "sqlite" })),
);
```

`node scripts/dimah-survey.mts generate latest -o db/dimah-survey.ts` writes the Drizzle tables, or the Prisma models with `prismaAdapter`. Kysely apps call `migrate(client)`. `runCli`, `generateSchema`, `migrate`, `DB_SCHEMA_VERSION`, and the `@dimah-survey/db/adapters/*` entries are new. The package brings FumaDB: remove `fumadb` from your dependencies and import its adapters from `@dimah-survey/db/adapters/*`.

FumaDB now emits the unique constraints, foreign keys, and secondary indexes. It cannot emit the partial unique index `dimah_response_one_open_draft`, so add that statement from the Database page to your migration.

### Require FumaDB 0.9

The store takes its compare-and-swap result from `updateMany().forceReturning()`: a stale `expectedUpdatedAt` matches no row, so the write fails with `STALE_UPDATE` without reading the row back. Unique violations arrive as FumaDB's `UniqueConstraintError`, so `SLUG_TAKEN` and `OPEN_DRAFT` no longer depend on driver error text.

On SQLite, FumaDB 0.9 stores JSON as `text` and timestamps as epoch milliseconds, and names the settings table `private_dimah_survey_settings(key, value)`. Generate the tables again after you upgrade. A table that stored seconds keeps working, but its `updatedAt` tokens are only as precise as a second. To convert, multiply each timestamp below `1e11` by `1000` and `cast(... as text)` the JSON columns.

### Dependency updates

`better-call` 1.4.6, `@better-fetch/fetch` 1.3.3, `zod` 4.6.7, and `survey-core` 3.2.8 for development and tests. `kysely` and `@prisma/client` are optional peers.

## @workspace/survey-store-contract@0.5.0

### Publish each survey document once

Publishing stores an immutable version and points the survey at it. An unchanged document reuses that version. Each response keeps the version id it started with, and a full response list returns each of those versions once.

## @workspace/survey-store-contract@0.4.0

### Export the option types the docs render

`SurveyGuard`, `CreateSurveyClientOptions`, `UseSurveyResponseOptions`, and `UseSurveyDraftOptions` are public. Configuration, settings, store, list, and React binding fields document their defaults and write behavior in JSDoc.

## @workspace/survey-store-contract@0.3.0

### Export the option types the docs render

`SurveyGuard`, `CreateSurveyClientOptions`, `UseSurveyResponseOptions`, and `UseSurveyDraftOptions` are public. Configuration, settings, store, list, and React binding fields document their defaults and write behavior in JSDoc.

## @workspace/survey-store-contract@0.2.0

### Initial release

Publish an editable survey, freeze the definition each response starts with, save drafts, and validate submissions against that snapshot.

## @workspace/survey-store-contract@0.1.0

### Initial release

Publish an editable survey, freeze the definition each response starts with, save drafts, and validate submissions against that snapshot.
