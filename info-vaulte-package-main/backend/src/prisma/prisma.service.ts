import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    if (!process.env.DATABASE_URL) return;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.$connect();
        this.logger.log('Connected to PostgreSQL database');
        return;
      } catch (err) {
        this.logger.warn(
          `Database connection attempt ${attempt}/3 failed: ${err instanceof Error ? err.message : String(err)}`
        );
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
