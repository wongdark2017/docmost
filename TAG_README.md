# 标签功能 - README

## 📋 目录

- [概述](#概述)
- [快速开始](#快速开始)
- [功能特性](#功能特性)
- [技术架构](#技术架构)
- [使用指南](#使用指南)
- [开发指南](#开发指南)
- [文档索引](#文档索引)
- [常见问题](#常见问题)

---

## 概述

标签功能是 Docmost 的核心功能之一，允许用户通过标签来组织和分类页面内容。

### 主要特性

- 🏷️ **标签管理**: 创建、编辑、删除标签
- 📄 **页面标记**: 为页面添加和移除标签
- 🔍 **快速搜索**: 实时搜索和过滤标签
- 🎨 **自定义颜色**: 为标签设置个性化颜色
- ⚡ **快速创建**: 在标签选择器中快速创建新标签
- 📊 **使用统计**: 查看标签使用情况

### 实现状态

| 模块 | 状态 | 说明 |
|------|------|------|
| 后端API | ✅ 完成 | 所有API端点已实现 |
| 前端UI | ✅ 完成 | 所有组件已开发 |
| 路由集成 | ✅ 完成 | 已添加到应用路由 |
| 导航集成 | ✅ 完成 | 已添加到设置菜单 |
| 类型定义 | ✅ 完成 | 完整的TypeScript类型 |
| 文档 | ✅ 完成 | 7份详细文档 |
| 测试 | ⏳ 待完成 | 需要环境配置 |

---

## 快速开始

### 前置要求

- Node.js 18+
- PostgreSQL 14+
- Redis 6+ (可选)

### 安装步骤

```bash
# 1. 克隆项目
git clone <repository-url>
cd docmost

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库等信息

# 4. 运行数据库迁移
cd apps/server
npm run migration:run

# 5. 启动开发服务器
# 终端1: 启动后端
cd apps/server
npm run start:dev

# 终端2: 启动前端
cd apps/client
npm run dev
```

### 访问应用

1. 打开浏览器访问: http://localhost:5173
2. 登录或注册账号
3. 进入设置 → Tags

---

## 功能特性

### 1. 标签管理页面

**访问路径**: `/settings/tags`

**功能**:
- 查看所有标签列表
- 创建新标签
- 编辑现有标签
- 删除标签（带使用情况警告）
- 搜索标签
- 分页浏览

**截图**: [待添加]

### 2. 页面标签

**位置**: 页面头部（面包屑导航旁边）

**功能**:
- 显示当前页面的所有标签
- 点击 "+" 添加标签
- 点击 "×" 移除标签
- 批量管理标签

**截图**: [待添加]

### 3. 标签选择器（增强版）

**特色功能**:
- 多选标签
- 实时搜索
- 颜色预览
- **快速创建**: 输入新标签名称时，自动显示"创建标签"按钮

**使用流程**:
```
1. 打开标签选择器
2. 输入标签名称
3. 如果标签不存在，显示"创建标签"按钮
4. 点击创建，新标签自动被选中
5. 保存后标签显示在页面上
```

### 4. 标签颜色

**支持方式**:
- 10种预设颜色
- 自定义HEX颜色
- 颜色预览

**预设颜色**:
- 🔴 红色 `#E74C3C`
- 🟠 橙色 `#F39C12`
- 🟢 绿色 `#2ECC71`
- 🔵 蓝色 `#3498DB`
- 🟣 紫色 `#9B59B6`
- 🟡 黄色 `#F1C40F`
- 🔷 青色 `#1ABC9C`
- ⚫ 深灰 `#34495E`
- 🟤 棕色 `#E67E22`
- ⚪ 浅灰 `#95A5A6`

---

## 技术架构

### 前端技术栈

```
React 18
├── TypeScript 5
├── Mantine UI 7
├── TanStack Query 5
├── React Router 6
├── Zod (表单验证)
└── Axios (HTTP客户端)
```

### 组件架构

```
TagsPage (标签管理页面)
├── TagFormModal (创建/编辑表单)
├── DeleteTagModal (删除确认)
└── TagBadge (标签徽章)

PageTags (页面标签组件)
└── TagSelector (标签选择器)
    ├── MultiSelect (多选组件)
    └── CreateButton (快速创建按钮)
```

### 状态管理

使用 **TanStack Query** 进行服务器状态管理：

```typescript
// 查询标签列表
const { data, isLoading } = useTags(page, limit);

// 创建标签
const createMutation = useCreateTag();
await createMutation.mutateAsync({ name, color });

// 为页面设置标签
const setTagsMutation = useSetPageTags();
await setTagsMutation.mutateAsync({ pageId, data: { tagIds } });
```

### API端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/tags` | GET | 获取标签列表 |
| `/api/tags` | POST | 创建标签 |
| `/api/tags/:id` | GET | 获取单个标签 |
| `/api/tags/:id` | PUT | 更新标签 |
| `/api/tags/:id` | DELETE | 删除标签 |
| `/api/tags/:id/usage` | GET | 获取使用统计 |
| `/api/tags/page/:pageId` | GET | 获取页面标签 |
| `/api/tags/page/:pageId/set` | POST | 设置页面标签 |

---

## 使用指南

### 创建标签

1. 进入 **设置 → Tags**
2. 点击 **"创建标签"** 按钮
3. 输入标签名称（必填）
4. 选择标签颜色（可选）
5. 点击 **"创建"** 按钮

### 编辑标签

1. 在标签列表中找到要编辑的标签
2. 点击 **编辑图标** (✏️)
3. 修改标签信息
4. 点击 **"更新"** 按钮

### 删除标签

1. 在标签列表中找到要删除的标签
2. 点击 **删除图标** (🗑️)
3. 查看使用情况警告
4. 确认删除

### 为页面添加标签

1. 打开任意页面
2. 在页面头部点击 **"+"** 按钮
3. 选择标签或创建新标签
4. 点击 **"保存"** 按钮

### 从页面移除标签

1. 在页面头部找到要移除的标签
2. 点击标签右上角的 **"×"** 按钮

### 快速创建标签

1. 打开标签选择器
2. 输入新标签名称
3. 点击 **"创建标签 'xxx'"** 按钮
4. 新标签自动被选中

---

## 开发指南

### 项目结构

```
apps/client/src/features/tag/
├── components/          # UI组件
│   ├── delete-tag-modal.tsx
│   ├── page-tags.tsx
│   ├── tag-badge.tsx
│   ├── tag-form-modal.tsx
│   └── tag-selector.tsx
├── pages/              # 页面组件
│   └── tags-page.tsx
├── queries/            # React Query hooks
│   └── tag-query.ts
├── services/           # API服务
│   └── tag-service.ts
└── types/              # TypeScript类型
    └── tag.types.ts
```

### 添加新功能

#### 1. 添加新的API端点

```typescript
// tag-service.ts
export const tagService = {
  // 添加新方法
  async getTagsByColor(color: string): Promise<Tag[]> {
    const response = await api.get(`/tags/by-color/${color}`);
    return response.data;
  },
};
```

#### 2. 创建React Query Hook

```typescript
// tag-query.ts
export function useTagsByColor(color: string) {
  return useQuery({
    queryKey: ['tags', 'by-color', color],
    queryFn: () => tagService.getTagsByColor(color),
    enabled: !!color,
  });
}
```

#### 3. 在组件中使用

```typescript
// your-component.tsx
const { data: tags } = useTagsByColor('#FF5733');
```

### 代码规范

**命名规范**:
- 组件: `PascalCase` (例如: `TagSelector`)
- 函数: `camelCase` (例如: `createTag`)
- 常量: `UPPER_SNAKE_CASE` (例如: `MAX_TAG_LENGTH`)
- 文件: `kebab-case` (例如: `tag-selector.tsx`)

**TypeScript**:
- 使用严格模式
- 明确类型定义
- 避免使用 `any`

**注释**:
- 复杂逻辑添加注释
- 使用中文注释说明业务逻辑
- 公共API添加JSDoc

### 测试

#### 运行测试

```bash
# 单元测试
npm run test

# E2E测试
npm run test:e2e

# 测试覆盖率
npm run test:coverage
```

#### 编写测试

```typescript
// tag-selector.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { TagSelector } from './tag-selector';

describe('TagSelector', () => {
  it('should show create button for new tag', () => {
    render(<TagSelector value={[]} onChange={jest.fn()} />);

    const input = screen.getByPlaceholderText('选择标签...');
    fireEvent.change(input, { target: { value: 'New Tag' } });

    expect(screen.getByText(/创建标签/)).toBeInTheDocument();
  });
});
```

### 调试

#### 前端调试

```javascript
// 在浏览器控制台启用调试
localStorage.setItem('debug', 'tag:*');

// 查看React Query缓存
import { useQueryClient } from '@tanstack/react-query';
const queryClient = useQueryClient();
console.log(queryClient.getQueryData(['tags']));
```

#### 后端调试

```bash
# 查看后端日志
cd apps/server
npm run start:dev | grep -i tag
```

---

## 文档索引

### 完整文档列表

| 文档 | 描述 | 适用对象 |
|------|------|---------|
| [TAG_FEATURE.md](TAG_FEATURE.md) | 功能需求和规格说明 | 产品经理、开发者 |
| [TAG_IMPLEMENTATION_SUMMARY.md](TAG_IMPLEMENTATION_SUMMARY.md) | 后端实现详解 | 后端开发者 |
| [TAG_FRONTEND_IMPLEMENTATION.md](TAG_FRONTEND_IMPLEMENTATION.md) | 前端实现详解 | 前端开发者 |
| [TAG_TESTING_GUIDE.md](TAG_TESTING_GUIDE.md) | 测试指南和测试用例 | 测试工程师 |
| [TAG_QUICK_START.md](TAG_QUICK_START.md) | 快速启动指南 | 所有人 |
| [TAG_FEATURE_SUMMARY.md](TAG_FEATURE_SUMMARY.md) | 功能和技术总结 | 技术负责人 |
| [TAG_COMPLETION_REPORT.md](TAG_COMPLETION_REPORT.md) | 项目完成报告 | 项目经理 |
| [TAG_README.md](TAG_README.md) | 本文档 | 所有人 |

### 文档导航

**新手入门**:
1. 阅读 [TAG_README.md](TAG_README.md) (本文档)
2. 按照 [TAG_QUICK_START.md](TAG_QUICK_START.md) 配置环境
3. 参考 [TAG_TESTING_GUIDE.md](TAG_TESTING_GUIDE.md) 进行测试

**开发者**:
1. 阅读 [TAG_FRONTEND_IMPLEMENTATION.md](TAG_FRONTEND_IMPLEMENTATION.md)
2. 查看 [TAG_IMPLEMENTATION_SUMMARY.md](TAG_IMPLEMENTATION_SUMMARY.md)
3. 参考 [TAG_FEATURE_SUMMARY.md](TAG_FEATURE_SUMMARY.md)

**项目管理**:
1. 查看 [TAG_COMPLETION_REPORT.md](TAG_COMPLETION_REPORT.md)
2. 阅读 [TAG_FEATURE.md](TAG_FEATURE.md)

---

## 常见问题

### Q1: 如何启动开发环境？

**A**: 请参考 [TAG_QUICK_START.md](TAG_QUICK_START.md) 文档。

### Q2: 标签数量有限制吗？

**A**: 没有硬性限制，但建议每个工作空间不超过1000个标签以保证性能。

### Q3: 可以为标签添加图标吗？

**A**: 当前版本不支持，但已列入未来改进计划。

### Q4: 如何批量为多个页面添加标签？

**A**: 当前版本需要逐个页面操作，批量操作功能已列入改进计划。

### Q5: 标签可以跨工作空间共享吗？

**A**: 不可以，标签是工作空间级别的，每个工作空间有独立的标签集。

### Q6: 删除标签后可以恢复吗？

**A**: 使用软删除机制，技术上可以恢复，但需要数据库管理员操作。

### Q7: 前端构建失败怎么办？

**A**:
```bash
# 清理缓存
rm -rf node_modules/.vite
rm -rf dist

# 重新安装依赖
npm install

# 重新构建
npm run build
```

### Q8: API请求失败怎么办？

**A**:
1. 检查后端服务器是否运行
2. 检查网络连接
3. 查看浏览器控制台错误
4. 检查API端点配置

### Q9: 如何贡献代码？

**A**:
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

### Q10: 在哪里报告问题？

**A**:
- GitHub Issues: [项目地址]/issues
- 邮件: help@docmost.com

---

## 性能优化建议

### 前端优化

1. **使用虚拟滚动**: 当标签数量超过100时
2. **启用缓存**: 合理设置React Query缓存时间
3. **代码分割**: 懒加载标签管理页面
4. **图片优化**: 如果添加标签图标功能

### 后端优化

1. **数据库索引**: 确保关键字段有索引
2. **查询优化**: 使用分页和过滤
3. **缓存策略**: 使用Redis缓存热点数据
4. **批量操作**: 支持批量创建和更新

---

## 安全注意事项

### 输入验证

- ✅ 标签名称长度限制（1-50字符）
- ✅ 颜色格式验证（HEX格式）
- ✅ SQL注入防护（参数化查询）
- ✅ XSS防护（React自动转义）

### 权限控制

- ✅ 用户认证检查
- ✅ 工作空间隔离
- ✅ 页面权限验证

### 数据保护

- ✅ 软删除机制
- ✅ 外键约束
- ✅ 事务处理

---

## 更新日志

### v1.0.0 (2026-01-29)

**新增功能**:
- ✅ 标签CRUD操作
- ✅ 页面标签关联
- ✅ 标签管理页面
- ✅ 标签选择器组件
- ✅ 快速创建标签功能
- ✅ 标签颜色自定义
- ✅ 标签搜索和分页

**技术改进**:
- ✅ TypeScript类型定义
- ✅ React Query状态管理
- ✅ 表单验证（Zod）
- ✅ 错误处理和通知

**文档**:
- ✅ 8份详细文档
- ✅ 代码注释
- ✅ 使用指南

---

## 路线图

### 短期计划（1-2周）

- [ ] 完成集成测试
- [ ] 性能优化
- [ ] 用户反馈收集

### 中期计划（1-2月）

- [ ] 标签分组
- [ ] 标签模板
- [ ] 批量操作
- [ ] 高级搜索

### 长期计划（3-6月）

- [ ] AI标签建议
- [ ] 标签统计分析
- [ ] GraphQL支持
- [ ] 企业功能

---

## 贡献者

感谢所有为标签功能做出贡献的开发者！

---

## 许可证

本项目遵循 [LICENSE](LICENSE) 开源协议。

---

## 联系我们

- **GitHub**: [项目地址]
- **邮件**: help@docmost.com
- **文档**: https://docs.docmost.com
- **社区**: [Discord/Slack链接]

---

**最后更新**: 2026-01-29
**版本**: 1.0.0
**维护者**: Docmost Team

---

## 快速链接

- [🚀 快速开始](#快速开始)
- [📚 文档索引](#文档索引)
- [❓ 常见问题](#常见问题)
- [🛠️ 开发指南](#开发指南)
- [📝 更新日志](#更新日志)
