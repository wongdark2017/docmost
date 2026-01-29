import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TagRepo } from '@docmost/db/repos/tag/tag.repo';
import { Tag } from '@docmost/db/types/entity.types';
import { CreateTagDto } from '../dto/create-tag.dto';
import { UpdateTagDto } from '../dto/update-tag.dto';
import { PaginationOptions } from '@docmost/db/pagination/pagination-options';

@Injectable()
export class TagService {
  constructor(private tagRepo: TagRepo) {}

  async create(
    userId: string,
    workspaceId: string,
    createTagDto: CreateTagDto,
  ): Promise<Tag> {
    // 检查标签名称是否已存在
    const existingTag = await this.tagRepo.findByName(
      workspaceId,
      createTagDto.name,
    );

    if (existingTag) {
      throw new BadRequestException('Tag with this name already exists');
    }

    return this.tagRepo.insertTag({
      name: createTagDto.name,
      color: createTagDto.color,
      workspaceId,
      creatorId: userId,
    });
  }

  async findById(tagId: string): Promise<Tag> {
    const tag = await this.tagRepo.findById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }
    return tag;
  }

  async findByWorkspace(
    workspaceId: string,
    pagination?: PaginationOptions,
  ): Promise<Tag[] | any> {
    return this.tagRepo.findByWorkspace(workspaceId, pagination);
  }

  async update(tagId: string, updateTagDto: UpdateTagDto): Promise<Tag> {
    const tag = await this.tagRepo.findById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    // 如果更新名称，检查新名称是否已被使用
    if (updateTagDto.name && updateTagDto.name !== tag.name) {
      const existingTag = await this.tagRepo.findByName(
        tag.workspaceId,
        updateTagDto.name,
      );
      if (existingTag && existingTag.id !== tagId) {
        throw new BadRequestException('Tag with this name already exists');
      }
    }

    return this.tagRepo.updateTag(tagId, updateTagDto);
  }

  async delete(tagId: string): Promise<void> {
    const tag = await this.tagRepo.findById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    await this.tagRepo.deleteTag(tagId);
  }

  async getPageTags(pageId: string): Promise<Tag[]> {
    return this.tagRepo.getPageTags(pageId);
  }

  async addTagToPage(pageId: string, tagId: string): Promise<void> {
    const tag = await this.tagRepo.findById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    await this.tagRepo.addTagToPage(pageId, tagId);
  }

  async removeTagFromPage(pageId: string, tagId: string): Promise<void> {
    await this.tagRepo.removeTagFromPage(pageId, tagId);
  }

  async setPageTags(pageId: string, tagIds: string[]): Promise<void> {
    // 验证所有标签是否存在
    for (const tagId of tagIds) {
      const tag = await this.tagRepo.findById(tagId);
      if (!tag) {
        throw new NotFoundException(`Tag with id ${tagId} not found`);
      }
    }

    await this.tagRepo.setPageTags(pageId, tagIds);
  }

  async getTagUsageCount(tagId: string): Promise<number> {
    return this.tagRepo.getTagUsageCount(tagId);
  }

  async getPagesByTag(tagId: string): Promise<string[]> {
    const tag = await this.tagRepo.findById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return this.tagRepo.getPagesByTag(tagId);
  }
}
