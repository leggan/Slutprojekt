ALTER TABLE "availability" ADD COLUMN "created_at" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "availability" ADD COLUMN "updated_at" timestamp DEFAULT now();