CREATE TABLE `analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`instanceId` int,
	`date` timestamp NOT NULL,
	`messagesSent` int DEFAULT 0,
	`messagesReceived` int DEFAULT 0,
	`campaignsSent` int DEFAULT 0,
	`campaignsFailed` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `api_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`token` varchar(255) NOT NULL,
	`name` varchar(255),
	`lastUsedAt` timestamp,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `api_tokens_token_unique` UNIQUE(`token`),
	CONSTRAINT `idx_token` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `auto_responses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`instanceId` int NOT NULL,
	`keyword` varchar(255) NOT NULL,
	`response` longtext NOT NULL,
	`isActive` boolean DEFAULT true,
	`matchType` enum('exact','contains','startsWith') NOT NULL DEFAULT 'contains',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `auto_responses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaign_recipients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`contactId` int NOT NULL,
	`status` enum('pending','sent','failed','delivered','read') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `campaign_recipients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`instanceId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`templateId` int,
	`status` enum('draft','scheduled','running','paused','completed','failed') NOT NULL DEFAULT 'draft',
	`scheduledAt` timestamp,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`totalRecipients` int DEFAULT 0,
	`sentCount` int DEFAULT 0,
	`failedCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `campaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatbot_flows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`instanceId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`flowData` json,
	`isActive` boolean DEFAULT true,
	`startNodeId` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chatbot_flows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatbot_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`flowId` int NOT NULL,
	`contactPhoneNumber` varchar(20) NOT NULL,
	`currentNodeId` varchar(100),
	`sessionData` json,
	`status` enum('active','completed','abandoned') NOT NULL DEFAULT 'active',
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`lastActivityAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `chatbot_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contact_group_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`groupId` int NOT NULL,
	`contactId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contact_group_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contact_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`contactCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contact_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`email` varchar(320),
	`tags` json,
	`customFields` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contacts_id` PRIMARY KEY(`id`),
	CONSTRAINT `idx_phone_user` UNIQUE(`userId`,`phoneNumber`)
);
--> statement-breakpoint
CREATE TABLE `media_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileUrl` varchar(500) NOT NULL,
	`fileType` enum('image','video','document','audio','other') NOT NULL,
	`mimeType` varchar(100),
	`fileSize` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `message_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`content` longtext NOT NULL,
	`variables` json,
	`category` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `message_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`instanceId` int NOT NULL,
	`fromNumber` varchar(20) NOT NULL,
	`toNumber` varchar(20) NOT NULL,
	`content` longtext NOT NULL,
	`messageType` enum('text','image','video','document','audio','contact','location') NOT NULL DEFAULT 'text',
	`direction` enum('incoming','outgoing') NOT NULL,
	`status` enum('pending','sent','delivered','read','failed') NOT NULL DEFAULT 'pending',
	`mediaFileId` int,
	`campaignId` int,
	`whatsappMessageId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhook_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhookId` int NOT NULL,
	`event` varchar(100) NOT NULL,
	`payload` json,
	`statusCode` int,
	`response` longtext,
	`retryCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhook_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`url` varchar(500) NOT NULL,
	`events` json,
	`isActive` boolean DEFAULT true,
	`secret` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `whatsapp_instances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`instanceName` varchar(255) NOT NULL,
	`instanceId` varchar(255) NOT NULL,
	`phoneNumber` varchar(20),
	`status` enum('disconnected','connecting','connected','error') NOT NULL DEFAULT 'disconnected',
	`sessionData` longtext,
	`qrCode` longtext,
	`lastActivity` timestamp,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsapp_instances_id` PRIMARY KEY(`id`),
	CONSTRAINT `whatsapp_instances_instanceId_unique` UNIQUE(`instanceId`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
CREATE INDEX `idx_userId_analytics` ON `analytics` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_date_analytics` ON `analytics` (`date`);--> statement-breakpoint
CREATE INDEX `idx_userId_tokens` ON `api_tokens` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId_autoresponse` ON `auto_responses` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_instanceId_autoresponse` ON `auto_responses` (`instanceId`);--> statement-breakpoint
CREATE INDEX `idx_campaignId` ON `campaign_recipients` (`campaignId`);--> statement-breakpoint
CREATE INDEX `idx_status_recipients` ON `campaign_recipients` (`status`);--> statement-breakpoint
CREATE INDEX `idx_userId_campaigns` ON `campaigns` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_status_campaigns` ON `campaigns` (`status`);--> statement-breakpoint
CREATE INDEX `idx_userId_flows` ON `chatbot_flows` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_instanceId_flows` ON `chatbot_flows` (`instanceId`);--> statement-breakpoint
CREATE INDEX `idx_flowId` ON `chatbot_sessions` (`flowId`);--> statement-breakpoint
CREATE INDEX `idx_phone_sessions` ON `chatbot_sessions` (`contactPhoneNumber`);--> statement-breakpoint
CREATE INDEX `idx_status_sessions` ON `chatbot_sessions` (`status`);--> statement-breakpoint
CREATE INDEX `idx_groupId` ON `contact_group_members` (`groupId`);--> statement-breakpoint
CREATE INDEX `idx_contactId` ON `contact_group_members` (`contactId`);--> statement-breakpoint
CREATE INDEX `idx_userId_groups` ON `contact_groups` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId_contacts` ON `contacts` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId_media` ON `media_files` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId_templates` ON `message_templates` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_instanceId_messages` ON `messages` (`instanceId`);--> statement-breakpoint
CREATE INDEX `idx_fromNumber` ON `messages` (`fromNumber`);--> statement-breakpoint
CREATE INDEX `idx_toNumber` ON `messages` (`toNumber`);--> statement-breakpoint
CREATE INDEX `idx_status_messages` ON `messages` (`status`);--> statement-breakpoint
CREATE INDEX `idx_direction` ON `messages` (`direction`);--> statement-breakpoint
CREATE INDEX `idx_webhookId` ON `webhook_logs` (`webhookId`);--> statement-breakpoint
CREATE INDEX `idx_userId_webhooks` ON `webhooks` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_userId` ON `whatsapp_instances` (`userId`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `whatsapp_instances` (`status`);