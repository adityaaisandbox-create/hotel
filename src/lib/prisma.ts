import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let prisma: PrismaClient;

if (true) {
  prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
      log: ['query', 'error', 'warn'],
    });
  globalForPrisma.prisma = prisma;
}

export { prisma };
export default prisma;