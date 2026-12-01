import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { DB_SCHEMA_VERSION } from "./fuma-db";
import {
  drizzleSchemaCode,
  importDrizzleSchema,
  prismaSchemaCode,
} from "./test/generated-schema";

const EXAMPLE_SCHEMA = join(
  import.meta.dirname,
  "../../../examples/next/db/dimah-survey.ts",
);

describe("runCli generate", () => {
  it.each(["sqlite", "postgresql", "mysql"] as const)(
    "writes a Drizzle schema that loads on %s",
    async (provider) => {
      const schema = await importDrizzleSchema(provider);
      expect(Object.keys(schema).sort()).toEqual([
        "private_dimah_survey_settings",
        "relations",
        "response",
        "survey",
        "surveyVersion",
      ]);
      expect(drizzleSchemaCode(provider)).toContain(
        `.default("${DB_SCHEMA_VERSION}")`,
      );
    },
  );

  it("declares the constraints and indexes the store relies on", () => {
    for (const code of [
      drizzleSchemaCode("sqlite"),
      drizzleSchemaCode("postgresql"),
      drizzleSchemaCode("mysql"),
    ]) {
      for (const name of [
        "dimah_survey_slug_unique",
        "dimah_survey_status_updated_at_idx",
        "dimah_survey_version_survey_hash",
        "dimah_survey_version_survey_id_created_at_idx",
        "dimah_response_survey_id_updated_at_idx",
        "dimah_response_respondent_lookup_idx",
        "dimah_survey_version_survey_fk",
        "dimah_response_survey_fk",
        "dimah_response_version_fk",
      ]) {
        expect(code).toContain(`"${name}"`);
      }
    }
  });

  it("keeps the table names, ORM keys, and index names for Prisma", () => {
    const code = prismaSchemaCode("postgresql");
    expect(code).toContain('@@map("dimah_survey")');
    expect(code).toContain('@@map("dimah_survey_version")');
    expect(code).toContain('@@map("dimah_response")');
    expect(code).toContain('map: "dimah_survey_slug_unique"');
    expect(code).toContain('map: "dimah_response_respondent_lookup_idx"');
  });

  it("wrote the schema in examples/next", () => {
    // The checkout may use CRLF line endings; the generator writes LF.
    const example = readFileSync(EXAMPLE_SCHEMA, "utf8").replaceAll(
      "\r\n",
      "\n",
    );
    expect(example, "run `pnpm db:generate` in examples/next").toBe(
      drizzleSchemaCode("sqlite"),
    );
  });

  it("stays on schema version 1.0.0", () => {
    expect(DB_SCHEMA_VERSION).toBe("1.0.0");
  });
});
