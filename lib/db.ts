import { PrismaClient } from "@prisma/client";
const shared = globalThis as typeof globalThis & { lingoDB?: PrismaClient };
export const db = (shared.lingoDB ??= new PrismaClient());
