import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./db/dimah-survey.ts",
  out: "./drizzle",
});
