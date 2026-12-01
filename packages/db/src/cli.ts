import { createCli } from "fumadb/cli";

import type { DimahSurveyDbClient } from "./store";

/*
 * FumaDB's `generateSchema`, so an app writes one file for several clients
 * from code, without depending on `fumadb` itself. The clients must share one
 * adapter.
 *
 *   const adapter = drizzleAdapter({ db: undefined, provider: "postgresql" });
 *   const { code } = generateSchema([DimahSurveyDB.client(adapter), other]);
 */
export { generateSchema } from "fumadb";

declare const __DIMAH_SURVEY_DB_VERSION__: string;

/**
 * Runs the FumaDB CLI for the `@dimah-survey/db` schema. `generate` writes
 * the Drizzle schema or Prisma models for the client's adapter, and with
 * Kysely, the SQL that creates the tables. `migrate` creates them with
 * Kysely; from code, call `migrate(client)` from `@dimah-survey/db`.
 *
 * Generating does not query the database, so the client can wrap an adapter
 * that has no connection yet.
 *
 * ```ts
 * // scripts/dimah-survey.mts
 * import { DimahSurveyDB } from "@dimah-survey/db";
 * import { drizzleAdapter } from "@dimah-survey/db/adapters/drizzle";
 * import { runCli } from "@dimah-survey/db/cli";
 *
 * await runCli(
 *   DimahSurveyDB.client(drizzleAdapter({ db: undefined, provider: "sqlite" })),
 * );
 * ```
 *
 * `node scripts/dimah-survey.mts generate latest -o db/dimah-survey.ts`
 *
 * @param argv - the command line, `process.argv` by default
 */
export function runCli(
  client: DimahSurveyDbClient,
  argv?: string[],
): Promise<void> {
  const { main } = createCli({
    db: client,
    command: "dimah-survey",
    description: "FumaDB CLI for @dimah-survey/db",
    version: __DIMAH_SURVEY_DB_VERSION__,
  });
  return main(argv);
}
