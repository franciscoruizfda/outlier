/**
 * Copia los datos locales (PGlite en ./.data) a la base de la nube (DATABASE_URL).
 *
 *   1. Frená la app (npm run dev / npm start): PGlite admite un solo proceso.
 *   2. Poné DATABASE_URL en .env.local (o en el entorno).
 *   3. npm run pasar-a-la-nube
 *
 * Crea las tablas si faltan y copia clientes, materiales y entregas. Se puede correr
 * más de una vez: lo que ya está en la nube (mismo id) no se toca.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const raiz = process.cwd();
for (const archivo of [".env.local", ".env"]) {
  const p = path.join(raiz, archivo);
  if (!existsSync(p)) continue;
  for (const linea of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Falta DATABASE_URL. Pegala en .env.local (DATABASE_URL=postgresql://...) y volvé a correr.");
  process.exit(1);
}
const carpeta = path.join(raiz, ".data", "pglite");
if (!existsSync(carpeta)) {
  console.error("No hay datos locales en .data/pglite: no hay nada para copiar.");
  process.exit(1);
}

const local = new PGlite(carpeta);
const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {} });

try {
  await migrate(drizzle(sql), { migrationsFolder: path.join(raiz, "drizzle") });
  for (const tabla of ["clientes", "materiales", "entregas"]) {
    const { rows } = await local.query(`select * from ${tabla}`);
    let nuevas = 0;
    for (const fila of rows) {
      const valores = Object.fromEntries(
        Object.entries(fila).map(([k, v]) => [
          k,
          v instanceof Date ? v.toISOString() : v !== null && typeof v === "object" ? JSON.stringify(v) : v,
        ]),
      );
      const r = await sql`insert into ${sql(tabla)} ${sql(valores)} on conflict (id) do nothing`;
      nuevas += r.count;
    }
    console.log(`${tabla}: ${rows.length} locales, ${nuevas} copiadas, ${rows.length - nuevas} ya estaban.`);
  }
  console.log("Listo. Los datos locales quedan como estaban en .data.");
} catch (err) {
  console.error("No se pudo copiar:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await sql.end();
  await local.close();
}
