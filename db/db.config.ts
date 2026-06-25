import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { createClient } from "@libsql/client";

const TURSO_DATABASE_URL = process.env.TURSO_DATABASE_URL;
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;

// Use local SQLite file if Turso env vars not provided
const isLocal = !TURSO_DATABASE_URL;
const dbUrl = isLocal ? "file:local.db" : TURSO_DATABASE_URL;
const authToken = isLocal ? undefined : TURSO_AUTH_TOKEN;

export const db = createClient({
  url: dbUrl,
  authToken: authToken,
});