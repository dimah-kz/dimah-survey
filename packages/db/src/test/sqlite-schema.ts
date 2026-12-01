const nowMs = "(cast((julianday('now') - 2440587.5)*86400000 as integer))";

/**
 * SQLite shape of schema v1 as FumaDB 0.9 generates it: JSON as text and
 * timestamps as epoch milliseconds. It adds what FumaDB cannot express: the
 * status checks and the partial open-draft index.
 */
export const sqliteSchemaSql = `
create table dimah_survey (
  id text primary key not null,
  slug text not null,
  status text not null,
  draft_json text not null,
  published_version_id text,
  published_at integer,
  settings text not null,
  created_at integer not null default ${nowMs},
  updated_at integer not null default ${nowMs},
  constraint dimah_survey_status_check check (status in ('draft', 'active', 'archived'))
);
create unique index dimah_survey_slug_unique on dimah_survey (slug);
create index dimah_survey_status_updated_at_idx on dimah_survey (status, updated_at);
create table dimah_survey_version (
  id text primary key not null,
  survey_id text not null,
  definition text not null,
  content_hash text not null,
  created_at integer not null default ${nowMs},
  constraint dimah_survey_version_survey_fk foreign key (survey_id) references dimah_survey (id) on update restrict on delete restrict
);
create unique index dimah_survey_version_survey_hash
  on dimah_survey_version (survey_id, content_hash);
create index dimah_survey_version_survey_id_created_at_idx
  on dimah_survey_version (survey_id, created_at);
create table dimah_response (
  id text primary key not null,
  survey_id text not null,
  respondent_id text,
  status text not null,
  version_id text not null,
  data text not null,
  submitted_at integer,
  created_at integer not null default ${nowMs},
  updated_at integer not null default ${nowMs},
  constraint dimah_response_survey_fk foreign key (survey_id) references dimah_survey (id) on update restrict on delete restrict,
  constraint dimah_response_version_fk foreign key (version_id) references dimah_survey_version (id) on update restrict on delete restrict,
  constraint dimah_response_status_check check (status in ('draft', 'submitted', 'abandoned'))
);
create index dimah_response_survey_id_updated_at_idx on dimah_response (survey_id, updated_at);
create index dimah_response_respondent_lookup_idx on dimah_response (survey_id, respondent_id, status);
create unique index dimah_response_one_open_draft on dimah_response (survey_id, respondent_id)
  where status = 'draft' and respondent_id is not null;
create table private_dimah_survey_settings (
  key text primary key not null,
  value text not null default '1.0.0'
);
`;
