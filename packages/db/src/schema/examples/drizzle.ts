/**
 * Reference copy for reading and pasting into the app.
 * Do not import this module from `@dimah-survey/db`. The app owns the tables
 * it migrates. Refresh them with the FumaDB CLI, then keep the two things
 * FumaDB cannot express: the `status` checks and the partial unique index.
 *
 * SQL tables are `dimah_survey`, `dimah_survey_version`, and `dimah_response`.
 * Keep the export names `survey`, `surveyVersion`, and `response`: those are
 * the ORM names `db()` looks up. FumaDB reads its own schema version from
 * `private_dimah_survey_settings`, so keep that export name too.
 */
import { defineRelations, sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const nowMs = sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`;

export const survey = sqliteTable(
  "dimah_survey",
  {
    id: text("id", { length: 255 }).primaryKey().notNull(),
    slug: text("slug", { length: 255 }).notNull(),
    status: text("status").notNull(),
    draftJson: text("draft_json", { mode: "json" }).notNull(),
    publishedVersionId: text("published_version_id", { length: 255 }),
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    settings: text("settings", { mode: "json" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [
    uniqueIndex("dimah_survey_slug_unique").on(table.slug),
    index("dimah_survey_status_updated_at_idx").on(
      table.status,
      table.updatedAt,
    ),
    check(
      "dimah_survey_status_check",
      sql`${table.status} in ('draft', 'active', 'archived')`,
    ),
  ],
);

export const surveyVersion = sqliteTable(
  "dimah_survey_version",
  {
    id: text("id", { length: 255 }).primaryKey().notNull(),
    surveyId: text("survey_id", { length: 255 }).notNull(),
    definition: text("definition", { mode: "json" }).notNull(),
    contentHash: text("content_hash", { length: 64 }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [
    foreignKey({
      columns: [table.surveyId],
      foreignColumns: [survey.id],
      name: "dimah_survey_version_survey_fk",
    })
      .onUpdate("restrict")
      .onDelete("restrict"),
    uniqueIndex("dimah_survey_version_survey_hash").on(
      table.surveyId,
      table.contentHash,
    ),
    index("dimah_survey_version_survey_id_created_at_idx").on(
      table.surveyId,
      table.createdAt,
    ),
  ],
);

export const response = sqliteTable(
  "dimah_response",
  {
    id: text("id", { length: 255 }).primaryKey().notNull(),
    surveyId: text("survey_id", { length: 255 }).notNull(),
    respondentId: text("respondent_id", { length: 255 }),
    status: text("status").notNull(),
    versionId: text("version_id", { length: 255 }).notNull(),
    data: text("data", { mode: "json" }).notNull(),
    submittedAt: integer("submitted_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(nowMs),
  },
  (table) => [
    foreignKey({
      columns: [table.surveyId],
      foreignColumns: [survey.id],
      name: "dimah_response_survey_fk",
    })
      .onUpdate("restrict")
      .onDelete("restrict"),
    foreignKey({
      columns: [table.versionId],
      foreignColumns: [surveyVersion.id],
      name: "dimah_response_version_fk",
    })
      .onUpdate("restrict")
      .onDelete("restrict"),
    index("dimah_response_survey_id_updated_at_idx").on(
      table.surveyId,
      table.updatedAt,
    ),
    index("dimah_response_respondent_lookup_idx").on(
      table.surveyId,
      table.respondentId,
      table.status,
    ),
    check(
      "dimah_response_status_check",
      sql`${table.status} in ('draft', 'submitted', 'abandoned')`,
    ),
    // One open draft per survey and identified respondent. Anonymous rows
    // (`respondent_id` is null) are not covered.
    uniqueIndex("dimah_response_one_open_draft")
      .on(table.surveyId, table.respondentId)
      .where(
        sql`${table.status} = 'draft' and ${table.respondentId} is not null`,
      ),
  ],
);

export const private_dimah_survey_settings = sqliteTable(
  "private_dimah_survey_settings",
  {
    key: text("key", { length: 255 }).primaryKey().notNull(),
    version: text("value").notNull().default("1.0.0"),
  },
);

export const relations = defineRelations(
  { survey, surveyVersion, response, private_dimah_survey_settings },
  (helpers) => ({
    survey: {
      versions: helpers.many.surveyVersion({
        from: helpers.survey.id,
        to: helpers.surveyVersion.surveyId,
      }),
      responses: helpers.many.response({
        from: helpers.survey.id,
        to: helpers.response.surveyId,
      }),
    },
    surveyVersion: {
      survey: helpers.one.survey({
        from: helpers.surveyVersion.surveyId,
        to: helpers.survey.id,
      }),
      responses: helpers.many.response({
        from: helpers.surveyVersion.id,
        to: helpers.response.versionId,
      }),
    },
    response: {
      survey: helpers.one.survey({
        from: helpers.response.surveyId,
        to: helpers.survey.id,
      }),
      version: helpers.one.surveyVersion({
        from: helpers.response.versionId,
        to: helpers.surveyVersion.id,
      }),
    },
  }),
);
