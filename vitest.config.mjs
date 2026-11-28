import path from "node:path";
import { defineConfig } from "vitest/config";

const root = process.cwd();

export default defineConfig({
  test: {
    include: ["src/**/*.test.{js,mjs}"],
    environment: "node",
  },
  resolve: {
    alias: {
      "server-only": path.resolve(root, "tests/mocks/server-only.js"),
      "next/cache": path.resolve(root, "tests/mocks/next-cache.js"),
      "@": path.resolve(root, "src"),
    },
  },
});