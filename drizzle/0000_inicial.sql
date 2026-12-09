CREATE TABLE "clientes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"modo" text NOT NULL,
	"foco" text NOT NULL,
	"nicho" text DEFAULT '' NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"canales" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entregas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cliente_id" uuid NOT NULL,
	"agente_id" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"estado" text NOT NULL,
	"indicaciones" text DEFAULT '' NOT NULL,
	"entrada" json,
	"salida" json,
	"error" text,
	"comentarios" text,
	"decidida_por" text,
	"modelo" text,
	"uso" jsonb,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	"decidida_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "materiales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cliente_id" uuid NOT NULL,
	"tipo" text NOT NULL,
	"titulo" text NOT NULL,
	"contenido" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "materiales" ADD CONSTRAINT "materiales_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE cascade ON UPDATE no action;