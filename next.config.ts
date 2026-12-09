import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite trae WASM y archivos propios: se carga desde node_modules en el servidor.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Las migraciones se leen del disco al arrancar: que viajen con la app publicada (Netlify, Vercel).
  outputFileTracingIncludes: {
    "/**": ["./drizzle/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
