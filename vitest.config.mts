import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolves the "@/" paths from tsconfig.json
  resolve: { tsconfigPaths: true },
  test: { environment: "happy-dom" },
});
