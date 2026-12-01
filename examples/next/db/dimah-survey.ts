import { sqliteTable, text, integer, uniqueIndex, index, foreignKey } from "drizzle-orm/sqlite-core"
import { sql, defineRelations } from "drizzle-orm"

export const survey = sqliteTable("dimah_survey", {
  id: text("id", { length: 255 }).primaryKey().notNull(),
  slug: text("slug", { length: 255 }).notNull(),
  status: text("status").notNull(),
  draftJson: text("draft_json", { mode: "json" }).notNull(),
  publishedVersionId: text("published_version_id", { length: 255 }),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }),
  settings: text("settings", { mode: "json" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`)
}, (table) => [
  uniqueIndex("dimah_survey_slug_unique").on(table.slug),
  index("dimah_survey_status_updated_at_idx").on(table.status, table.updatedAt)
])

export const surveyVersion = sqliteTable("dimah_survey_version", {
  id: text("id", { length: 255 }).primaryKey().notNull(),
  surveyId: text("survey_id", { length: 255 }).notNull(),
  definition: text("definition", { mode: "json" }).notNull(),
  contentHash: text("content_hash", { length: 64 }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`)
}, (table) => [
  foreignKey({
    columns: [table.surveyId],
    foreignColumns: [survey.id],
    name: "dimah_survey_version_survey_fk"
  }).onUpdate("restrict").onDelete("restrict"),
  uniqueIndex("dimah_survey_version_survey_hash").on(table.surveyId, table.contentHash),
  index("dimah_survey_version_survey_id_created_at_idx").on(table.surveyId, table.createdAt)
])

export const response = sqliteTable("dimah_response", {
  id: text("id", { length: 255 }).primaryKey().notNull(),
  surveyId: text("survey_id", { length: 255 }).notNull(),
  respondentId: text("respondent_id", { length: 255 }),
  status: text("status").notNull(),
  versionId: text("version_id", { length: 255 }).notNull(),
  data: text("data", { mode: "json" }).notNull(),
  submittedAt: integer("submitted_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`)
}, (table) => [
  foreignKey({
    columns: [table.surveyId],
    foreignColumns: [survey.id],
    name: "dimah_response_survey_fk"
  }).onUpdate("restrict").onDelete("restrict"),
  foreignKey({
    columns: [table.versionId],
    foreignColumns: [surveyVersion.id],
    name: "dimah_response_version_fk"
  }).onUpdate("restrict").onDelete("restrict"),
  index("dimah_response_survey_id_updated_at_idx").on(table.surveyId, table.updatedAt),
  index("dimah_response_respondent_lookup_idx").on(table.surveyId, table.respondentId, table.status)
])

export const private_dimah_survey_settings = sqliteTable("private_dimah_survey_settings", {
  key: text("key", { length: 255 }).primaryKey().notNull(),
  version: text("value").notNull().default("1.0.0")
})

export const relations = defineRelations({ survey, surveyVersion, response, private_dimah_survey_settings }, (r) => ({
  survey: {
    versions: r.many.surveyVersion({
      alias: "surveyVersion_survey"
    }),
    responses: r.many.response({
      alias: "response_survey"
    })
  },
  surveyVersion: {
    survey: r.one.survey({
      from: r.surveyVersion.surveyId,
      to: r.survey.id,
      alias: "surveyVersion_survey"
    }),
    responses: r.many.response({
      alias: "response_surveyVersion"
    })
  },
  response: {
    survey: r.one.survey({
      from: r.response.surveyId,
      to: r.survey.id,
      alias: "response_survey"
    }),
    version: r.one.surveyVersion({
      from: r.response.versionId,
      to: r.surveyVersion.id,
      alias: "response_surveyVersion"
    })
  }
}))