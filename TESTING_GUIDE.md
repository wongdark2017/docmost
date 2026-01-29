# 标签功能测试指南

## 测试概述

本文档提供了 Docmost 标签功能的完整测试指南，包括单元测试、集成测试和端到端测试的建议。

## 测试环境准备

### 1. 安装测试依赖

```bash
npm install --save-dev @nestjs/testing jest supertest
```

### 2. 配置测试数据库

在 `.env.test` 文件中配置测试数据库：

```env
DATABASE_URL=postgresql://user:password@localhost:5432/docmost_test
```

### 3. 运行数据库迁移

```bash
NODE_ENV=test npm run migration:run
```

## 单元测试

### TagService 测试

创建文件: `apps/server/src/core/tag/services/tag.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { TagService } from './tag.service';
import { TagRepo } from '@docmost/db/repos/tag/tag.repo';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TagService', () => {
  let service: TagService;
  let repo: TagRepo;

  const mockTagRepo = {
    findById: jest.fn(),
    findByName: jest.fn(),
    findByWorkspace: jest.fn(),
    insertTag: jest.fn(),
    updateTag: jest.fn(),
    deleteTag: jest.fn(),
    getPageTags: jest.fn(),
    addTagToPage: jest.fn(),
    removeTagFromPage: jest.fn(),
    setPageTags: jest.fn(),
    getTagUsageCount: jest.fn(),
    getPagesByTag: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagService,
        {
          provide: TagRepo,
          useValue: mockTagRepo,
        },
      ],
    }).compile();

    service = module.get<TagService>(TagService);
    repo = module.get<TagRepo>(TagRepo);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('应该成功创建标签', async () => {
      const createTagDto = { name: '重要', color: '#FF5733' };
      const userId = 'user-id';
      const workspaceId = 'workspace-id';
      const expectedTag = {
        id: 'tag-id',
        ...createTagDto,
        workspaceId,
        creatorId: userId,
      };

      mockTagRepo.findByName.mockResolvedValue(null);
      mockTagRepo.insertTag.mockResolvedValue(expectedTag);

      const result = await service.create(userId, workspaceId, createTagDto);

      expect(result).toEqual(expectedTag);
      expect(mockTagRepo.findByName).toHaveBeenCalledWith(
        workspaceId,
        createTagDto.name,
      );
      expect(mockTagRepo.insertTag).toHaveBeenCalled();
    });

    it('当标签名称已存在时应该抛出异常', async () => {
      const createTagDto = { name: '重要', color: '#FF5733' };
      const userId = 'user-id';
      const workspaceId = 'workspace-id';

      mockTagRepo.findByName.mockResolvedValue({ id: 'existing-tag-id' });

      await expect(
        service.create(userId, workspaceId, createTagDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findById', () => {
    it('应该返回标签详情', async () => {
      const tagId = 'tag-id';
      const expectedTag = { id: tagId, name: '重要' };

      mockTagRepo.findById.mockResolvedValue(expectedTag);

      const result = await service.findById(tagId);

      expect(result).toEqual(expectedTag);
      expect(mockTagRepo.findById).toHaveBeenCalledWith(tagId);
    });

    it('当标签不存在时应该抛出异常', async () => {
      const tagId = 'non-existent-id';

      mockTagRepo.findById.mockResolvedValue(null);

      await expect(service.findById(tagId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('应该成功更新标签', async () => {
      const tagId = 'tag-id';
      const updateTagDto = { name: '非常重要', color: '#FF0000' };
      const existingTag = {
        id: tagId,
        name: '重要',
        workspaceId: 'workspace-id',
      };
      const updatedTag = { ...existingTag, ...updateTagDto };

      mockTagRepo.findById.mockResolvedValue(existingTag);
      mockTagRepo.findByName.mockResolvedValue(null);
      mockTagRepo.updateTag.mockResolvedValue(updatedTag);

      const result = await service.update(tagId, updateTagDto);

      expect(result).toEqual(updatedTag);
      expect(mockTagRepo.updateTag).toHaveBeenCalledWith(tagId, updateTagDto);
    });

    it('当更新的名称已被使用时应该抛出异常', async () => {
      const tagId = 'tag-id';
      const updateTagDto = { name: '待办' };
      const existingTag = {
        id: tagId,
        name: '重要',
        workspaceId: 'workspace-id',
      };
      const conflictingTag = {
        id: 'other-tag-id',
        name: '待办',
        workspaceId: 'workspace-id',
      };

      mockTagRepo.findById.mockResolvedValue(existingTag);
      mockTagRepo.findByName.mockResolvedValue(conflictingTag);

      await expect(service.update(tagId, updateTagDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('setPageTags', () => {
    it('应该成功批量设置页面标签', async () => {
      const pageId = 'page-id';
      const tagIds = ['tag-id-1', 'tag-id-2', 'tag-id-3'];

      mockTagRepo.findById.mockResolvedValue({ id: 'tag-id' });
      mockTagRepo.setPageTags.mockResolvedValue(undefined);

      await service.setPageTags(pageId, tagIds);

      expect(mockTagRepo.findById).toHaveBeenCalledTimes(3);
      expect(mockTagRepo.setPageTags).toHaveBeenCalledWith(pageId, tagIds);
    });

    it('当标签不存在时应该抛出异常', async () => {
      const pageId = 'page-id';
      const tagIds = ['tag-id-1', 'non-existent-id'];

      mockTagRepo.findById
        .mockResolvedValueOnce({ id: 'tag-id-1' })
        .mockResolvedValueOnce(null);

      await expect(service.setPageTags(pageId, tagIds)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
```

