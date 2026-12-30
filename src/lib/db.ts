import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum diisi");
  // Koneksi ke Supabase dienkripsi; database lokal tidak perlu.
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(connectionString);
  const ssl = local ? undefined : { rejectUnauthorized: false };
  const adapter = new PrismaPg({
    connectionString,
    ssl,
    max: 3,
    // Supabase memutus koneksi yang diam; buang koneksi lama lebih cepat dari itu
    // supaya tidak muncul "Server has closed the connection".
    idleTimeoutMillis: 5000,
    connectionTimeoutMillis: 15000,
    keepAlive: true,
  });
  return new PrismaClient({ adapter });
}

export function db() {
  return (globalForPrisma.prisma ??= createClient());
}

/** Ulangi sekali bila koneksi lama ternyata sudah diputus server. */
export async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P1017" || code === "P1001" || code === "P2024") return run();
    throw error;
  }
}