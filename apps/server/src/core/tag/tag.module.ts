import { Module } from '@nestjs/common';
import { TagController } from './tag.controller';
import { TagService } from './services/tag.service';
import { TagRepo } from '@docmost/db/repos/tag/tag.repo';

@Module({
  controllers: [TagController],
  providers: [TagService, TagRepo],
  exports: [TagService, TagRepo],
})
export class TagModule {}
