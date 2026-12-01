/**
 * The FumaDB Kysely adapter. `migrate(client)` creates the tables through it:
 * `DimahSurveyDB.client(kyselyAdapter({ db, provider: "postgresql" }))`.
 */
export { kyselyAdapter } from "fumadb/adapters/kysely";
export type { KyselyConfig } from "fumadb";
