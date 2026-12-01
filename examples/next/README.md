# Next.js example

Reference application for the dimah-survey backend on Next.js.

SurveyJS renders the form and Creator. The app mounts fill and editor, stores
surveys in SQLite through Drizzle, and identifies the respondent with an
httpOnly cookie.

## Run

From the repository root:

```bash
pnpm example
```

Open [http://localhost:3000](http://localhost:3000). The app creates
`data/survey.db` and seeds a welcome survey.

## Routes

| Path                           | Demonstrates                                           |
| ------------------------------ | ------------------------------------------------------ |
| `/`                            | Published surveys; start or resume the open draft      |
| `/r/[responseId]`              | Partial save, submit, abandon, and reopen              |
| `/studio`                      | Survey creation, publish, archive, and status          |
| `/studio/[surveyId]`           | Creator autosave with explicit publish                 |
| `/studio/[surveyId]/responses` | Response summaries and the survey stored with each one |

Fill is mounted at `/api/survey`; editor is mounted separately at
`/api/admin/survey`.

> The Studio guard is intentionally open so the example runs without an auth
> provider. Protect the editor instance in a real application.

## Integration map

- `lib/survey.ts` — shared SQL store, fill/editor instances, and seed
- `lib/clients.ts` — browser clients with matching base paths
- `components/fill-survey.tsx` — response binding and stale-write UI
- `components/survey-designer.tsx` — Creator autosave and explicit publish
- `db/dimah-survey.ts` — tables written by `pnpm db:generate` (FumaDB)
- `lib/respondent.ts` — cookie-derived respondent identity

The tables are not written by hand. `scripts/dimah-survey.mts` runs the
`@dimah-survey/db` CLI, and `pnpm db:generate` writes `db/dimah-survey.ts`.
The server applies the `drizzle/` migrations on startup. After you upgrade
`@dimah-survey/db`, write the tables again and create the next migration:

```bash
pnpm --filter example-next db:generate
pnpm --filter example-next db:migration
```

The `one_open_draft` migration is custom SQL: FumaDB cannot generate a partial
index. Coming from an earlier version of this example, delete `data/survey.db`.

For the library integration, start with the
[quickstart](https://survey.dimah.dev/docs/quickstart).
