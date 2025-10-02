import { Module } from '@nestjs/common';
import { SearchModule } from './modules/search/search.module';
import { ConfigModule } from '@nestjs/config';
import configSchema from './modules/config/config.schema';
import config from './modules/config/config';

@Module({
  imports: [
    SearchModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
      validationSchema: configSchema,
    }),
  ],
})
export class AppModule {}
