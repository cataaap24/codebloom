import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

/**
 * The browser bundle may import server/routers.ts (the static build runs it
 * locally). Its `./db` talks to MySQL, so in the browser it is swapped for
 * the localStorage implementation. The Node server never goes through Vite.
 */
function browserDb(): Plugin {
  const routers = path.resolve(import.meta.dirname, "server", "routers.ts");
  return {
    name: "codebloom-browser-db",
    enforce: "pre",
    resolveId(source, importer) {
      if (source === "./db" && importer && path.resolve(importer) === routers) {
        return path.resolve(import.meta.dirname, "client", "src", "lib", "localDb.ts");
      }
    },
  };
}

export default defineConfig({
  plugins: [browserDb(), react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
