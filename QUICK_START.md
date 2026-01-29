# Docmost 标签功能快速开始指南

## 简介

本指南将帮助您快速开始使用 Docmost 的标签功能。标签功能允许您为页面添加标签，以便更好地组织和分类内容。

## 前置条件

- ✅ Docmost 项目已安装
- ✅ PostgreSQL 数据库已配置
- ✅ Node.js 18+ 已安装
- ✅ 项目已成功编译

## 快速开始步骤

### 步骤 1: 运行数据库迁移

首先，需要运行数据库迁移来创建标签相关的表。

```bash
# 进入项目目录
cd /path/to/docmost

# 运行迁移
npm run migration:run
```

**预期输出**:
```
Migration "20260128T182513-tags" was executed successfully
```

### 步骤 2: 启动服务器

```bash
# 开发模式启动
npm run start:dev

# 或生产模式启动
npm run start:prod
```

**验证服务器运行**:
```bash
curl http://localhost:3000/health
```

### 步骤 3: 获取认证令牌

使用您的用户凭据登录以获取 JWT 令牌。

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "password": "your-password"
  }'
```

**保存返回的 token**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 步骤 4: 创建第一个标签

```bash
export TOKEN="your-jwt-token-here"

curl -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "重要",
    "color": "#FF5733"
  }'
```

**成功响应**:
```json
{
  "id": "01234567-89ab-cdef-0123-456789abcdef",
  "name": "重要",
  "color": "#FF5733",
  "workspaceId": "workspace-id",
  "creatorId": "user-id",
  "createdAt": "2026-01-28T10:00:00.000Z",
  "updatedAt": "2026-01-28T10:00:00.000Z",
  "deletedAt": null
}
```

### 步骤 5: 查看所有标签

```bash
curl -X GET "http://localhost:3000/tags?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### 步骤 6: 为页面添加标签

```bash
# 替换为实际的页面ID和标签ID
export PAGE_ID="your-page-id"
export TAG_ID="your-tag-id"

curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/add/$TAG_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### 步骤 7: 查看页面的标签

```bash
curl -X GET "http://localhost:3000/tags/page/$PAGE_ID" \
  -H "Authorization: Bearer $TOKEN"
```

### 步骤 8: 获取页面信息（包含标签）

```bash
curl -X POST http://localhost:3000/pages/info \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"pageId\": \"$PAGE_ID\"}"
```

**响应示例**:
```json
{
  "id": "page-id",
  "title": "我的页面",
  "content": {...},
  "tags": [
    {
      "id": "tag-id",
      "name": "重要",
      "color": "#FF5733"
    }
  ],
  ...
}
```

## 使用测试脚本

我们提供了一个自动化测试脚本来快速测试所有 API 端点。

### 1. 配置测试脚本

编辑 `test-tag-api.sh` 文件，设置您的认证令牌：

```bash
# 打开文件
nano test-tag-api.sh

# 修改以下行
AUTH_TOKEN="your-jwt-token-here"
```

### 2. 运行测试脚本

```bash
# 给脚本添加执行权限（如果还没有）
chmod +x test-tag-api.sh

# 运行脚本
./test-tag-api.sh
```

脚本将自动测试以下功能：
- ✅ 创建标签
- ✅ 获取所有标签
- ✅ 获取单个标签
- ✅ 更新标签
- ✅ 为页面添加标签
- ✅ 批量设置页面标签
- ✅ 获取标签使用统计
- ✅ 删除标签

## 常见使用场景

### 场景 1: 为文档添加多个标签

```bash
# 创建多个标签
TAG1=$(curl -s -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "重要", "color": "#FF5733"}' | jq -r '.id')

TAG2=$(curl -s -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "待办", "color": "#3498DB"}' | jq -r '.id')

TAG3=$(curl -s -X POST http://localhost:3000/tags \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name": "已完成", "color": "#2ECC71"}' | jq -r '.id')

# 批量设置页面标签
curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/set" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"tagIds\": [\"$TAG1\", \"$TAG2\", \"$TAG3\"]}"
```

### 场景 2: 按标签查找页面

```bash
# 获取使用某个标签的所有页面
curl -X GET "http://localhost:3000/tags/$TAG_ID/pages" \
  -H "Authorization: Bearer $TOKEN"
```

### 场景 3: 查看标签使用情况

```bash
# 获取标签使用次数
curl -X GET "http://localhost:3000/tags/$TAG_ID/usage" \
  -H "Authorization: Bearer $TOKEN"
```

### 场景 4: 更新标签颜色

```bash
curl -X PUT "http://localhost:3000/tags/$TAG_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "color": "#FF0000"
  }'
