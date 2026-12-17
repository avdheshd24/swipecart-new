import { PrismaClient } from "@prisma/client";

// Safety net for local development: if .env is missing or has no DATABASE_URL,
// fall back to the bundled SQLite file (prisma/dev.db) instead of crashing.
if (!process.env.DATABASE_URL && process.env.NODE_ENV !== "production") {
  process.env.DATABASE_URL = "file:./dev.db";
  console.warn("[swipecart] DATABASE_URL not set — using local SQLite prisma/dev.db. Run `npm run setup` if the database is empty.");
}

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;