### TagRepo 测试

创建文件: `apps/server/src/database/repos/tag/tag.repo.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { TagRepo } from './tag.repo';
import { KyselyDB } from '../../types/kysely.types';

describe('TagRepo', () => {
  let repo: TagRepo;
  let db: KyselyDB;

  // Mock Kysely database
  const mockDb = {
    selectFrom: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    execute: jest.fn(),
    executeTakeFirst: jest.fn(),
    insertInto: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockReturnThis(),
    updateTable: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    deleteFrom: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    onConflict: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagRepo,
        {
          provide: 'KYSELY_CONNECTION',
          useValue: mockDb,
        },
      ],
    }).compile();

    repo = module.get<TagRepo>(TagRepo);
    db = mockDb as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('应该返回标签', async () => {
      const tagId = 'tag-id';
      const expectedTag = { id: tagId, name: '重要' };

      mockDb.executeTakeFirst.mockResolvedValue(expectedTag);

      const result = await repo.findById(tagId);

      expect(result).toEqual(expectedTag);
      expect(mockDb.selectFrom).toHaveBeenCalledWith('tags');
      expect(mockDb.where).toHaveBeenCalledWith('id', '=', tagId);
    });
  });

  describe('insertTag', () => {
    it('应该插入新标签', async () => {
      const insertableTag = {
        name: '重要',
        color: '#FF5733',
        workspaceId: 'workspace-id',
        creatorId: 'user-id',
      };
      const expectedTag = { id: 'tag-id', ...insertableTag };

      mockDb.executeTakeFirst.mockResolvedValue(expectedTag);

      const result = await repo.insertTag(insertableTag);

      expect(result).toEqual(expectedTag);
      expect(mockDb.insertInto).toHaveBeenCalledWith('tags');
      expect(mockDb.values).toHaveBeenCalledWith(insertableTag);
    });
  });
});
```

## 集成测试

### TagController 集成测试

