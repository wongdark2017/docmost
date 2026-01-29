import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tagService } from '../services/tag-service';
import {
  CreateTagDto,
  UpdateTagDto,
  AddTagsToPageDto,
} from '../types/tag.types';
import { notifications } from '@mantine/notifications';

// Query keys
export const tagKeys = {
  all: ['tags'] as const,
  lists: () => [...tagKeys.all, 'list'] as const,
  list: (page: number, limit: number) =>
    [...tagKeys.lists(), { page, limit }] as const,
  details: () => [...tagKeys.all, 'detail'] as const,
  detail: (id: string) => [...tagKeys.details(), id] as const,
  usage: (id: string) => [...tagKeys.all, 'usage', id] as const,
  pages: (id: string) => [...tagKeys.all, 'pages', id] as const,
  pageTags: (pageId: string) => [...tagKeys.all, 'page', pageId] as const,
};

// 获取标签列表
export function useTags(page = 1, limit = 50) {
  return useQuery({
    queryKey: tagKeys.list(page, limit),
    queryFn: () => tagService.getTags(page, limit),
  });
}

// 获取单个标签
export function useTag(tagId: string) {
  return useQuery({
    queryKey: tagKeys.detail(tagId),
    queryFn: () => tagService.getTag(tagId),
    enabled: !!tagId,
  });
}

// 获取标签使用统计
export function useTagUsage(tagId: string) {
  return useQuery({
    queryKey: tagKeys.usage(tagId),
    queryFn: () => tagService.getTagUsage(tagId),
    enabled: !!tagId,
  });
}

// 获取标签相关页面
export function useTagPages(tagId: string) {
  return useQuery({
    queryKey: tagKeys.pages(tagId),
    queryFn: () => tagService.getTagPages(tagId),
    enabled: !!tagId,
  });
}

// 获取页面的标签
export function usePageTags(pageId: string) {
  return useQuery({
    queryKey: tagKeys.pageTags(pageId),
    queryFn: () => tagService.getPageTags(pageId),
    enabled: !!pageId,
  });
}

// 创建标签
export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTagDto) => tagService.createTag(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tagKeys.lists() });
      notifications.show({
        title: '成功',
        message: '标签创建成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '标签创建失败',
        color: 'red',
      });
    },
  });
}

// 更新标签
export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tagId, data }: { tagId: string; data: UpdateTagDto }) =>
      tagService.updateTag(tagId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: tagKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: tagKeys.detail(variables.tagId),
      });
      notifications.show({
        title: '成功',
        message: '标签更新成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '标签更新失败',
        color: 'red',
      });
    },
  });
}

// 删除标签
export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tagId: string) => tagService.deleteTag(tagId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tagKeys.lists() });
      notifications.show({
        title: '成功',
        message: '标签删除成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '标签删除失败',
        color: 'red',
      });
    },
  });
}

// 为页面添加标签
export function useAddTagToPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pageId, tagId }: { pageId: string; tagId: string }) =>
      tagService.addTagToPage(pageId, tagId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: tagKeys.pageTags(variables.pageId),
      });
      notifications.show({
        title: '成功',
        message: '标签添加成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '标签添加失败',
        color: 'red',
      });
    },
  });
}

// 从页面移除标签
export function useRemoveTagFromPage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pageId, tagId }: { pageId: string; tagId: string }) =>
      tagService.removeTagFromPage(pageId, tagId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: tagKeys.pageTags(variables.pageId),
      });
      notifications.show({
        title: '成功',
        message: '标签移除成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '标签移除失败',
        color: 'red',
      });
    },
  });
}

// 批量设置页面标签
export function useSetPageTags() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pageId, data }: { pageId: string; data: AddTagsToPageDto }) =>
      tagService.setPageTags(pageId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: tagKeys.pageTags(variables.pageId),
      });
      notifications.show({
        title: '成功',
        message: '页面标签更新成功',
        color: 'green',
      });
    },
    onError: (error: any) => {
      notifications.show({
        title: '错误',
        message: error.response?.data?.message || '页面标签更新失败',
        color: 'red',
      });
    },
  });
}
