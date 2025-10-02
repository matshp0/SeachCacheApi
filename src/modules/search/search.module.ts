import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { DataModule } from 'src/data/data.module';

@Module({
  controllers: [SearchController],
  providers: [SearchService],
  imports: [DataModule],
})
export class SearchModule {}
