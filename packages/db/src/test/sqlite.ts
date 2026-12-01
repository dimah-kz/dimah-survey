import { DatabaseSync, type SQLInputValue } from "node:sqlite";

import { drizzle } from "drizzle-orm/node-sqlite";
import { Kysely, SqliteDialect, type SqliteDatabase } from "kysely";

import { drizzleAdapter } from "../adapters/drizzle";
import { kyselyAdapter } from "../adapters/kysely";
import { DimahSurveyDB, db, migrate } from "../index";
import { importDrizzleSchema } from "./generated-schema";

/**
 * The one statement FumaDB cannot generate: one open draft per survey and
 * identified respondent. The docs tell apps to add it to their migrations.
 */
export const OPEN_DRAFT_INDEX_SQL = `
create unique index dimah_response_one_open_draft
  on dimah_response (survey_id, respondent_id)
  where status = 'draft' and respondent_id is not null;
`;

/** Kysely's SQLite driver over Node's built-in `node:sqlite`. */
function nodeSqlite(database: DatabaseSync): SqliteDatabase {
  return {
    close: () => {
      database.close();
    },
    prepare(sql) {
      const statement = database.prepare(sql);
      const bind = (parameters: readonly unknown[]) =>
        parameters as SQLInputValue[];
      return {
        reader: statement.columns().length > 0,
        all: (parameters) => statement.all(...bind(parameters)),
        run: (parameters) => statement.run(...bind(parameters)),
        iterate: (parameters) => statement.iterate(...bind(parameters)),
      };
    },
  };
}

/** An in-memory database with the tables `migrate()` creates. */
export async function openMigratedSqlite() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("pragma foreign_keys = on;");
  const kysely = new Kysely({
    dialect: new SqliteDialect({ database: nodeSqlite(sqlite) }),
  });
  const client = DimahSurveyDB.client(
    kyselyAdapter({ db: kysely, provider: "sqlite" }),
  );
  await migrate(client);
  sqlite.exec(OPEN_DRAFT_INDEX_SQL);
  return { sqlite, kysely, client };
}

export async function openKyselyStore() {
  const { client } = await openMigratedSqlite();
  return db(client);
}

/** The Drizzle adapter over the schema `runCli` → `generate` writes. */
export async function openDrizzleStore() {
  const { sqlite } = await openMigratedSqlite();
  const { relations } = await importDrizzleSchema("sqlite");
  const database = drizzle({ client: sqlite, relations });
  return db(
    DimahSurveyDB.client(drizzleAdapter({ db: database, provider: "sqlite" })),
  );
}
