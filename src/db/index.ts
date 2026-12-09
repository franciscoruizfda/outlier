import "server-only";
import path from "node:path";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";

/**
 * Base de datos:
 *  - Con DATABASE_URL (Neon u otro Postgres) usa ese servidor.
 *  - Sin DATABASE_URL usa PGlite (Postgres embebido) en ./.data, para desarrollar sin instalar nada.
 * Las migraciones de ./drizzle se aplican solas al arrancar.
 */
async function crear(): Promise<PgliteDatabase<typeof schema>> {
  const carpetaMigraciones = path.join(process.cwd(), "drizzle");
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const db = drizzle(postgres(url, { prepare: false, max: 5, onnotice: () => {} }), { schema });
    await migrate(db, { migrationsFolder: carpetaMigraciones });
    // Misma API de consultas que PGlite: se tipa como una sola para el resto de la app.
    return db as unknown as PgliteDatabase<typeof schema>;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdirSync } = await import("node:fs");
  const carpeta = path.join(process.cwd(), ".data");
  mkdirSync(carpeta, { recursive: true });
  const db = drizzle(new PGlite(path.join(carpeta, "pglite")), { schema });
  await migrate(db, { migrationsFolder: carpetaMigraciones });
  return db;
}

type DB = PgliteDatabase<typeof schema>;
const g = globalThis as unknown as { __outlierDb?: Promise<DB> };

export function db(): Promise<DB> {
  g.__outlierDb ??= crear();
  return g.__outlierDb;
}

export { schema };
