ALTER TABLE "clientes" ADD COLUMN "portal" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_portal_unique" UNIQUE("portal");