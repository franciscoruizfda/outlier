ALTER TABLE "entregas" ADD COLUMN "tipo" text DEFAULT 'entrega' NOT NULL;--> statement-breakpoint
ALTER TABLE "materiales" ADD COLUMN "agente_id" text;