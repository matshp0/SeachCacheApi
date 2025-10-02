import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
}

@Injectable()
export class RedisService extends Redis {
  constructor(private configService: ConfigService) {
    const redisConfig = configService.get<RedisConfig>('redis')!;
    super({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      db: redisConfig.db,
    });
  }
}
