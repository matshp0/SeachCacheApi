import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';
import { ResourceDto } from 'src/modules/search/dto/Resource.dto';
import * as dayjs from 'dayjs';

const SEARCH_POPULAR = 'search:popular';
const SEARCH_CACHE = 'search:cache';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(private readonly redisService: RedisService) {}

  async getCachedSearch(query: string): Promise<ResourceDto | null> {
    try {
      await this.logSearch(query);
      const cacheKey = this.getCacheKey(query);
      const cached = await this.redisService.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as ResourceDto;
      }
      return null;
    } catch (error) {
      this.logger.error(
        `Error getting cached search for query: ${query}`,
        error,
      );
      return null;
    }
  }

  async cacheSearch(
    query: string,
    result: ResourceDto,
    ttl: number,
  ): Promise<void> {
    try {
      const cacheKey = this.getCacheKey(query);
      await this.redisService.setex(cacheKey, ttl, JSON.stringify(result));
    } catch (error) {
      this.logger.error(`Error caching search for query: ${query}`, error);
    }
  }

  async deleteCachedSearch(query: string): Promise<void> {
    try {
      const cacheKey = this.getCacheKey(query);
      await this.redisService.del(cacheKey);
    } catch (error) {
      this.logger.error(`Error deleting cache for query: ${query}`, error);
    }
  }

  private async logSearch(query: string): Promise<void> {
    try {
      const key = `${SEARCH_POPULAR}:${dayjs().format('YYYY-MM-DD-HH')}`;
      await this.redisService.zincrby(key, 1, query);
      await this.redisService.expire(key, 25 * 60 * 60);
    } catch (error) {
      this.logger.error(`Error logging search for query: ${query}`, error);
    }
  }

  async getTopQueries(limit = 10) {
    try {
      const now = dayjs();
      const last24Keys: string[] = [];
      for (let i = 0; i < 24; i++) {
        last24Keys.push(
          `${SEARCH_POPULAR}:${now.subtract(i, 'hour').format('YYYY-MM-DD-HH')}`,
        );
      }
      const tempKey = `${SEARCH_POPULAR}:24h`;
      await this.redisService.zunionstore(
        tempKey,
        last24Keys.length,
        ...last24Keys,
        'AGGREGATE',
        'SUM',
      );
      const data = await this.redisService.zrevrange(
        tempKey,
        0,
        limit - 1,
        'WITHSCORES',
      );
      const result: { query: string; count: number }[] = [];
      for (let i = 0; i < data.length; i += 2) {
        result.push({ query: data[i], count: Number(data[i + 1]) });
      }
      return result;
    } catch (error) {
      this.logger.error('Error fetching top queries', error);
      return [];
    }
  }

  private getCacheKey(query: string): string {
    return `${SEARCH_CACHE}:${query}`;
  }
}
