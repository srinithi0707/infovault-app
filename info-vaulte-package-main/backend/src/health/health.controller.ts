import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    let database = 'disconnected';
    if (process.env.DATABASE_URL) {
      try {
        await this.prisma.$queryRaw`SELECT 1`;
        database = 'connected';
      } catch {
        database = 'error';
      }
    }
    return {
      status: database === 'connected' ? 'ok' : 'degraded',
      api: 'ok',
      database,
      environment: process.env.NODE_ENV || 'development',
      service: 'storemate-backend',
      timestamp: new Date().toISOString(),
    };
  }
}
