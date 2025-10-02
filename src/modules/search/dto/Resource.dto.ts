import { Expose } from 'class-transformer';

export class ResourceDto {
  @Expose()
  id: string;
}
