import { IsString } from 'class-validator';

export class CacheQueryDto {
  @IsString()
  q: string;
}
