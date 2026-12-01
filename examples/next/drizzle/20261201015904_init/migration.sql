CREATE TABLE `private_dimah_survey_settings` (
	`key` text(255) PRIMARY KEY,
	`value` text DEFAULT '1.0.0' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `dimah_response` (
	`id` text(255) PRIMARY KEY,
	`survey_id` text(255) NOT NULL,
	`respondent_id` text(255),
	`status` text NOT NULL,
	`version_id` text(255) NOT NULL,
	`data` text NOT NULL,
	`submitted_at` integer,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `dimah_response_survey_fk` FOREIGN KEY (`survey_id`) REFERENCES `dimah_survey`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT,
	CONSTRAINT `dimah_response_version_fk` FOREIGN KEY (`version_id`) REFERENCES `dimah_survey_version`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT
);
--> statement-breakpoint
CREATE TABLE `dimah_survey` (
	`id` text(255) PRIMARY KEY,
	`slug` text(255) NOT NULL,
	`status` text NOT NULL,
	`draft_json` text NOT NULL,
	`published_version_id` text(255),
	`published_at` integer,
	`settings` text NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `dimah_survey_version` (
	`id` text(255) PRIMARY KEY,
	`survey_id` text(255) NOT NULL,
	`definition` text NOT NULL,
	`content_hash` text(64) NOT NULL,
	`created_at` integer DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer)) NOT NULL,
	CONSTRAINT `dimah_survey_version_survey_fk` FOREIGN KEY (`survey_id`) REFERENCES `dimah_survey`(`id`) ON UPDATE RESTRICT ON DELETE RESTRICT
);
--> statement-breakpoint
CREATE INDEX `dimah_response_survey_id_updated_at_idx` ON `dimah_response` (`survey_id`,`updated_at`);--> statement-breakpoint
CREATE INDEX `dimah_response_respondent_lookup_idx` ON `dimah_response` (`survey_id`,`respondent_id`,`status`);--> statement-breakpoint
CREATE UNIQUE INDEX `dimah_survey_slug_unique` ON `dimah_survey` (`slug`);--> statement-breakpoint
CREATE INDEX `dimah_survey_status_updated_at_idx` ON `dimah_survey` (`status`,`updated_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `dimah_survey_version_survey_hash` ON `dimah_survey_version` (`survey_id`,`content_hash`);--> statement-breakpoint
CREATE INDEX `dimah_survey_version_survey_id_created_at_idx` ON `dimah_survey_version` (`survey_id`,`created_at`);