import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TagService } from './services/tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { AddTagsToPageDto } from './dto/add-tags-to-page.dto';
import { AuthUser } from '../../common/decorators/auth-user.decorator';
import { AuthWorkspace } from '../../common/decorators/auth-workspace.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { User, Workspace } from '@docmost/db/types/entity.types';
import { PaginationOptions } from '@docmost/db/pagination/pagination-options';

@UseGuards(JwtAuthGuard)
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createTagDto: CreateTagDto,
    @AuthUser() user: User,
    @AuthWorkspace() workspace: Workspace,
  ) {
    return this.tagService.create(user.id, workspace.id, createTagDto);
  }

  @HttpCode(HttpStatus.OK)
  @Get()
  async findAll(
    @AuthWorkspace() workspace: Workspace,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = new PaginationOptions();
    pagination.page = page || 1;
    pagination.limit = limit || 50;

    return this.tagService.findByWorkspace(workspace.id, pagination);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.tagService.findById(id);
  }

  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateTagDto: UpdateTagDto) {
    return this.tagService.update(id, updateTagDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.tagService.delete(id);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id/usage')
  async getUsageCount(@Param('id') id: string) {
    const count = await this.tagService.getTagUsageCount(id);
    return { count };
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id/pages')
  async getPagesByTag(@Param('id') id: string) {
    const pageIds = await this.tagService.getPagesByTag(id);
    return { pageIds };
  }

  // 页面标签相关端点
  @HttpCode(HttpStatus.OK)
  @Get('page/:pageId')
  async getPageTags(@Param('pageId') pageId: string) {
    return this.tagService.getPageTags(pageId);
  }

  @HttpCode(HttpStatus.CREATED)
  @Post('page/:pageId/add/:tagId')
  async addTagToPage(
    @Param('pageId') pageId: string,
    @Param('tagId') tagId: string,
  ) {
    await this.tagService.addTagToPage(pageId, tagId);
    return { message: 'Tag added to page successfully' };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('page/:pageId/remove/:tagId')
  async removeTagFromPage(
    @Param('pageId') pageId: string,
    @Param('tagId') tagId: string,
  ) {
    await this.tagService.removeTagFromPage(pageId, tagId);
  }

  @HttpCode(HttpStatus.OK)
  @Post('page/:pageId/set')
  async setPageTags(
    @Param('pageId') pageId: string,
    @Body() addTagsDto: AddTagsToPageDto,
  ) {
    await this.tagService.setPageTags(pageId, addTagsDto.tagIds);
    return { message: 'Page tags updated successfully' };
  }
}
