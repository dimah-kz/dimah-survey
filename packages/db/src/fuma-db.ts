import { fumadb } from "fumadb";

import { v1 } from "./schema/v1";

/**
 * The `@dimah-survey/db` FumaDB library. Call `DimahSurveyDB.client(adapter)`
 * with an adapter from `@dimah-survey/db/adapters/*`.
 */
export const DimahSurveyDB = fumadb({
  namespace: "dimah_survey",
  schemas: [v1],
});

/** The schema version the store reads and writes. */
export const DB_SCHEMA_VERSION = v1.version;

export { v1 };
