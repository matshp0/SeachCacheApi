import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { setTimeout } from 'timers/promises';
import { ResourceDto } from './dto/Resource.dto';
import { CacheService } from 'src/data/cache.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SearchService {
  private readonly CACHE_TTL: number;
  constructor(
    private readonly cacheService: CacheService,
    private readonly configService: ConfigService,
  ) {
    this.CACHE_TTL = this.configService.get<number>('cacheTtl')!;
  }

  async search(query: string): Promise<ResourceDto> {
    const cachedResult = await this.cacheService.getCachedSearch(query);
    if (cachedResult) {
      return cachedResult;
    }
    const result = await this.getResource();
    await this.cacheService.cacheSearch(query, result, this.CACHE_TTL);
    return result;
  }

  async precachePopularQueries() {
    const popularQueries = await this.cacheService.getTopQueries();
    await Promise.all(
      popularQueries.map(async ({ query }) => {
        const cachedResult = await this.cacheService.getCachedSearch(query);
        if (!cachedResult) {
          await this.search(query);
        }
      }),
    );
  }

  async getStatistics(): Promise<any> {
    const topQueries = await this.cacheService.getTopQueries();
    return {
      topQueries,
    };
  }

  async invalidateCache(query: string): Promise<void> {
    await this.cacheService.deleteCachedSearch(query);
  }

  private async getResource() {
    await setTimeout(500);
    return { id: randomUUID() } as ResourceDto;
  }
}
