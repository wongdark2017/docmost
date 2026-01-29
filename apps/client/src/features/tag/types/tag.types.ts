// Tag types
export interface Tag {
  id: string;
  name: string;
  color: string | null;
  workspaceId: string;
  creatorId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateTagDto {
  name: string;
  color?: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
}

export interface AddTagsToPageDto {
  tagIds: string[];
}

export interface TagUsageResponse {
  count: number;
}

export interface TagPagesResponse {
  pageIds: string[];
}

export interface PaginatedTagsResponse {
  items: Tag[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
