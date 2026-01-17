ALTER TABLE `contacts` MODIFY COLUMN `tags` json;--> statement-breakpoint
ALTER TABLE `message_templates` MODIFY COLUMN `variables` json;--> statement-breakpoint
ALTER TABLE `webhooks` MODIFY COLUMN `events` json;