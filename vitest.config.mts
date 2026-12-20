import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Fechas deterministas: el journal opera en horario de Nueva York.
process.env.TZ = "America/New_York";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
