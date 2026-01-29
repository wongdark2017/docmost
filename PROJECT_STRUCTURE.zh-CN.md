# Docmost 项目结构文档

## 项目概述

Docmost 是一个开源的协作式 Wiki 和文档软件，采用 Monorepo 架构，使用 pnpm workspace 和 Nx 进行项目管理。

- **版本**: 0.24.1
- **许可证**: AGPL 3.0（核心功能）+ Enterprise Edition（企业功能）
- **技术栈**:
  - 前端：React + TypeScript + Vite + Mantine UI
  - 后端：NestJS + Fastify + PostgreSQL + Redis
  - 编辑器：TipTap (基于 ProseMirror)
  - 实时协作：Hocuspocus + Yjs

---

## 根目录结构

```
docmost/
├── apps/                    # 应用程序目录
├── packages/                # 共享包目录
├── patches/                 # 依赖补丁
├── node_modules/            # 依赖模块
├── .nx/                     # Nx 缓存和配置
├── .git/                    # Git 版本控制
├── docker-compose.yml       # Docker Compose 配置
├── Dockerfile               # Docker 镜像构建文件
├── package.json             # 根项目配置
├── pnpm-lock.yaml          # pnpm 锁文件
├── pnpm-workspace.yaml     # pnpm workspace 配置
├── nx.json                 # Nx 配置文件
├── crowdin.yml             # Crowdin 国际化配置
├── .env.example            # 环境变量示例
├── .gitignore              # Git 忽略文件
├── .npmrc                  # npm 配置
└── README.md               # 项目说明文档
```

### 根目录文件说明