```

## 使用 Postman 测试

### 1. 导入 Postman Collection

创建一个新的 Postman Collection，添加以下请求：

#### 环境变量设置
```
BASE_URL: http://localhost:3000
TOKEN: your-jwt-token
```

#### 请求列表

1. **创建标签**
   - Method: POST
   - URL: `{{BASE_URL}}/tags`
   - Headers: `Authorization: Bearer {{TOKEN}}`
   - Body (JSON):
     ```json
     {
       "name": "重要",
       "color": "#FF5733"
     }
     ```

2. **获取所有标签**
   - Method: GET
   - URL: `{{BASE_URL}}/tags?page=1&limit=10`
   - Headers: `Authorization: Bearer {{TOKEN}}`

3. **获取单个标签**
   - Method: GET
   - URL: `{{BASE_URL}}/tags/{{TAG_ID}}`
   - Headers: `Authorization: Bearer {{TOKEN}}`

4. **更新标签**
   - Method: PUT
   - URL: `{{BASE_URL}}/tags/{{TAG_ID}}`
   - Headers: `Authorization: Bearer {{TOKEN}}`
   - Body (JSON):
     ```json
     {
       "name": "非常重要",
       "color": "#FF0000"
     }
     ```

5. **删除标签**
   - Method: DELETE
   - URL: `{{BASE_URL}}/tags/{{TAG_ID}}`
   - Headers: `Authorization: Bearer {{TOKEN}}`

6. **为页面添加标签**
   - Method: POST
   - URL: `{{BASE_URL}}/tags/page/{{PAGE_ID}}/add/{{TAG_ID}}`
   - Headers: `Authorization: Bearer {{TOKEN}}`

7. **获取页面标签**
   - Method: GET
   - URL: `{{BASE_URL}}/tags/page/{{PAGE_ID}}`
   - Headers: `Authorization: Bearer {{TOKEN}}`

8. **批量设置页面标签**
   - Method: POST
   - URL: `{{BASE_URL}}/tags/page/{{PAGE_ID}}/set`
   - Headers: `Authorization: Bearer {{TOKEN}}`
   - Body (JSON):
     ```json
     {
       "tagIds": ["tag-id-1", "tag-id-2", "tag-id-3"]
     }
     ```

## 故障排查

### 问题 1: 迁移失败

**错误**: `Migration failed: relation "tags" already exists`

**解决方案**:
```bash
# 检查表是否已存在
psql -d your_database -c "\dt tags"

# 如果表已存在但迁移记录丢失，手动添加迁移记录
# 或者回滚并重新运行
npm run migration:revert
npm run migration:run
```

### 问题 2: 认证失败

**错误**: `401 Unauthorized`

**解决方案**:
1. 确保 JWT 令牌有效且未过期
2. 检查 Authorization header 格式: `Bearer <token>`
3. 重新登录获取新令牌

### 问题 3: 标签名称重复

**错误**: `400 Bad Request: Tag with this name already exists`

**解决方案**:
- 在同一工作空间内，标签名称必须唯一
- 使用不同的名称或更新现有标签

### 问题 4: 页面不存在

**错误**: `404 Not Found: Page not found`

**解决方案**:
1. 确认页面 ID 正确
2. 检查页面是否已被删除
3. 验证您有权限访问该页面

### 问题 5: 服务器无法启动

**错误**: `Error: Cannot find module...`

**解决方案**:
```bash
# 重新安装依赖
npm install

# 重新编译
npm run build

# 启动服务器
npm run start:dev
```

## 性能优化建议

### 1. 使用分页

获取标签列表时始终使用分页：

```bash
# 好的做法
curl "http://localhost:3000/tags?page=1&limit=20"

# 避免不分页获取大量数据
```

### 2. 批量操作

使用批量设置而不是逐个添加标签：

```bash
# 好的做法 - 批量设置
curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/set" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"tagIds": ["id1", "id2", "id3"]}'

# 避免 - 逐个添加
# curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/add/id1"
# curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/add/id2"
# curl -X POST "http://localhost:3000/tags/page/$PAGE_ID/add/id3"
```

### 3. 缓存标签列表

在前端应用中缓存标签列表，避免频繁请求：

```javascript
// 示例：使用 React Query 缓存
const { data: tags } = useQuery('tags', fetchTags, {
  staleTime: 5 * 60 * 1000, // 5分钟
  cacheTime: 10 * 60 * 1000, // 10分钟
});
```

## 下一步

现在您已经成功设置并测试了标签功能，可以：

1. **集成到前端**: 在前端应用中添加标签管理界面
2. **添加权限控制**: 根据需求添加更细粒度的权限控制
3. **扩展功能**:
   - 添加标签搜索功能
   - 实现标签筛选
   - 添加标签统计和分析
4. **编写测试**: 为标签功能添加单元测试和集成测试

## 相关文档

- 📖 [TAG_FEATURE.md](./TAG_FEATURE.md) - 完整功能说明
- 📖 [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) - 数据库迁移指南
- 📖 [TESTING_GUIDE.md](./TESTING_GUIDE.md) - 测试指南
- 📖 [TAG_IMPLEMENTATION_SUMMARY.md](./TAG_IMPLEMENTATION_SUMMARY.md) - 实现总结

## 获取帮助

如果遇到问题：

1. 查看 [故障排查](#故障排查) 部分
2. 检查服务器日志: `npm run start:dev`
3. 查看数据库日志
4. 提交 Issue 到项目仓库

## 反馈

如果您有任何建议或发现问题，欢迎：
- 提交 Issue
- 提交 Pull Request
- 联系项目维护者

---

**祝您使用愉快！** 🎉
