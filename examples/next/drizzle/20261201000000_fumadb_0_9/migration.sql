-- FumaDB 0.9 stores timestamps as epoch milliseconds and JSON as text, and
-- names the columns of its settings table `key` and `value`.
-- Rows written earlier hold epoch seconds and JSON blobs. A timestamp below
-- 1e11 is seconds; anything larger is already milliseconds.
-- `dimah_survey_version_survey_hash` is created by `rehashSurveyVersions`,
-- after the content hashes are canonical.
ALTER TABLE `private_dimah_survey_settings` RENAME COLUMN `id` TO `key`;
--> statement-breakpoint
ALTER TABLE `private_dimah_survey_settings` RENAME COLUMN `version` TO `value`;
--> statement-breakpoint
CREATE TABLE `dimah_survey_version_next` (
	`id` text(255) PRIMARY KEY NOT NULL,
	`survey_id` text(255) NOT NULL,
	`definition` text NOT NULL,
	`content_hash` text(64) NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `dimah_survey_version_survey_fk` FOREIGN KEY (`survey_id`) REFERENCES `dimah_survey`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT
);
--> statement-breakpoint
INSERT INTO `dimah_survey_version_next` (`id`, `survey_id`, `definition`, `content_hash`, `created_at`)
SELECT `id`, `survey_id`, cast(`definition` as text), `content_hash`,
	CASE WHEN `created_at` < 100000000000 THEN `created_at` * 1000 ELSE `created_at` END
FROM `dimah_survey_version`;
--> statement-breakpoint
DROP TABLE `dimah_survey_version`;
--> statement-breakpoint
ALTER TABLE `dimah_survey_version_next` RENAME TO `dimah_survey_version`;
--> statement-breakpoint
CREATE TABLE `dimah_response_next` (
	`id` text(255) PRIMARY KEY NOT NULL,
	`survey_id` text(255) NOT NULL,
	`respondent_id` text(255),
	`status` text NOT NULL,
	`version_id` text(255) NOT NULL,
	`data` text NOT NULL,
	`submitted_at` integer,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `dimah_response_survey_fk` FOREIGN KEY (`survey_id`) REFERENCES `dimah_survey`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT,
	CONSTRAINT `dimah_response_version_fk` FOREIGN KEY (`version_id`) REFERENCES `dimah_survey_version`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT,
	CONSTRAINT "dimah_response_status_check" CHECK("status" in ('draft', 'submitted', 'abandoned'))
);
--> statement-breakpoint
INSERT INTO `dimah_response_next` (`id`, `survey_id`, `respondent_id`, `status`, `version_id`, `data`, `submitted_at`, `created_at`, `updated_at`)
SELECT `id`, `survey_id`, `respondent_id`, `status`, `version_id`, cast(`data` as text),
	CASE WHEN `submitted_at` < 100000000000 THEN `submitted_at` * 1000 ELSE `submitted_at` END,
	CASE WHEN `created_at` < 100000000000 THEN `created_at` * 1000 ELSE `created_at` END,
	CASE WHEN `updated_at` < 100000000000 THEN `updated_at` * 1000 ELSE `updated_at` END
FROM `dimah_response`;
--> statement-breakpoint
DROP TABLE `dimah_response`;
--> statement-breakpoint
ALTER TABLE `dimah_response_next` RENAME TO `dimah_response`;
--> statement-breakpoint
CREATE TABLE `dimah_survey_next` (
	`id` text(255) PRIMARY KEY NOT NULL,
	`slug` text(255) NOT NULL,
	`status` text NOT NULL,
	`draft_json` text NOT NULL,
	`published_version_id` text(255),
	`published_at` integer,
	`settings` text NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT "dimah_survey_status_check" CHECK("status" in ('draft', 'active', 'archived'))
);
--> statement-breakpoint
INSERT INTO `dimah_survey_next` (`id`, `slug`, `status`, `draft_json`, `published_version_id`, `published_at`, `settings`, `created_at`, `updated_at`)
SELECT `id`, `slug`, `status`, cast(`draft_json` as text), `published_version_id`,
	CASE WHEN `published_at` < 100000000000 THEN `published_at` * 1000 ELSE `published_at` END,
	cast(`settings` as text),
	CASE WHEN `created_at` < 100000000000 THEN `created_at` * 1000 ELSE `created_at` END,
	CASE WHEN `updated_at` < 100000000000 THEN `updated_at` * 1000 ELSE `updated_at` END
FROM `dimah_survey`;
--> statement-breakpoint
DROP TABLE `dimah_survey`;
--> statement-breakpoint
ALTER TABLE `dimah_survey_next` RENAME TO `dimah_survey`;
--> statement-breakpoint
CREATE UNIQUE INDEX `dimah_survey_slug_unique` ON `dimah_survey` (`slug`);
--> statement-breakpoint
CREATE INDEX `dimah_survey_status_updated_at_idx` ON `dimah_survey` (`status`,`updated_at`);
--> statement-breakpoint
CREATE INDEX `dimah_survey_version_survey_id_created_at_idx` ON `dimah_survey_version` (`survey_id`,`created_at`);
--> statement-breakpoint
CREATE INDEX `dimah_response_survey_id_updated_at_idx` ON `dimah_response` (`survey_id`,`updated_at`);
--> statement-breakpoint
CREATE INDEX `dimah_response_respondent_lookup_idx` ON `dimah_response` (`survey_id`,`respondent_id`,`status`);
--> statement-breakpoint
CREATE UNIQUE INDEX `dimah_response_one_open_draft` ON `dimah_response` (`survey_id`,`respondent_id`) WHERE "dimah_response"."status" = 'draft' and "dimah_response"."respondent_id" is not null;
