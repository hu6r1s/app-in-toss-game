import { defineConfig } from "@apps-in-toss/web-framework/config";

const host = process.env.APPS_IN_TOSS_HOST ?? "localhost";
const port = Number(process.env.APPS_IN_TOSS_PORT ?? 3000);

export default defineConfig({
  appName: "palette-stack",
  brand: {
    displayName: "Pixel Gem Match",
    primaryColor: "#ff8d2f",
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
