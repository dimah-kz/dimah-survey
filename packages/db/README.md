# @dimah-survey/db

SQL store for the [dimah-survey](https://survey.dimah.dev) backend.

Your application owns the database client, tables, and migrations. This
package supplies the FumaDB schema, the adapters, the CLI that writes the
tables into your app, and the store.

## Install

```bash
npm i @dimah-survey/db
```

The package brings FumaDB. Do not install `fumadb`. Published on npm, still
before `1.0.0`. A release may change the API.

## Create the store

```ts
import { DimahSurveyDB, db } from "@dimah-survey/db";

const database = db(DimahSurveyDB.client(adapter));
```

`adapter` is `drizzleAdapter`, `prismaAdapter`, or `kyselyAdapter` from
`@dimah-survey/db/adapters/drizzle`, `/prisma`, or `/kysely`. Pass the same
`database` to both audiences. The
[Database](https://survey.dimah.dev/docs/database) page has each ORM.

## Generate the tables

The package ships no ready-made tables. `runCli` from
`@dimah-survey/db/cli` writes them into your application. It does not
connect to the database, so the script needs only the dialect:

```ts
// scripts/dimah-survey.ts
import { DimahSurveyDB } from "@dimah-survey/db";
import { drizzleAdapter } from "@dimah-survey/db/adapters/drizzle";
import { runCli } from "@dimah-survey/db/cli";

await runCli(
  DimahSurveyDB.client(drizzleAdapter({ db: undefined, provider: "sqlite" })),
);
```

```bash
npx tsx scripts/dimah-survey.ts generate latest -o db/dimah-survey.ts
```

SQL tables are `dimah_survey`, `dimah_survey_version`, and `dimah_response`.
Keep the generated export names `survey`, `surveyVersion`, and `response`:
those are the keys `db()` queries. Run `generate` again after you upgrade
this package.

With Kysely, `migrate(client)` creates the tables on SQLite, PostgreSQL, and
MySQL. It does nothing on a database already at the current schema, and throws
on one at another version: this package does not upgrade a schema.

FumaDB cannot generate a partial index. Add the `dimah_response_one_open_draft`
statement from [Database](https://survey.dimah.dev/docs/database) to your
migration as the backstop for one open draft per survey and identified
respondent.

## Storage guarantees

- `draft_json`, the current `published_version_id`, and `settings` remain separate
- each distinct publish is one immutable `dimah_survey_version` row
- `version_id` is an insert-only pointer at the version a response started on
- compare-and-swap and collection policy checks happen inside writes: a stale
  `updatedAt` matches no row, so the update returns nothing
- summary lists omit response data; a full list returns each version once

## Documentation

- [Database](https://survey.dimah.dev/docs/database)
- [Package map](https://survey.dimah.dev/docs/packages)

## License

MIT
