# 标签功能快速启动指南

## 概述

本指南帮助您快速启动和测试 Docmost 的标签功能。

## 前置要求

- Node.js 18+
- PostgreSQL 14+
- Redis 6+ (可选)
- pnpm 或 npm

## 快速启动步骤

### 1. 环境配置

复制环境变量示例文件并配置：

```bash
# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件
nano .env
```

**必需的环境变量**:

```bash
# 数据库配置
DATABASE_URL=postgresql://postgres:password@localhost:5432/docmost

# Redis配置（如果使用）
REDIS_URL=redis://localhost:6379

# 应用密钥（至少32个字符）
APP_SECRET=your-very-long-secret-key-at-least-32-characters-long

# 其他配置
NODE_ENV=development
PORT=3000
```

### 2. 安装依赖

```bash
# 安装所有依赖
npm install

# 或使用 pnpm
pnpm install
```

### 3. 数据库设置

#### 方式1: 使用 Docker（推荐）

```bash
# 启动 PostgreSQL 和 Redis
docker-compose up -d postgres redis

# 等待服务启动
sleep 5

# 检查服务状态
docker-compose ps
```

#### 方式2: 本地安装

**PostgreSQL**:
```bash
# macOS
brew install postgresql@14
brew services start postgresql@14

# 创建数据库
createdb docmost

# Ubuntu/Debian
sudo apt-get install postgresql-14
sudo systemctl start postgresql
sudo -u postgres createdb docmost
```

**Redis**:
```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
```

### 4. 运行数据库迁移

```bash
cd apps/server

# 运行所有迁移
npm run migration:run

# 验证迁移
npm run migration:show
```

**预期输出**:
```
✓ 20260128T182513-tags.ts
✓ [其他迁移文件...]
```

### 5. 启动开发服务器

#### 终端1: 启动后端

```bash
cd apps/server
npm run start:dev
```

**预期输出**:
```
[Nest] INFO [NestFactory] Starting Nest application...
[Nest] INFO [InstanceLoader] TagModule dependencies initialized
[Nest] INFO [RoutesResolver] TagController {/api/tags}:
[Nest] INFO [RouterExplorer] Mapped {/api/tags, GET} route
[Nest] INFO [RouterExplorer] Mapped {/api/tags/:id, GET} route
[Nest] INFO [RouterExplorer] Mapped {/api/tags, POST} route
...
[Nest] INFO Application is running on: http://localhost:3000
```

#### 终端2: 启动前端

```bash
cd apps/client
npm run dev
```

**预期输出**:
```
VITE v7.2.4  ready in 134 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### 6. 访问应用

1. 打开浏览器访问: http://localhost:5173
2. 登录或注册账号
3. 进入设置页面
4. 点击侧边栏的 "Tags" 选项

## 快速测试

### 测试1: 创建标签

```bash
# 使用 curl 测试（需要先登录获取 cookie）
curl -X POST http://localhost:3000/api/tags \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "name": "重要",
    "color": "#E74C3C"
  }'
```

**预期响应**:
```json
{
  "id": "uuid-here",
  "name": "重要",
  "color": "#E74C3C",
  "workspaceId": "workspace-uuid",
  "creatorId": "user-uuid",
  "createdAt": "2026-01-29T...",
  "updatedAt": "2026-01-29T...",
  "deletedAt": null
}
```

### 测试2: 获取标签列表

```bash
curl -X GET "http://localhost:3000/api/tags?page=1&limit=50" \
  -H "Cookie: your-session-cookie"
```

### 测试3: 使用测试脚本

```bash
# 运行完整的API测试
chmod +x test-tag-api.sh
./test-tag-api.sh
```

## 功能验证清单

### 标签管理页面

- [ ] 访问 `/settings/tags` 页面
- [ ] 看到标签列表（如果有）
- [ ] 点击 "创建标签" 按钮
- [ ] 填写标签名称和颜色
- [ ] 成功创建标签
- [ ] 在列表中看到新标签
- [ ] 编辑标签
- [ ] 删除标签

### 页面标签功能

- [ ] 打开任意页面
- [ ] 在页面头部看到标签区域
- [ ] 点击 "+" 按钮
- [ ] 选择标签
- [ ] 保存标签
- [ ] 标签显示在页面上
- [ ] 移除标签

### 快速创建标签

- [ ] 打开标签选择器
- [ ] 输入新标签名称
- [ ] 看到 "创建标签" 按钮
- [ ] 点击创建
- [ ] 新标签自动被选中

## 常见问题排查

### 问题1: 后端启动失败

**错误**: `DATABASE_URL must be a valid postgres connection string`

**解决方案**:
```bash
# 检查 .env 文件
cat .env | grep DATABASE_URL

# 确保格式正确
DATABASE_URL=postgresql://username:password@localhost:5432/docmost

# 测试数据库连接
psql $DATABASE_URL -c "SELECT 1"
```

### 问题2: 迁移失败

**错误**: `relation "tags" already exists`

**解决方案**:
```bash
# 回滚迁移
cd apps/server
npm run migration:revert

# 重新运行迁移
npm run migration:run
```

### 问题3: 前端无法连接后端

**错误**: Network Error 或 CORS Error

**解决方案**:
```bash
# 检查后端是否运行
curl http://localhost:3000/api/health

# 检查前端 API 配置
cat apps/client/src/lib/api-client.ts | grep baseURL

