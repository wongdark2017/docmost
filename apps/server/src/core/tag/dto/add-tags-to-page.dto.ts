import { IsArray, IsString } from 'class-validator';

export class AddTagsToPageDto {
  @IsArray()
  @IsString({ each: true })
  tagIds: string[];
}
