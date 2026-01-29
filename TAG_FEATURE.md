# Tag 功能说明

## 概述

为 Docmost 项目添加了完整的标签（Tag）功能，允许用户为页面添加标签以便更好地组织和分类内容。

## 功能特性

- ✅ 创建、更新、删除标签
- ✅ 为页面添加/移除标签
- ✅ 批量设置页面标签
- ✅ 查询标签使用情况
- ✅ 按标签查找页面
- ✅ 标签支持自定义颜色
- ✅ 工作空间级别的标签管理
- ✅ 软删除支持

## 数据库结构

### Tags 表
```sql
- id: UUID (主键)
- name: VARCHAR (标签名称)
- color: VARCHAR (标签颜色，可选)
- workspace_id: UUID (工作空间ID)
- creator_id: UUID (创建者ID)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
- deleted_at: TIMESTAMPTZ (软删除)
```

### PageTags 表（关联表）
```sql
- id: UUID (主键)
- page_id: UUID (页面ID)
- tag_id: UUID (标签ID)
- created_at: TIMESTAMPTZ
```

## API 端点

### 标签管理

#### 1. 创建标签
```http
POST /tags
Content-Type: application/json

{
  "name": "重要",
  "color": "#FF5733"
}
```

#### 2. 获取所有标签
```http
GET /tags?page=1&limit=50
```

#### 3. 获取单个标签
```http
GET /tags/:id
```

#### 4. 更新标签
```http
PUT /tags/:id
Content-Type: application/json

{
  "name": "非常重要",
  "color": "#FF0000"
}
```

#### 5. 删除标签
```http
DELETE /tags/:id
```

#### 6. 获取标签使用次数
```http
GET /tags/:id/usage
```

响应：
```json
{
  "count": 5
}
```

#### 7. 获取使用某标签的所有页面
```http
GET /tags/:id/pages
```

响应：
```json
{
  "pageIds": ["uuid1", "uuid2", "uuid3"]
}
```

### 页面标签操作

#### 1. 获取页面的所有标签
```http
GET /tags/page/:pageId
```

响应：
```json
[
  {
    "id": "tag-uuid-1",
    "name": "重要",
    "color": "#FF5733",
    "workspaceId": "workspace-uuid",
    "creatorId": "user-uuid",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

#### 2. 为页面添加标签
```http
POST /tags/page/:pageId/add/:tagId
```

#### 3. 从页面移除标签
```http
DELETE /tags/page/:pageId/remove/:tagId
```

#### 4. 批量设置页面标签
```http
POST /tags/page/:pageId/set
Content-Type: application/json

{
  "tagIds": ["tag-uuid-1", "tag-uuid-2"]
}
```

### 页面信息（包含标签）

获取页面信息时，标签会自动包含在响应中：

```http
POST /pages/info
Content-Type: application/json

{
  "pageId": "page-uuid"
}
```

响应示例：
```json
{
  "id": "page-uuid",
  "title": "我的页面",
  "content": {...},
  "tags": [
    {
      "id": "tag-uuid-1",
      "name": "重要",
      "color": "#FF5733"
    },
    {
      "id": "tag-uuid-2",
      "name": "待办",
      "color": "#3498DB"
    }
  ],
  ...
}
```

## 使用示例

### 1. 创建标签并应用到页面

```bash
# 1. 创建标签
curl -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "重要",
    "color": "#FF5733"
  }'

# 响应: { "id": "tag-uuid", "name": "重要", ... }

# 2. 为页面添加标签
curl -X POST http://localhost:3000/tags/page/PAGE_ID/add/tag-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. 批量设置页面标签

```bash
curl -X POST http://localhost:3000/tags/page/PAGE_ID/set \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "tagIds": ["tag-uuid-1", "tag-uuid-2", "tag-uuid-3"]
  }'
```

### 3. 查询标签使用情况

```bash
# 获取标签使用次数
curl -X GET http://localhost:3000/tags/tag-uuid/usage \
  -H "Authorization: Bearer YOUR_TOKEN"

# 获取使用该标签的所有页面
curl -X GET http://localhost:3000/tags/tag-uuid/pages \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 数据库迁移

运行以下命令应用数据库迁移：

```bash
npm run migration:run
```

迁移文件位置：
- `apps/server/src/database/migrations/20260128T182513-tags.ts`

## 代码结构

```
apps/server/src/
├── core/tag/
│   ├── dto/
│   │   ├── create-tag.dto.ts
│   │   ├── update-tag.dto.ts
│   │   └── add-tags-to-page.dto.ts
│   ├── services/
│   │   └── tag.service.ts
│   ├── tag.controller.ts
│   └── tag.module.ts
├── database/
│   ├── repos/tag/
│   │   └── tag.repo.ts
│   ├── migrations/
│   │   └── 20260128T182513-tags.ts
│   └── types/
│       ├── db.d.ts (已更新)
│       ├── entity.types.ts (已更新)
│       └── db.interface.ts (已更新)
```

## 特性说明

### 1. 工作空间隔离
- 每个标签属于特定的工作空间
- 标签名称在工作空间内唯一
- 不同工作空间可以有同名标签

### 2. 软删除
- 删除标签时使用软删除（设置 `deleted_at`）
- 保留历史数据，便于审计和恢复

### 3. 性能优化
- 为常用查询字段添加了索引
- 使用 Kysely 的 `jsonArrayFrom` 高效加载关联数据
- 支持分页查询

### 4. 数据完整性
- 外键约束确保数据一致性
- 级联删除：删除页面时自动删除关联的标签关系
- 唯一约束：防止重复的页面-标签关联

## 注意事项

1. **权限控制**：当前实现使用 JWT 认证，建议根据实际需求添加更细粒度的权限控制
2. **标签颜色**：颜色字段为可选，前端可以提供默认颜色方案
3. **标签数量限制**：建议在前端或业务逻辑层添加每个页面的标签数量限制
4. **标签名称长度**：当前限制为 50 个字符，可根据需求调整

## 后续优化建议

1. **标签搜索**：添加标签名称的全文搜索功能
2. **标签统计**：添加标签使用趋势分析
3. **标签推荐**：基于页面内容自动推荐标签
4. **标签层级**：支持父子标签关系
5. **标签模板**：为不同类型的空间提供预设标签模板
6. **批量操作**：支持批量为多个页面添加/移除标签
7. **标签导出**：支持导出带标签的页面列表

## 测试

建议添加以下测试：

1. **单元测试**
   - TagService 的各个方法
   - TagRepo 的数据库操作

2. **集成测试**
   - API 端点的完整流程
   - 权限验证
   - 错误处理

3. **E2E 测试**
   - 创建标签并应用到页面
   - 标签的 CRUD 操作
   - 页面标签的批量操作

## 贡献

如有问题或建议，请提交 Issue 或 Pull Request。