# 确保 baseURL 正确
baseURL: "/api"  # 开发环境使用代理
```

### 问题4: 标签不显示

**排查步骤**:
1. 打开浏览器开发者工具（F12）
2. 查看 Console 是否有错误
3. 查看 Network 标签页的 API 请求
4. 检查响应数据是否正确
5. 验证标签是否真的被创建（查看数据库）

```bash
# 查询数据库
psql $DATABASE_URL -c "SELECT * FROM tags LIMIT 10"
```

### 问题5: TypeScript 错误

**错误**: Type errors in tag components

**解决方案**:
```bash
# 检查类型错误
cd apps/client
npx tsc --noEmit

# 如果有错误，修复后重新启动
npm run dev
```

## 开发工具

### 数据库管理

**使用 psql**:
```bash
# 连接数据库
psql $DATABASE_URL

# 查看标签表
\d tags

# 查看标签数据
SELECT * FROM tags;

# 查看页面标签关联
SELECT * FROM page_tags;
```

**使用 pgAdmin** (可选):
- 下载: https://www.pgadmin.org/
- 连接到本地 PostgreSQL
- 浏览 docmost 数据库

### API 测试工具

**Postman**:
1. 导入 API 端点
2. 设置环境变量
3. 测试所有端点

**Thunder Client** (VS Code 扩展):
1. 安装扩展
2. 创建请求集合
3. 测试 API

### 浏览器开发工具

**React DevTools**:
- 安装 Chrome/Firefox 扩展
- 查看组件树
- 检查 props 和 state

**Redux DevTools** (如果使用):
- 查看状态变化
- 时间旅行调试

## 性能监控

### 后端性能

```bash
# 查看 Node.js 进程
ps aux | grep node

# 监控内存使用
node --inspect apps/server/dist/main.js

# 使用 Chrome DevTools 连接
chrome://inspect
```

### 前端性能

```javascript
// 在浏览器控制台运行
performance.mark('tag-list-start');
// ... 执行操作
performance.mark('tag-list-end');
performance.measure('tag-list', 'tag-list-start', 'tag-list-end');
console.table(performance.getEntriesByType('measure'));
```

## 日志查看

### 后端日志

```bash
# 实时查看日志
cd apps/server
npm run start:dev | tee logs/server.log

# 过滤标签相关日志
tail -f logs/server.log | grep -i tag
```

### 前端日志

```javascript
// 在浏览器控制台启用详细日志
localStorage.setItem('debug', 'tag:*');

// 刷新页面查看日志
```

## 备份和恢复

### 备份数据库

```bash
# 备份整个数据库
pg_dump $DATABASE_URL > backup.sql

# 仅备份标签相关表
pg_dump $DATABASE_URL -t tags -t page_tags > tags_backup.sql
```

### 恢复数据库

```bash
# 恢复整个数据库
psql $DATABASE_URL < backup.sql

# 恢复标签表
psql $DATABASE_URL < tags_backup.sql
```

## 生产环境部署

### 构建应用

```bash
# 构建前端
cd apps/client
npm run build

# 构建后端
cd apps/server
npm run build
```

### 环境变量（生产）

```bash
# .env.production
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-db:5432/docmost
REDIS_URL=redis://prod-redis:6379
APP_SECRET=your-production-secret-key-very-long
```

### 启动生产服务器

```bash
# 启动后端
cd apps/server
npm run start:prod

# 使用 PM2（推荐）
pm2 start dist/main.js --name docmost-server

# 前端使用 Nginx 或其他静态服务器
```

## 下一步

完成快速启动后，您可以：

1. **阅读详细文档**
   - [TAG_FEATURE.md](TAG_FEATURE.md) - 功能需求
   - [TAG_FRONTEND_IMPLEMENTATION.md](TAG_FRONTEND_IMPLEMENTATION.md) - 前端实现
   - [TAG_TESTING_GUIDE.md](TAG_TESTING_GUIDE.md) - 测试指南
   - [TAG_FEATURE_SUMMARY.md](TAG_FEATURE_SUMMARY.md) - 完整总结

2. **运行测试**
   ```bash
   # 后端单元测试
   cd apps/server
   npm run test

   # 前端单元测试
   cd apps/client
   npm run test

   # E2E 测试
   npm run test:e2e
   ```

3. **自定义功能**
   - 修改标签颜色预设
   - 调整分页大小
   - 添加新的标签字段
   - 实现标签分组

4. **性能优化**
   - 启用 Redis 缓存
   - 优化数据库查询
   - 实现虚拟滚动
   - 添加 CDN

5. **集成其他功能**
   - 标签搜索页面
   - 标签统计仪表板
   - 标签导入/导出
   - 标签 API webhook

## 获取帮助

如果遇到问题：

1. **查看文档**: 阅读相关文档文件
2. **检查日志**: 查看后端和前端日志
3. **搜索问题**: 在 GitHub Issues 中搜索
4. **提交 Issue**: 创建新的 Issue 并提供详细信息
5. **联系支持**: help@docmost.com

## 贡献

欢迎贡献代码！请参考：
- [CONTRIBUTING.md](CONTRIBUTING.md) - 贡献指南
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) - 行为准则

## 许可证

本项目遵循 [LICENSE](LICENSE) 开源协议。

---

**最后更新**: 2026-01-29
**版本**: 1.0.0
