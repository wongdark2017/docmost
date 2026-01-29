import api from '@/lib/api-client';
import {
  Tag,
  CreateTagDto,
  UpdateTagDto,
  AddTagsToPageDto,
  TagUsageResponse,
  TagPagesResponse,
  PaginatedTagsResponse,
} from '../types/tag.types';

export const tagService = {
  // 标签管理
  async getTags(page = 1, limit = 50): Promise<PaginatedTagsResponse> {
    const response = await api.get('/tags', {
      params: { page, limit },
    });
    return response.data;
  },

  async getTag(tagId: string): Promise<Tag> {
    const response = await api.get(`/tags/${tagId}`);
    return response.data;
  },

  async createTag(data: CreateTagDto): Promise<Tag> {
    const response = await api.post('/tags', data);
    return response.data;
  },

  async updateTag(tagId: string, data: UpdateTagDto): Promise<Tag> {
    const response = await api.put(`/tags/${tagId}`, data);
    return response.data;
  },

  async deleteTag(tagId: string): Promise<void> {
    await api.delete(`/tags/${tagId}`);
  },

  async getTagUsage(tagId: string): Promise<TagUsageResponse> {
    const response = await api.get(`/tags/${tagId}/usage`);
    return response.data;
  },

  async getTagPages(tagId: string): Promise<TagPagesResponse> {
    const response = await api.get(`/tags/${tagId}/pages`);
    return response.data;
  },

  // 页面标签操作
  async getPageTags(pageId: string): Promise<Tag[]> {
    const response = await api.get(`/tags/page/${pageId}`);
    return response.data;
  },

  async addTagToPage(pageId: string, tagId: string): Promise<void> {
    await api.post(`/tags/page/${pageId}/add/${tagId}`);
  },

  async removeTagFromPage(pageId: string, tagId: string): Promise<void> {
    await api.delete(`/tags/page/${pageId}/remove/${tagId}`);
  },

  async setPageTags(pageId: string, data: AddTagsToPageDto): Promise<void> {
    await api.post(`/tags/page/${pageId}/set`, data);
  },
};
