import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "careerhubbackend",
    compatibilityDate: "2026-12-08",
    entrypoint,
    env: {
      WORLD: bindings.text("World"),
      DATABASE_URL: bindings.text("DATABASE_URL"),
      JWT_SECRET: bindings.text("JWT_SECRET"),
      JWT_REFRESH_SECRET: bindings.text("JWT_REFRESH_SECRET"),
    },
  },
});
