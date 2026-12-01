import { surveyStoreContract } from "@workspace/survey-store-contract";

import { openDrizzleStore, openKyselyStore } from "./test/sqlite";

surveyStoreContract("kysely + node:sqlite", openKyselyStore);
surveyStoreContract("drizzle + node:sqlite", openDrizzleStore);
