import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/prisma/client';
import type { Env } from '../config/env.validation';
import { postgresAdapter } from './prisma-adapter';

// One Prisma client per app. Prisma 7 talks to Postgres through a driver
// adapter; the connection opens lazily on the first query.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService<Env, true>) {
    super({
      adapter: postgresAdapter(config.get('DATABASE_URL', { infer: true })),
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
