import { defineConfig } from "@apps-in-toss/web-framework/config";

const host = process.env.APPS_IN_TOSS_HOST ?? "localhost";
const port = Number(process.env.APPS_IN_TOSS_PORT ?? 3001);

export default defineConfig({
  appName: "vault-breaker",
  brand: {
    displayName: "Vault Breaker",
    primaryColor: "#22d3b6",
    icon: "",
  },
  web: {
    host,
    port,
    commands: {
      dev: `next dev --hostname 0.0.0.0 --port ${port}`,
      build: "next build",
    },
  },
  permissions: [],
  outdir: "out",
  webViewProps: {
    type: "game",
  },
});
