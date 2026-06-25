import type { Config } from "drizzle-kit";
import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});

const TURSO_DATABASE_URL = process.env.TURSO_DATABASE_URL;
const isLocal = !TURSO_DATABASE_URL;

export default {
  schema: "./db/schema.ts",
  out: "./db/drizzle",
  dialect: isLocal ? "sqlite" : "turso",
  dbCredentials: isLocal
    ? { url: "file:local.db" }
    : {
        url: TURSO_DATABASE_URL as string,
        authToken: process.env.TURSO_AUTH_TOKEN as string,
      },
} satisfies Config;