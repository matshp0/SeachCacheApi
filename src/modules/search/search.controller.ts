import {
  Controller,
  Get,
  Post,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SearchService } from './search.service';
import { CacheQueryDto } from './dto/CacheQuery.dto';
import { SearchQueryDto } from './dto/SearchQuery.dto';

@Controller('api')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('search')
  search(@Query() query: SearchQueryDto) {
    return this.searchService.search(query.q);
  }

  @Post('precache')
  @HttpCode(HttpStatus.NO_CONTENT)
  async precachePopularQueries() {
    await this.searchService.precachePopularQueries();
  }

  @Get('stats')
  async getStatistics(): Promise<any> {
    return this.searchService.getStatistics();
  }

  @Delete('cache')
  @HttpCode(HttpStatus.NO_CONTENT)
  async invalidateCache(@Query() query: CacheQueryDto) {
    await this.searchService.invalidateCache(query.q);
  }
}
