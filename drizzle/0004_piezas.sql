CREATE TABLE "comentarios_pieza" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pieza_id" uuid NOT NULL,
	"autor" text NOT NULL,
	"de_cliente" boolean DEFAULT false NOT NULL,
	"visible_cliente" boolean DEFAULT false NOT NULL,
	"tipo" text DEFAULT 'comentario' NOT NULL,
	"texto" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "piezas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cliente_id" uuid NOT NULL,
	"titulo" text NOT NULL,
	"formato" text NOT NULL,
	"plataforma" text DEFAULT '' NOT NULL,
	"estado" text DEFAULT 'guion' NOT NULL,
	"guion" jsonb,
	"origen_entrega_id" uuid,
	"origen_indice" integer,
	"links" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizada_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "comentarios_pieza" ADD CONSTRAINT "comentarios_pieza_pieza_id_piezas_id_fk" FOREIGN KEY ("pieza_id") REFERENCES "public"."piezas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "piezas" ADD CONSTRAINT "piezas_cliente_id_clientes_id_fk" FOREIGN KEY ("cliente_id") REFERENCES "public"."clientes"("id") ON DELETE cascade ON UPDATE no action;