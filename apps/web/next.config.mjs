import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const require = createRequire(import.meta.url);
const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

// Load monorepo root .env before validating.
dotenv.config({ path: path.resolve(currentDir, "../../.env") });
const jiti = require("jiti")(currentFile);

// Run env validation at Next.js config load time (build/dev startup)
jiti("./src/env.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
