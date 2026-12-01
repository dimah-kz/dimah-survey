/**
 * The FumaDB CLI for `@dimah-survey/db`. `generate` writes the Drizzle tables
 * to `db/dimah-survey.ts`; it needs the dialect, not a connection.
 *
 *   pnpm db:generate
 */
import { DimahSurveyDB } from "@dimah-survey/db";
import { drizzleAdapter } from "@dimah-survey/db/adapters/drizzle";
import { runCli } from "@dimah-survey/db/cli";

await runCli(
  DimahSurveyDB.client(
    drizzleAdapter({ db: undefined as never, provider: "sqlite" }),
  ),
);
