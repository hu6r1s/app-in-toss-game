import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: ".next-vault",
  output: "export",
  outputFileTracingRoot: path.join(currentDir, "../.."),
};

export default nextConfig;