创建文件: `apps/server/src/core/tag/tag.controller.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TagModule } from './tag.module';
import { DatabaseModule } from '../../database/database.module';

describe('TagController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let createdTagId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TagModule, DatabaseModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 获取认证令牌（需要实现登录逻辑）
    // authToken = await getAuthToken();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/tags (POST)', () => {
    it('应该创建新标签', () => {
      return request(app.getHttpServer())
        .post('/tags')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '测试标签',
          color: '#FF5733',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('测试标签');
          expect(res.body.color).toBe('#FF5733');
          createdTagId = res.body.id;
        });
    });

    it('当标签名称重复时应该返回 400', () => {
      return request(app.getHttpServer())
        .post('/tags')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '测试标签',
          color: '#FF5733',
        })
        .expect(400);
    });
  });

  describe('/tags (GET)', () => {
    it('应该返回标签列表', () => {
      return request(app.getHttpServer())
        .get('/tags?page=1&limit=10')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('items');
          expect(Array.isArray(res.body.items)).toBe(true);
        });
    });
  });

  describe('/tags/:id (GET)', () => {
    it('应该返回标签详情', () => {
      return request(app.getHttpServer())
        .get(`/tags/${createdTagId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTagId);
          expect(res.body.name).toBe('测试标签');
        });
    });

    it('当标签不存在时应该返回 404', () => {
      return request(app.getHttpServer())
        .get('/tags/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('/tags/:id (PUT)', () => {
    it('应该更新标签', () => {
      return request(app.getHttpServer())
        .put(`/tags/${createdTagId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: '更新后的标签',
          color: '#FF0000',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.name).toBe('更新后的标签');
          expect(res.body.color).toBe('#FF0000');
        });
    });
  });

  describe('/tags/:id (DELETE)', () => {
    it('应该删除标签', () => {
      return request(app.getHttpServer())
        .delete(`/tags/${createdTagId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });
  });
});
```

## 端到端测试场景

### 场景 1: 完整的标签生命周期

```typescript
describe('标签完整生命周期', () => {
  it('应该完成创建、使用、更新、删除的完整流程', async () => {
    // 1. 创建标签
    const createResponse = await request(app.getHttpServer())
      .post('/tags')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: '生命周期测试', color: '#FF5733' })
      .expect(201);

    const tagId = createResponse.body.id;

    // 2. 为页面添加标签
    await request(app.getHttpServer())
      .post(`/tags/page/${pageId}/add/${tagId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(201);

    // 3. 验证页面有该标签
    const pageTagsResponse = await request(app.getHttpServer())
      .get(`/tags/page/${pageId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(pageTagsResponse.body).toContainEqual(
      expect.objectContaining({ id: tagId }),
    );

    // 4. 更新标签
    await request(app.getHttpServer())
      .put(`/tags/${tagId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: '更新后的标签' })
      .expect(200);

    // 5. 验证标签使用统计
    const usageResponse = await request(app.getHttpServer())
      .get(`/tags/${tagId}/usage`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(usageResponse.body.count).toBeGreaterThan(0);

    // 6. 从页面移除标签
    await request(app.getHttpServer())
      .delete(`/tags/page/${pageId}/remove/${tagId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(204);

    // 7. 删除标签
    await request(app.getHttpServer())
      .delete(`/tags/${tagId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(204);
  });
});
```

### 场景 2: 批量操作

```typescript
describe('批量标签操作', () => {
  it('应该支持批量设置页面标签', async () => {
    // 创建多个标签
    const tag1 = await createTag('标签1', '#FF5733');
    const tag2 = await createTag('标签2', '#3498DB');
    const tag3 = await createTag('标签3', '#2ECC71');

    // 批量设置页面标签
    await request(app.getHttpServer())
      .post(`/tags/page/${pageId}/set`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        tagIds: [tag1.id, tag2.id, tag3.id],
      })
      .expect(200);

    // 验证页面有所有标签
    const pageTagsResponse = await request(app.getHttpServer())
      .get(`/tags/page/${pageId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(pageTagsResponse.body).toHaveLength(3);
  });
});
```

## 性能测试

### 并发创建标签测试

```typescript
describe('性能测试', () => {
  it('应该能够处理并发创建标签请求', async () => {
    const promises = [];

    for (let i = 0; i < 100; i++) {
      promises.push(
        request(app.getHttpServer())
          .post('/tags')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            name: `并发标签${i}`,
            color: '#FF5733',
          }),
      );
    }

    const results = await Promise.all(promises);

    const successCount = results.filter((r) => r.status === 201).length;
    expect(successCount).toBe(100);
  });

  it('应该能够快速查询大量标签', async () => {
    const startTime = Date.now();

    await request(app.getHttpServer())
      .get('/tags?page=1&limit=100')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(1000); // 应该在1秒内完成
  });
});
```

## 运行测试

### 运行所有测试

```bash
npm test
```

### 运行特定测试文件

```bash
npm test -- tag.service.spec.ts
```

### 运行测试并生成覆盖率报告

```bash
npm test -- --coverage
```

### 运行端到端测试

```bash
npm run test:e2e
```

## 测试覆盖率目标

- **单元测试覆盖率**: ≥ 80%
- **集成测试覆盖率**: ≥ 70%
- **关键路径覆盖率**: 100%

## 测试数据清理

测试完成后，确保清理测试数据：

```typescript
afterAll(async () => {
  // 清理测试创建的标签
  await cleanupTestTags();

  // 清理测试创建的页面标签关联
  await cleanupTestPageTags();

  // 关闭数据库连接
  await app.close();
});
```

## 持续集成

在 CI/CD 流程中集成测试：

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v2

      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run migrations
        run: npm run migration:run
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test

      - name: Run tests
        run: npm test -- --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

## 测试最佳实践

1. **隔离测试**: 每个测试应该独立运行，不依赖其他测试
2. **清理数据**: 测试后清理创建的数据
3. **使用 Mock**: 对外部依赖使用 Mock
4. **测试边界情况**: 测试正常情况和异常情况
5. **保持测试简单**: 每个测试只验证一个功能点
6. **使用描述性名称**: 测试名称应该清楚说明测试内容
7. **定期运行**: 在每次提交前运行测试

## 故障排查

### 常见测试问题

1. **数据库连接失败**
   - 检查数据库是否运行
   - 验证连接字符串是否正确

2. **认证失败**
   - 确保测试用户已创建
   - 验证 JWT 令牌是否有效

3. **测试超时**
   - 增加测试超时时间
   - 检查数据库查询性能

4. **并发测试失败**
   - 使用事务隔离
   - 确保测试数据唯一性

## 相关文档

- [TAG_FEATURE.md](./TAG_FEATURE.md) - 功能说明
- [test-tag-api.sh](./test-tag-api.sh) - API 测试脚本
- [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) - 迁移指南
