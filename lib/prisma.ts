import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});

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