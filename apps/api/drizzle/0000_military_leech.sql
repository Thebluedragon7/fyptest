CREATE TABLE `Admin` (
	`id` varchar(191) NOT NULL,
	`firstName` varchar(191) NOT NULL,
	`lastName` varchar(191) NOT NULL,
	`username` varchar(191) NOT NULL,
	`password` varchar(191) NOT NULL,
	`createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `Admin_id` PRIMARY KEY(`id`),
	CONSTRAINT `Admin_username_key` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `Car` (
	`id` varchar(191) NOT NULL,
	`name` varchar(191) NOT NULL,
	`model` varchar(191) NOT NULL,
	`image` varchar(191) NOT NULL,
	`humanId` varchar(191),
	`createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `Car_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `Human` (
	`id` varchar(191) NOT NULL,
	`name` varchar(191) NOT NULL,
	`age` int NOT NULL,
	`email` varchar(191) NOT NULL,
	`phone` varchar(191) NOT NULL,
	`verified` boolean NOT NULL DEFAULT false,
	`password` varchar(191) NOT NULL,
	`createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `Human_id` PRIMARY KEY(`id`),
	CONSTRAINT `Human_email_key` UNIQUE(`email`),
	CONSTRAINT `Human_phone_key` UNIQUE(`phone`)
);
--> statement-breakpoint
CREATE TABLE `Token` (
	`id` varchar(191) NOT NULL,
	`refreshToken` varchar(191) NOT NULL,
	`createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`humanId` varchar(191) NOT NULL,
	CONSTRAINT `Token_id` PRIMARY KEY(`id`),
	CONSTRAINT `Token_refreshToken_key` UNIQUE(`refreshToken`),
	CONSTRAINT `Token_humanId_key` UNIQUE(`humanId`)
);
--> statement-breakpoint
ALTER TABLE `Car` ADD CONSTRAINT `Car_humanId_fkey` FOREIGN KEY (`humanId`) REFERENCES `Human`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `Token` ADD CONSTRAINT `Token_humanId_fkey` FOREIGN KEY (`humanId`) REFERENCES `Human`(`id`) ON DELETE restrict ON UPDATE cascade;