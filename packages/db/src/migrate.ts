import { DB_SCHEMA_VERSION } from "./fuma-db";
import type { DimahSurveyDbClient } from "./store";

/**
 * Creates the tables this package reads, with their indexes, on an empty
 * database. It needs the Kysely adapter; with Drizzle or Prisma, generate the
 * schema with `runCli` from `@dimah-survey/db/cli` and apply it with your ORM.
 * It does nothing on a database already at {@link DB_SCHEMA_VERSION}, and
 * throws on a database at another version: this package does not upgrade one.
 *
 * ```ts
 * import { DimahSurveyDB, migrate } from "@dimah-survey/db";
 * import { kyselyAdapter } from "@dimah-survey/db/adapters/kysely";
 *
 * await migrate(
 *   DimahSurveyDB.client(kyselyAdapter({ db: kysely, provider: "postgresql" })),
 * );
 * ```
 */
export async function migrate(client: DimahSurveyDbClient): Promise<void> {
  let version: string | undefined;
  try {
    version = await client.version();
  } catch {
    version = undefined;
  }
  if (version === DB_SCHEMA_VERSION) return;
  if (version !== undefined) {
    throw new Error(
      `[dimah-survey/db] The database is at schema ${version}, which this package does not upgrade. Create schema ${DB_SCHEMA_VERSION} on a new database.`,
    );
  }
  await (await client.createMigrator().migrateToLatest()).execute();
}
