import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL!;

// Neon's adapter talks to Neon over WebSockets, so it can't reach a plain local
// Postgres (e.g. the Docker container from docker-compose.yml). Use the regular
// pg driver for local databases so the app also works offline.
const isLocalDb = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);

const adapter = isLocalDb
  ? new PrismaPg({ connectionString })
  : new PrismaNeon({ connectionString });

// In development the client is cached on globalThis so hot reloads don't open new
// connections. After `prisma generate` the PrismaClient class is a new one, so a
// cached instance of the old class is replaced instead of reused (otherwise new
// models/fields are missing until the dev server is restarted).
const cachedPrisma =
  globalForPrisma.prisma instanceof PrismaClient ? globalForPrisma.prisma : undefined;

export const prisma =
  cachedPrisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}