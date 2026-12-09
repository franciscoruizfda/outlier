import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite trae WASM y archivos propios: se carga desde node_modules en el servidor.
  serverExternalPackages: ["@electric-sql/pglite"],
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
