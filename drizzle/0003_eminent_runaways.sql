ALTER TABLE `chatbot_flows` MODIFY COLUMN `flowData` longtext;--> statement-breakpoint
ALTER TABLE `chatbot_sessions` MODIFY COLUMN `sessionData` longtext;--> statement-breakpoint
ALTER TABLE `webhook_logs` MODIFY COLUMN `payload` longtext;