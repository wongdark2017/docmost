# 数据库迁移说明

## 迁移文件信息

**文件名**: `20260128T182513-tags.ts`
**位置**: `apps/server/src/database/migrations/`
**创建时间**: 2026-01-28

## 迁移内容

### 1. Tags 表

创建标签主表，用于存储所有标签信息。

```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_uuid_v7(),
  name VARCHAR NOT NULL,
  color VARCHAR,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  creator_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT tags_workspace_id_name_unique UNIQUE (workspace_id, name)
);

CREATE INDEX tags_workspace_id_idx ON tags(workspace_id);
```

**字段说明**:
- `id`: 主键，使用 UUID v7 自动生成
- `name`: 标签名称，必填
- `color`: 标签颜色，可选（如 #FF5733）
- `workspace_id`: 所属工作空间ID，必填，级联删除
- `creator_id`: 创建者用户ID，可选
- `created_at`: 创建时间，自动设置
- `updated_at`: 更新时间，自动设置
- `deleted_at`: 软删除时间戳，NULL 表示未删除

**约束**:
- 同一工作空间内标签名称唯一
- 工作空间被删除时，相关标签自动删除

### 2. PageTags 表

创建页面-标签关联表，实现多对多关系。

```sql
CREATE TABLE page_tags (
  id UUID PRIMARY KEY DEFAULT gen_uuid_v7(),
  page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT page_tags_page_id_tag_id_unique UNIQUE (page_id, tag_id)
);

CREATE INDEX page_tags_page_id_idx ON page_tags(page_id);
CREATE INDEX page_tags_tag_id_idx ON page_tags(tag_id);
```

**字段说明**:
- `id`: 主键，使用 UUID v7 自动生成
- `page_id`: 页面ID，必填，级联删除
- `tag_id`: 标签ID，必填，级联删除
- `created_at`: 关联创建时间

**约束**:
- 同一页面不能重复添加相同标签
- 页面或标签被删除时，关联关系自动删除

### 3. 索引

为提高查询性能，创建了以下索引：

1. `tags_workspace_id_idx`: 加速按工作空间查询标签
2. `page_tags_page_id_idx`: 加速查询页面的所有标签
3. `page_tags_tag_id_idx`: 加速查询使用某标签的所有页面

## 执行迁移

### 方法 1: 使用 npm 脚本

```bash
# 进入项目目录
cd /path/to/docmost

# 运行迁移
npm run migration:run
```

### 方法 2: 手动执行

```bash
# 进入服务器目录
cd apps/server

# 运行迁移
npm run migration:run
```

### 验证迁移

迁移成功后，可以通过以下 SQL 验证表是否创建：

```sql
-- 检查 tags 表
SELECT * FROM information_schema.tables
WHERE table_name = 'tags';

-- 检查 page_tags 表
SELECT * FROM information_schema.tables
WHERE table_name = 'page_tags';

-- 查看 tags 表结构
\d tags

-- 查看 page_tags 表结构
\d page_tags
```

## 回滚迁移

如果需要回滚此迁移：

```bash
npm run migration:revert
```

这将执行 `down()` 函数，删除 `page_tags` 和 `tags` 表。

**警告**: 回滚将删除所有标签数据，请谨慎操作！

## 数据迁移注意事项

### 1. 现有数据

如果系统中已有页面数据，迁移不会影响现有页面。标签功能是可选的，页面可以没有标签。

### 2. 性能影响

- 迁移过程很快，通常在几秒内完成
- 索引创建可能需要一些时间，取决于数据量
- 建议在低峰期执行迁移

### 3. 数据库兼容性

此迁移使用 PostgreSQL 特性：
- UUID v7 生成函数 `gen_uuid_v7()`
- TIMESTAMPTZ 时间戳类型
- 级联删除（ON DELETE CASCADE）

确保数据库版本支持这些特性。

## 迁移后的数据示例

### Tags 表示例数据

```sql
INSERT INTO tags (name, color, workspace_id, creator_id) VALUES
  ('重要', '#FF5733', 'workspace-uuid', 'user-uuid'),
  ('待办', '#3498DB', 'workspace-uuid', 'user-uuid'),
  ('已完成', '#2ECC71', 'workspace-uuid', 'user-uuid');
```

### PageTags 表示例数据

```sql
INSERT INTO page_tags (page_id, tag_id) VALUES
  ('page-uuid-1', 'tag-uuid-1'),
  ('page-uuid-1', 'tag-uuid-2'),
  ('page-uuid-2', 'tag-uuid-1');
```

## 常见问题

### Q1: 迁移失败，提示 "gen_uuid_v7() does not exist"

**解决方案**: 确保已安装 UUID v7 扩展。运行：

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

或者检查项目中是否有创建此函数的迁移文件。

### Q2: 迁移失败，提示外键约束错误

**解决方案**: 确保 `workspaces`、`users` 和 `pages` 表已存在。按顺序执行所有迁移：

```bash
npm run migration:run
```

### Q3: 如何查看迁移状态？

```bash
# 查看已执行的迁移
npm run migration:show
```

### Q4: 可以修改已执行的迁移吗？

**不建议**。如果需要修改，应该：
1. 创建新的迁移文件
2. 在新迁移中进行修改（如添加列、修改约束等）

## 性能优化建议

### 1. 定期清理软删除数据

```sql
-- 清理 30 天前软删除的标签
DELETE FROM tags
WHERE deleted_at IS NOT NULL
  AND deleted_at < NOW() - INTERVAL '30 days';
```

### 2. 监控索引使用情况

```sql
-- 查看索引使用统计
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE tablename IN ('tags', 'page_tags')
ORDER BY idx_scan DESC;
```

### 3. 分析查询性能

```sql
-- 分析常用查询
EXPLAIN ANALYZE
SELECT t.* FROM tags t
INNER JOIN page_tags pt ON pt.tag_id = t.id
WHERE pt.page_id = 'some-page-uuid'
  AND t.deleted_at IS NULL;
```

## 安全注意事项

1. **备份数据**: 执行迁移前务必备份数据库
2. **测试环境**: 先在测试环境验证迁移
3. **权限检查**: 确保数据库用户有创建表和索引的权限
4. **监控日志**: 迁移过程中监控数据库日志

## 相关文档

- [TAG_FEATURE.md](./TAG_FEATURE.md) - 标签功能完整说明
- [TAG_IMPLEMENTATION_SUMMARY.md](./TAG_IMPLEMENTATION_SUMMARY.md) - 实现总结
