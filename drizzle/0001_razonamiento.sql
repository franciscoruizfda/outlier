ALTER TABLE "clientes" ADD COLUMN "razonamiento" text DEFAULT 'suscripcion' NOT NULL;--> statement-breakpoint
ALTER TABLE "entregas" ADD COLUMN "ejecutor" text DEFAULT 'api' NOT NULL;