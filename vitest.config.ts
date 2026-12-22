import { defineConfig } from "vitest/config";
import path from "path";

// Run tests in UTC like Vercel and GitHub Actions, so code that leans on the
// process timezone fails here too (forked workers inherit this).
process.env.TZ = "UTC";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
