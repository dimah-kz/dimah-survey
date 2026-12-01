/**
 * The FumaDB Drizzle adapter. Pass a Drizzle instance whose relations include
 * the tables `runCli` → `generate` writes:
 * `DimahSurveyDB.client(drizzleAdapter({ db, provider: "sqlite" }))`.
 */
export { drizzleAdapter, type DrizzleConfig } from "fumadb/adapters/drizzle";
