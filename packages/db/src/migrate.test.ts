import { describe, expect, it } from "vitest";

import { DB_SCHEMA_VERSION } from "./fuma-db";
import { migrate } from "./migrate";
import { openMigratedSqlite } from "./test/sqlite";

describe("migrate", () => {
  it("creates the tables and records the schema version", async () => {
    const { sqlite, client } = await openMigratedSqlite();
    expect(await client.version()).toBe(DB_SCHEMA_VERSION);
    const tables = sqlite
      .prepare("select name from sqlite_master where type = 'table'")
      .all()
      .map((row) => row.name);
    expect(tables).toEqual(
      expect.arrayContaining([
        "dimah_survey",
        "dimah_survey_version",
        "dimah_response",
      ]),
    );
  });

  it("does nothing on a database already at the current version", async () => {
    const { client } = await openMigratedSqlite();
    await expect(migrate(client)).resolves.toBeUndefined();
  });

  it("refuses a database at another version", async () => {
    const { sqlite, client } = await openMigratedSqlite();
    sqlite.exec("update private_dimah_survey_settings set value = '0.0.1'");
    await expect(migrate(client)).rejects.toThrow(
      /does not upgrade|schema 0\.0\.1/,
    );
  });
});
