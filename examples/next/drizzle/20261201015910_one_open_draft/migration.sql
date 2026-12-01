-- One open draft per survey and identified respondent. FumaDB cannot generate
-- a partial index, so this is a custom migration. Anonymous rows
-- (respondent_id is null) are not covered.
CREATE UNIQUE INDEX `dimah_response_one_open_draft` ON `dimah_response` (`survey_id`,`respondent_id`) WHERE `status` = 'draft' AND `respondent_id` IS NOT NULL;