- **docker-compose.yml**: 定义了 PostgreSQL、Redis 等服务的 Docker 容器配置
- **Dockerfile**: 用于构建 Docmost 应用的 Docker 镜像
- **package.json**: 定义了项目的脚本命令、依赖和 workspace 配置
- **nx.json**: Nx 构建系统配置，用于管理 monorepo 的构建和缓存
- **pnpm-workspace.yaml**: 定义了 workspace 包的位置（apps/* 和 packages/*）
- **crowdin.yml**: 配置 Crowdin 翻译平台集成，支持 10+ 种语言
- **.env.example**: 环境变量模板，包含数据库、Redis、JWT 等配置示例

---

## Apps 目录

### apps/client/ - 前端应用

React + TypeScript 构建的单页应用（SPA），使用 Vite 作为构建工具。

#### 目录结构

```
apps/client/
├── src/
│   ├── assets/              # 静态资源（图片、字体等）
│   ├── components/          # 通用组件
│   │   ├── common/          # 通用 UI 组件
│   │   ├── icons/           # 图标组件
│   │   ├── layouts/         # 布局组件
│   │   ├── settings/        # 设置相关组件
│   │   └── ui/              # UI 基础组件
│   ├── features/            # 功能模块（按业务领域划分）
│   │   ├── attachments/     # 附件管理
│   │   ├── auth/            # 认证授权
│   │   ├── comment/         # 评论功能
│   │   ├── editor/          # 富文本编辑器
│   │   ├── file-task/       # 文件任务处理
│   │   ├── group/           # 用户组管理
│   │   ├── home/            # 首页
│   │   ├── page/            # 页面管理
│   │   ├── page-history/    # 页面历史版本
│   │   ├── search/          # 搜索功能
│   │   ├── share/           # 分享功能
│   │   ├── space/           # 空间管理
│   │   ├── user/            # 用户管理
│   │   ├── websocket/       # WebSocket 连接
│   │   └── workspace/       # 工作区管理
│   ├── ee/                  # 企业版功能（Enterprise Edition）
│   │   ├── ai/              # AI 功能
│   │   ├── api-key/         # API 密钥管理
│   │   ├── billing/         # 计费系统
│   │   ├── cloud/           # 云服务集成
│   │   ├── comment/         # 企业版评论功能
│   │   ├── components/      # 企业版组件
│   │   ├── hooks/           # 企业版 Hooks
│   │   ├── licence/         # 许可证管理
│   │   ├── mfa/             # 多因素认证
│   │   ├── pages/           # 企业版页面
│   │   └── security/        # 安全功能
│   ├── hooks/               # 全局 React Hooks
│   ├── lib/                 # 工具库和辅助函数
│   ├── pages/               # 路由页面组件
│   │   ├── auth/            # 认证页面（登录、注册等）
│   │   ├── dashboard/       # 仪表板页面
│   │   ├── page/            # 页面详情
│   │   ├── settings/        # 设置页面
│   │   ├── share/           # 分享页面
│   │   ├── space/           # 空间页面
│   │   └── spaces/          # 空间列表页面
│   ├── App.tsx              # 应用根组件
│   ├── main.tsx             # 应用入口文件
│   ├── theme.ts             # Mantine 主题配置
│   ├── i18n.ts              # 国际化配置
│   └── vite-env.d.ts        # Vite 类型声明
├── public/                  # 公共静态资源
├── package.json             # 前端项目配置
├── vite.config.ts           # Vite 配置文件
├── tsconfig.json            # TypeScript 配置
└── README.md                # 前端项目说明

```

#### 功能模块详解

每个 feature 模块通常包含以下结构：
- **components/**: 该功能的 UI 组件
- **services/**: API 调用服务
- **queries/**: React Query 查询和变更
- **hooks/**: 自定义 Hooks
- **atoms/**: Jotai 状态管理
- **types/**: TypeScript 类型定义

**核心功能模块：**

1. **editor/**: 富文本编辑器
   - 基于 TipTap 构建
   - 支持实时协作、代码高亮、数学公式、图表等
   - 包含多种扩展：Callout、CodeBlock、Drawio、Excalidraw、Mermaid 等

2. **page/**: 页面管理
   - 页面树形结构展示
   - 面包屑导航
   - 页面头部操作
   - 回收站功能

3. **space/**: 空间管理
   - 空间创建、编辑、删除
   - 空间权限管理
   - 空间侧边栏

4. **auth/**: 认证授权
   - 登录、注册、密码重置
   - JWT Token 管理
   - 权限验证

5. **search/**: 搜索功能
   - 全文搜索
   - 搜索结果展示

6. **comment/**: 评论功能
   - 页面评论
   - 评论回复

---

### apps/server/ - 后端应用

基于 NestJS 框架的后端服务，使用 Fastify 作为 HTTP 服务器。

#### 目录结构

```
apps/server/
├── src/
│   ├── collaboration/       # 实时协作服务
│   │   ├── adapter/         # Hocuspocus 适配器
│   │   ├── extensions/      # 协作扩展
│   │   ├── listeners/       # 事件监听器
│   │   └── server/          # 协作服务器
│   ├── common/              # 通用模块
│   │   ├── decorators/      # 自定义装饰器
│   │   ├── events/          # 事件定义
│   │   ├── guards/          # 守卫（权限验证）
│   │   ├── helpers/         # 辅助函数
│   │   ├── interceptors/    # 拦截器
│   │   ├── logger/          # 日志模块
│   │   ├── middlewares/     # 中间件
│   │   └── validator/       # 验证器
│   ├── core/                # 核心业务模块
│   │   ├── attachment/      # 附件管理
│   │   │   ├── dto/         # 数据传输对象
│   │   │   ├── processors/  # 文件处理器
│   │   │   └── services/    # 业务逻辑
│   │   ├── auth/            # 认证授权
│   │   │   ├── dto/
│   │   │   ├── guards/      # 认证守卫
│   │   │   ├── services/
│   │   │   └── strategies/  # Passport 策略
│   │   ├── casl/            # CASL 权限管理
│   │   │   ├── abilities/   # 权限定义
│   │   │   └── interfaces/
│   │   ├── comment/         # 评论模块
│   │   ├── group/           # 用户组模块
│   │   ├── page/            # 页面模块
│   │   ├── search/          # 搜索模块
│   │   ├── share/           # 分享模块
│   │   ├── space/           # 空间模块
│   │   ├── user/            # 用户模块
│   │   └── workspace/       # 工作区模块
│   ├── database/            # 数据库模块
│   │   ├── helpers/         # 数据库辅助函数
│   │   ├── listeners/       # 数据库事件监听
│   │   ├── migrations/      # 数据库迁移文件
│   │   ├── pagination/      # 分页工具
│   │   ├── repos/           # 数据仓库
│   │   ├── services/        # 数据库服务
│   │   └── types/           # 数据库类型定义
│   ├── integrations/        # 第三方集成
│   │   ├── environment/     # 环境配置
│   │   ├── export/          # 导出功能
│   │   ├── health/          # 健康检查
│   │   ├── import/          # 导入功能
│   │   ├── mail/            # 邮件服务
│   │   ├── queue/           # 队列服务（BullMQ）
│   │   ├── redis/           # Redis 集成
│   │   ├── security/        # 安全模块
│   │   ├── static/          # 静态文件服务
│   │   ├── storage/         # 存储服务（S3 等）
│   │   ├── telemetry/       # 遥测数据
│   │   └── transactional/   # 事务邮件
│   ├── ws/                  # WebSocket 模块
│   │   └── adapter/         # WebSocket 适配器
│   ├── ee/                  # 企业版功能
│   ├── app.module.ts        # 应用主模块
│   ├── app.controller.ts    # 应用控制器
│   ├── app.service.ts       # 应用服务
│   └── main.ts              # 应用入口
├── test/                    # 测试文件
├── package.json             # 后端项目配置
├── tsconfig.json            # TypeScript 配置
├── nest-cli.json            # NestJS CLI 配置
└── README.md                # 后端项目说明
```

#### 核心模块详解

**1. collaboration/ - 实时协作**
- 基于 Hocuspocus 和 Yjs 实现
- 支持多人实时编辑
- Redis 适配器用于跨服务器同步
- 包含协作扩展和事件监听器

**2. core/ - 核心业务**

每个核心模块通常包含：
- **Controller**: 处理 HTTP 请求
- **Service**: 业务逻辑实现
- **DTO**: 数据传输对象（请求/响应验证）
- **Module**: NestJS 模块定义

主要业务模块：
- **auth/**: JWT 认证、OAuth、SAML、LDAP 等
- **page/**: 页面 CRUD、版本控制、树形结构
- **space/**: 空间管理、权限控制
- **user/**: 用户管理、个人资料
- **group/**: 用户组管理
- **attachment/**: 文件上传、处理、存储
- **comment/**: 评论系统
- **search/**: 全文搜索（Typesense）
- **share/**: 页面分享链接
- **workspace/**: 工作区设置

**3. database/ - 数据库**
- 使用 Kysely 作为 SQL 查询构建器
- PostgreSQL 数据库
- 包含迁移文件和类型定义
- 数据仓库模式（Repository Pattern）

**4. integrations/ - 集成服务**
- **storage/**: S3 兼容存储（AWS S3、MinIO 等）
- **mail/**: 邮件发送（Nodemailer、Postmark）
- **queue/**: 后台任务队列（BullMQ + Redis）
- **redis/**: Redis 缓存和会话
- **export/**: 导出为 Markdown、PDF 等
- **import/**: 从其他平台导入
- **security/**: 安全策略（CORS、CSP 等）

**5. ws/ - WebSocket**
- 基于 Socket.IO
- 用于实时通知和状态同步
- Redis 适配器支持多实例

---

## Packages 目录

### packages/editor-ext/ - 编辑器扩展

共享的 TipTap 编辑器扩展包，供前后端共同使用。

```
packages/editor-ext/
├── src/
│   ├── lib/                 # 扩展实现
│   └── index.ts             # 导出入口
├── dist/                    # 编译输出
├── package.json
└── tsconfig.json
```

**功能：**
- 自定义 TipTap 扩展
- 编辑器节点和标记定义
- 前后端共享的编辑器逻辑

### packages/ee/ - 企业版

企业版功能的共享代码。

```
packages/ee/
├── License                  # 企业版许可证
└── (企业版代码)
```

**注意：** 此目录下的代码使用 Docmost Enterprise 许可证，不是开源的。

---

## Patches 目录

包含对第三方依赖的补丁文件。

```
patches/
└── react-arborist@3.4.0.patch
```

使用 pnpm 的 `patchedDependencies` 功能应用补丁。

---

## 配置文件说明

### 构建和开发

- **nx.json**: Nx 构建系统配置
  - 定义构建目标和缓存策略
  - 配置任务依赖关系

- **pnpm-workspace.yaml**: Workspace 配置
  ```yaml
  packages:
    - 'apps/*'
    - 'packages/*'
  ```

### Docker

- **Dockerfile**: 多阶段构建
  1. 构建前端和后端
  2. 生产环境镜像

- **docker-compose.yml**: 本地开发环境
  - PostgreSQL 数据库
  - Redis 缓存
  - Docmost 应用

### 环境变量

**.env.example** 包含以下配置：
- 数据库连接（PostgreSQL）
- Redis 连接
- JWT 密钥
- 存储配置（S3）
- 邮件服务配置
- OAuth 配置
- 应用设置

---

## 主要技术栈

### 前端
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 构建工具
- **Mantine**: UI 组件库
- **TipTap**: 富文本编辑器
- **React Query**: 数据获取和缓存
- **Jotai**: 状态管理
- **React Router**: 路由管理
- **i18next**: 国际化
- **Socket.IO Client**: WebSocket 客户端
- **Yjs**: CRDT 协作

### 后端
- **NestJS**: 应用框架
- **Fastify**: HTTP 服务器
- **PostgreSQL**: 关系数据库
- **Kysely**: SQL 查询构建器
- **Redis**: 缓存和队列
- **BullMQ**: 任务队列
- **Hocuspocus**: 协作服务器
- **Passport**: 认证中间件
- **CASL**: 权限管理
- **Typesense**: 全文搜索
- **Socket.IO**: WebSocket 服务器
- **Sharp**: 图像处理
- **Nodemailer**: 邮件发送

### 共享
- **Yjs**: CRDT 数据结构
- **TipTap**: 编辑器核心
- **ProseMirror**: 编辑器基础

---

## 开发脚本

### 根目录脚本

```bash
# 构建所有项目
pnpm build

# 启动生产环境
pnpm start

# 启动协作服务器
pnpm collab

# 开发模式（前端 + 后端）
pnpm dev

# 仅前端开发
pnpm client:dev

# 仅后端开发
pnpm server:dev

# 清理构建产物
pnpm clean
```

### 后端脚本

```bash
# 数据库迁移
pnpm migration:create    # 创建迁移
pnpm migration:up        # 执行迁移
pnpm migration:down      # 回滚迁移
pnpm migration:latest    # 迁移到最新

# 邮件模板开发
pnpm email:dev

# 测试
pnpm test
pnpm test:e2e
```

---

## 企业版功能

以下目录包含企业版功能（需要企业许可证）：

1. **apps/server/src/ee/**: 后端企业功能
2. **apps/client/src/ee/**: 前端企业功能
3. **packages/ee/**: 共享企业代码

**企业版功能包括：**
- AI 辅助写作
- API 密钥管理
- 计费和订阅
- 云服务集成
- 高级评论功能
- 许可证管理
- 多因素认证（MFA）
- 高级安全功能

---

## 数据流架构

### 前端数据流
```
用户操作 → React 组件 → React Query → API 服务 → 后端 API
                    ↓
                  Jotai 状态管理
                    ↓
                  UI 更新
```

### 实时协作流
```
编辑器操作 → Yjs 文档 → Hocuspocus Provider → WebSocket
                                              ↓
                                         协作服务器
                                              ↓
                                         Redis 同步
                                              ↓
                                         其他客户端
```

### 后端数据流
```
HTTP 请求 → Controller → Service → Repository → Database
                ↓
            Guards/Interceptors
                ↓
            DTO 验证
```

---

## 部署架构

### 单机部署
```
Nginx → Docmost (前端 + 后端)
         ↓
    PostgreSQL + Redis
```

### 分布式部署
```
Load Balancer
    ↓
Multiple Docmost Instances
    ↓
PostgreSQL (主从) + Redis Cluster
    ↓
S3 存储
```

---

## 总结

Docmost 是一个功能完整的协作文档平台，采用现代化的技术栈和清晰的架构设计：

- **Monorepo 架构**: 统一管理前后端代码
- **模块化设计**: 功能按领域划分，易于维护和扩展
- **实时协作**: 基于 CRDT 的冲突解决
- **企业级功能**: 支持 SSO、MFA、高级权限等
- **可扩展性**: 支持分布式部署和水平扩展
- **国际化**: 支持 10+ 种语言
- **开源友好**: 核心功能开源，企业功能可选

项目结构清晰，代码组织良好，适合团队协作开发和长期维护。
