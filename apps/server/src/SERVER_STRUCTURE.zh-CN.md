# Docmost 服务端源码结构说明

本文档详细说明了 `apps/server/src` 目录下所有文件和模块的作用。

## 目录结构概览

```
apps/server/src/
├── main.ts                    # 应用程序入口文件
├── app.module.ts              # 根模块
├── app.controller.ts          # 根控制器
├── app.service.ts             # 根服务
├── core/                      # 核心业务模块
├── database/                  # 数据库相关
├── collaboration/             # 实时协作功能
├── integrations/              # 第三方集成
├── common/                    # 公共工具和组件
├── ws/                        # WebSocket 通信
└── ee/                        # 企业版功能（可选）
```

---

## 1. 应用程序入口

### main.ts
**作用**: 应用程序启动入口文件
- 创建 NestJS 应用实例（使用 Fastify 适配器）
- 配置全局中间件、管道、拦截器
- 设置 WebSocket 适配器（Redis）
- 注册 Fastify 插件（multipart、cookie）
- 配置 CORS、全局前缀、日志
- 监听端口并启动服务

### app.module.ts
**作用**: 根模块，整合所有功能模块
- 导入核心业务模块（CoreModule）
- 导入数据库模块（DatabaseModule）
- 导入集成模块（存储、邮件、队列等）
- 配置 Redis 连接
- 动态加载企业版模块（如果存在）

### app.controller.ts
**作用**: 根控制器，处理根路径请求

### app.service.ts
**作用**: 根服务，提供应用级别的业务逻辑

---

## 2. 核心业务模块 (core/)

### core.module.ts
**作用**: 核心业务模块的聚合模块
- 整合所有核心功能模块
- 配置域名中间件（DomainMiddleware）
- 排除特定路由不应用中间件

### 2.1 认证模块 (auth/)

#### auth.module.ts
**作用**: 认证模块配置
- 配置 JWT 策略
- 注册认证服务和控制器

#### auth.controller.ts
**作用**: 认证相关的 HTTP 端点
- 用户登录、注册
- 密码重置、修改密码
- 管理员账户创建
- Token 验证

#### auth.util.ts
**作用**: 认证工具函数
- 密码加密和验证
- Token 生成和解析

#### auth.constants.ts
**作用**: 认证相关常量定义

#### token.module.ts
**作用**: Token 管理模块

#### services/
- **auth.service.ts**: 认证核心业务逻辑
- **signup.service.ts**: 用户注册逻辑
- **token.service.ts**: Token 管理服务

#### strategies/
- **jwt.strategy.ts**: JWT 认证策略实现

#### guards/
- **setup.guard.ts**: 初始化设置守卫

#### dto/
- **login.dto.ts**: 登录数据传输对象
- **create-user.dto.ts**: 创建用户 DTO
- **create-admin-user.dto.ts**: 创建管理员 DTO
- **change-password.dto.ts**: 修改密码 DTO
- **forgot-password.dto.ts**: 忘记密码 DTO
- **password-reset.dto.ts**: 密码重置 DTO
- **jwt-payload.ts**: JWT 载荷定义
- **verify-user-token.dto.ts**: 验证用户 Token DTO

### 2.2 用户模块 (user/)

#### user.module.ts
**作用**: 用户模块配置

#### user.controller.ts
**作用**: 用户管理 HTTP 端点
- 获取用户信息
- 更新用户资料
- 用户列表查询

#### user.service.ts
**作用**: 用户业务逻辑
- 用户 CRUD 操作
- 用户权限管理

#### dto/
- **update-user.dto.ts**: 更新用户信息 DTO

### 2.3 工作空间模块 (workspace/)

#### workspace.module.ts
**作用**: 工作空间模块配置

#### workspace.constants.ts
**作用**: 工作空间相关常量

#### controllers/
- **workspace.controller.ts**: 工作空间管理端点
  - 创建、更新、删除工作空间
  - 工作空间成员管理
  - 邀请管理

#### services/
- **workspace.service.ts**: 工作空间核心业务逻辑
- **workspace-invitation.service.ts**: 工作空间邀请服务

#### dto/
- **create-workspace.dto.ts**: 创建工作空间 DTO
- **update-workspace.dto.ts**: 更新工作空间 DTO
- **delete-workspace.dto.ts**: 删除工作空间 DTO
- **invitation.dto.ts**: 邀请相关 DTO
- **remove-workspace-user.dto.ts**: 移除成员 DTO
- **update-workspace-user-role.dto.ts**: 更新成员角色 DTO
- **check-hostname.dto.ts**: 检查主机名 DTO

### 2.4 空间模块 (space/)

#### space.module.ts
**作用**: 空间模块配置

#### space.controller.ts
**作用**: 空间管理 HTTP 端点
- 创建、更新、删除空间
- 空间成员管理
- 空间权限控制

#### services/
- **space.service.ts**: 空间核心业务逻辑
- **space-member.service.ts**: 空间成员管理服务

#### dto/
- **create-space.dto.ts**: 创建空间 DTO
- **update-space.dto.ts**: 更新空间 DTO
- **delete-space.dto.ts**: 删除空间 DTO
- **space-id.dto.ts**: 空间 ID DTO
- **add-space-members.dto.ts**: 添加成员 DTO
- **remove-space-member.dto.ts**: 移除成员 DTO
- **update-space-member-role.dto.ts**: 更新成员角色 DTO

### 2.5 页面模块 (page/)

#### page.module.ts
**作用**: 页面模块配置

#### page.controller.ts
**作用**: 页面管理 HTTP 端点
- 创建、更新、删除页面
- 页面移动、复制
- 页面历史记录
- 回收站管理

#### services/
- **page.service.ts**: 页面核心业务逻辑
- **page-history.service.ts**: 页面历史记录服务
- **trash-cleanup.service.ts**: 回收站清理服务

#### dto/
- **create-page.dto.ts**: 创建页面 DTO
- **update-page.dto.ts**: 更新页面 DTO
- **page.dto.ts**: 页面数据 DTO
- **move-page.dto.ts**: 移动页面 DTO
- **duplicate-page.dto.ts**: 复制页面 DTO
- **deleted-page.dto.ts**: 已删除页面 DTO
- **recent-page.dto.ts**: 最近页面 DTO
- **sidebar-page.dto.ts**: 侧边栏页面 DTO

### 2.6 附件模块 (attachment/)

#### attachment.module.ts
**作用**: 附件模块配置

#### attachment.controller.ts
**作用**: 附件管理 HTTP 端点
- 文件上传
- 文件下载
- 附件删除

#### attachment.constants.ts
**作用**: 附件相关常量（文件大小限制、类型等）

#### attachment.utils.ts
**作用**: 附件工具函数

#### services/
- **attachment.service.ts**: 附件业务逻辑

#### processors/
- **attachment.processor.ts**: 附件异步处理器（队列任务）

#### dto/
- **attachment.dto.ts**: 附件数据 DTO

### 2.7 评论模块 (comment/)

#### comment.module.ts
**作用**: 评论模块配置

#### comment.controller.ts
**作用**: 评论管理 HTTP 端点
- 创建、更新、删除评论
- 评论列表查询

#### comment.service.ts
**作用**: 评论业务逻辑

#### dto/
- **create-comment.dto.ts**: 创建评论 DTO
- **update-comment.dto.ts**: 更新评论 DTO
- **comments.input.ts**: 评论查询输入

### 2.8 搜索模块 (search/)

#### search.module.ts
**作用**: 搜索模块配置

#### search.controller.ts
**作用**: 搜索 HTTP 端点

#### search.service.ts
**作用**: 搜索业务逻辑
- 全文搜索
- 页面搜索
- 附件搜索

#### dto/
- **search.dto.ts**: 搜索请求 DTO
- **search-response.dto.ts**: 搜索响应 DTO

### 2.9 用户组模块 (group/)

#### group.module.ts
**作用**: 用户组模块配置

#### group.controller.ts
**作用**: 用户组管理 HTTP 端点
- 创建、更新、删除用户组
- 用户组成员管理

#### services/
- **group.service.ts**: 用户组业务逻辑
- **group-user.service.ts**: 用户组成员管理服务

#### dto/
- **create-group.dto.ts**: 创建用户组 DTO
- **update-group.dto.ts**: 更新用户组 DTO
- **group-id.dto.ts**: 用户组 ID DTO
- **add-group-user.dto.ts**: 添加成员 DTO
- **remove-group-user.dto.ts**: 移除成员 DTO

### 2.10 分享模块 (share/)

#### share.module.ts
**作用**: 分享模块配置

#### share.controller.ts
**作用**: 分享管理 HTTP 端点
- 创建、删除分享链接
- 分享权限管理

#### share-seo.controller.ts
**作用**: 分享页面 SEO 优化控制器

#### share.service.ts
**作用**: 分享业务逻辑

#### share.util.ts
**作用**: 分享工具函数

#### dto/
- **share.dto.ts**: 分享数据 DTO

### 2.11 权限控制模块 (casl/)

#### casl.module.ts
**作用**: CASL 权限控制模块配置

#### abilities/
- **workspace-ability.factory.ts**: 工作空间权限工厂
- **space-ability.factory.ts**: 空间权限工厂

#### interfaces/
- **workspace-ability.type.ts**: 工作空间权限类型定义
- **space-ability.type.ts**: 空间权限类型定义

---

## 3. 数据库模块 (database/)

### database.module.ts
**作用**: 数据库模块配置
- 配置数据库连接
- 注册所有仓储（Repository）

### migrate.ts
**作用**: 数据库迁移脚本执行器

### utils.ts
**作用**: 数据库工具函数

### 3.1 仓储层 (repos/)

#### page/
- **page.repo.ts**: 页面数据访问层
- **page-history.repo.ts**: 页面历史记录数据访问

#### space/
- **space.repo.ts**: 空间数据访问层
- **space-member.repo.ts**: 空间成员数据访问
- **utils.ts**: 空间相关工具函数
- **types.ts**: 空间类型定义

#### user/
- **user.repo.ts**: 用户数据访问层

#### workspace/
- **workspace.repo.ts**: 工作空间数据访问层

#### group/
- **group.repo.ts**: 用户组数据访问层
- **group-user.repo.ts**: 用户组成员数据访问

#### comment/
- **comment.repo.ts**: 评论数据访问层

#### attachment/
- **attachment.repo.ts**: 附件数据访问层

#### share/
- **share.repo.ts**: 分享数据访问层

#### backlink/
- **backlink.repo.ts**: 反向链接数据访问层

#### user-token/
- **user-token.repo.ts**: 用户 Token 数据访问层

### 3.2 数据库迁移 (migrations/)

所有迁移文件按时间戳命名，包括：
- **20240324T085400-uuid_v7_fn.ts**: UUID v7 函数
- **20240324T085500-workspaces.ts**: 工作空间表
- **20240324T085600-users.ts**: 用户表
- **20240324T085700-groups.ts**: 用户组表
- **20240324T085900-spaces.ts**: 空间表
- **20240324T086300-pages.ts**: 页面表
- **20240324T086400-page_history.ts**: 页面历史表
- **20240324T086600-comments.ts**: 评论表
- **20240324T086700-attachments.ts**: 附件表
- **20240324T086800-pages-tsvector-trigger.ts**: 页面全文搜索触发器
- **20240903T124647-user-tokens.ts**: 用户 Token 表
- **20241218T223249-backlinks.ts**: 反向链接表
- **20250106T195516-billing.ts**: 计费表
- **20250118T194658-sso-auth.ts**: SSO 认证
- **20250222T114520-add_license_key_to_workspace.ts**: 许可证密钥
- **20250408T191830-shares.ts**: 分享表
- **20250521T154949-file_tasks.ts**: 文件任务表
- **20250715T070817-mfa.ts**: 多因素认证
- **20250831T191600-add-group-sync-to-auth-providers.ts**: 组同步
- **20250831T202306-ldap-auth.ts**: LDAP 认证
- **20250901T184612-attachments-search.ts**: 附件搜索
- **20250912T101500-api-keys.ts**: API 密钥

### 3.3 分页 (pagination/)

- **pagination.ts**: 分页逻辑实现
- **pagination-options.ts**: 分页选项定义

### 3.4 类型定义 (types/)

- **db.d.ts**: 数据库类型声明
- **db.interface.ts**: 数据库接口定义
- **kysely.types.ts**: Kysely ORM 类型
- **entity.types.ts**: 实体类型定义
- **embeddings.types.ts**: 嵌入向量类型

### 3.5 监听器 (listeners/)

- **workspace.listener.ts**: 工作空间事件监听器
- **space.listener.ts**: 空间事件监听器
- **page.listener.ts**: 页面事件监听器

### 3.6 辅助工具 (helpers/)

- **helpers.ts**: 数据库辅助函数

### 3.7 服务 (services/)

- **migration.service.ts**: 数据库迁移服务

---

## 4. 实时协作模块 (collaboration/)

### collaboration.module.ts
**作用**: 协作模块配置

### collaboration.gateway.ts
**作用**: 协作 WebSocket 网关

### collaboration.handler.ts
**作用**: 协作事件处理器

### collaboration.util.ts
**作用**: 协作工具函数

### 4.1 适配器 (adapter/)

- **collab-ws.adapter.ts**: 协作 WebSocket 适配器

### 4.2 扩展 (extensions/)

- **authentication.extension.ts**: 认证扩展
- **logger.extension.ts**: 日志扩展
- **persistence.extension.ts**: 持久化扩展

#### redis-sync/
- **redis-sync.extension.ts**: Redis 同步扩展
- **collab-proxy-socket.ts**: 协作代理 Socket
- **ws-socket-wrapper.ts**: WebSocket 包装器
- **redis-sync.types.ts**: Redis 同步类型定义
- **index.ts**: 导出文件

### 4.3 监听器 (listeners/)

- **history.listener.ts**: 历史记录监听器

### 4.4 独立服务器 (server/)

- **collab-main.ts**: 协作服务器入口
- **collab-app.module.ts**: 协作应用模块
- **collaboration.controller.ts**: 协作控制器

---

## 5. 集成模块 (integrations/)

### 5.1 环境配置 (environment/)

#### environment.module.ts
**作用**: 环境配置模块

#### environment.service.ts
**作用**: 环境变量服务

#### environment.validation.ts
**作用**: 环境变量验证

#### domain.service.ts
**作用**: 域名服务

### 5.2 存储 (storage/)

#### storage.module.ts
**作用**: 存储模块配置

#### storage.service.ts
**作用**: 存储服务抽象层

#### storage.utils.ts
**作用**: 存储工具函数

#### constants/
- **storage.constants.ts**: 存储常量

#### drivers/
- **local.driver.ts**: 本地文件系统驱动
- **s3.driver.ts**: AWS S3 驱动
- **index.ts**: 驱动导出

#### interfaces/
- **storage-driver.interface.ts**: 存储驱动接口
- **storage.interface.ts**: 存储接口定义
- **index.ts**: 接口导出

#### providers/
- **storage.provider.ts**: 存储提供者

### 5.3 邮件 (mail/)

#### mail.module.ts
**作用**: 邮件模块配置

#### mail.service.ts
**作用**: 邮件发送服务

#### mail.utils.ts
**作用**: 邮件工具函数

#### mail.constants.ts
**作用**: 邮件常量

#### drivers/
- **smtp.driver.ts**: SMTP 驱动
- **postmark.driver.ts**: Postmark 驱动
- **log.driver.ts**: 日志驱动（开发环境）
- **index.ts**: 驱动导出

#### drivers/interfaces/
- **mail-driver.interface.ts**: 邮件驱动接口

#### interfaces/
- **mail.interface.ts**: 邮件接口
- **mail.message.ts**: 邮件消息定义
- **index.ts**: 接口导出

#### providers/
- **mail.provider.ts**: 邮件提供者

#### processors/
- **email.processor.ts**: 邮件队列处理器

### 5.4 队列 (queue/)

#### queue.module.ts
**作用**: 队列模块配置

#### constants/
- **queue.constants.ts**: 队列常量
- **queue.interface.ts**: 队列接口
- **index.ts**: 常量导出

#### processors/
- **backlinks.processor.ts**: 反向链接处理器

### 5.5 健康检查 (health/)

#### health.module.ts
**作用**: 健康检查模块

#### health.controller.ts
**作用**: 健康检查端点

#### postgres.health.ts
**作用**: PostgreSQL 健康检查

#### redis.health.ts
**作用**: Redis 健康检查

### 5.6 导入导出 (import/ & export/)

#### export/
- **export.module.ts**: 导出模块
- **export.controller.ts**: 导出控制器
- **export.service.ts**: 导出服务
- **utils.ts**: 导出工具函数
- **dto/export-dto.ts**: 导出 DTO

#### import/
- **import.module.ts**: 导入模块
- **import.controller.ts**: 导入控制器
- **file-task.controller.ts**: 文件任务控制器

##### services/
- **import.service.ts**: 导入服务
- **import-attachment.service.ts**: 附件导入服务
- **file-import-task.service.ts**: 文件导入任务服务

##### processors/
- **file-task.processor.ts**: 文件任务处理器

##### utils/
- **file.utils.ts**: 文件工具函数
- **import.utils.ts**: 导入工具函数
- **import-formatter.ts**: 导入格式化器

##### dto/
- **import-dto.ts**: 导入 DTO
- **file-task-dto.ts**: 文件任务 DTO

### 5.7 Redis (redis/)

- **redis-config.service.ts**: Redis 配置服务

### 5.8 安全 (security/)

#### security.module.ts
**作用**: 安全模块

#### robots.txt.controller.ts
**作用**: robots.txt 控制器

#### version.controller.ts
**作用**: 版本信息控制器

#### version.service.ts
**作用**: 版本服务

### 5.9 静态文件 (static/)

- **static.module.ts**: 静态文件服务模块

### 5.10 遥测 (telemetry/)

- **telemetry.module.ts**: 遥测模块
- **telemetry.service.ts**: 遥测服务（匿名使用统计）

### 5.11 事务性邮件 (transactional/)

#### css/
- **styles.ts**: 邮件样式

#### utils/
- **utils.ts**: 邮件工具函数

#### emails/
邮件模板文件

#### partials/
邮件部分模板

---

## 6. 公共模块 (common/)

### 6.1 装饰器 (decorators/)

- **auth-user.decorator.ts**: 获取当前认证用户装饰器
- **auth-workspace.decorator.ts**: 获取当前工作空间装饰器
- **public.decorator.ts**: 公开路由装饰器（跳过认证）
- **skip-transform.decorator.ts**: 跳过响应转换装饰器

### 6.2 守卫 (guards/)

- **jwt-auth.guard.ts**: JWT 认证守卫

### 6.3 拦截器 (interceptors/)

- **http-response.interceptor.ts**: HTTP 响应转换拦截器
- **file.interceptor.ts**: 文件上传拦截器

### 6.4 中间件 (middlewares/)

- **domain.middleware.ts**: 域名解析中间件（多租户支持）

### 6.5 日志 (logger/)

- **logger.module.ts**: 日志模块
- **pino.config.ts**: Pino 日志配置
- **internal-log-filter.ts**: 内部日志过滤器

### 6.6 验证器 (validator/)

- **is-iso6391.ts**: ISO 639-1 语言代码验证器

### 6.7 事件 (events/)

- **event.contants.ts**: 事件常量定义

### 6.8 辅助工具 (helpers/)

- **utils.ts**: 通用工具函数
- **constants.ts**: 常量定义
- **file.helper.ts**: 文件辅助函数
- **html-escaper.ts**: HTML 转义工具
- **nanoid.utils.ts**: NanoID 生成工具
- **index.ts**: 导出文件

#### prosemirror/
- **utils.ts**: ProseMirror 工具函数

##### html/
- **generateHTML.ts**: 生成 HTML
- **generateJSON.ts**: 生成 JSON
- **getHTMLFromFragment.ts**: 从片段获取 HTML
- **index.ts**: 导出文件

#### types/
- **permission.ts**: 权限类型定义
- **export-metadata.types.ts**: 导出元数据类型

---

## 7. WebSocket 模块 (ws/)

### ws.module.ts
**作用**: WebSocket 模块配置

### ws.gateway.ts
**作用**: WebSocket 网关

### adapter/
- **ws-redis.adapter.ts**: Redis WebSocket 适配器（支持多实例）

---

## 8. 企业版模块 (ee/)

**作用**: 企业版功能（需要许可证）
- 单点登录（SSO）
- LDAP 集成
- 多因素认证（MFA）
- 计费功能
- API 密钥管理
- 高级权限控制

---

## 技术栈

- **框架**: NestJS
- **HTTP 服务器**: Fastify
- **数据库**: PostgreSQL
- **ORM**: Kysely
- **缓存/消息**: Redis
- **WebSocket**: Socket.io
- **实时协作**: Hocuspocus (Yjs)
- **队列**: BullMQ
- **日志**: Pino
- **验证**: class-validator
- **权限**: CASL

---

## 架构特点

1. **模块化设计**: 采用 NestJS 模块化架构，各功能模块独立且可复用
2. **多租户支持**: 通过域名中间件实现工作空间隔离
3. **实时协作**: 基于 Yjs 和 WebSocket 的实时文档协作
4. **可扩展存储**: 支持本地文件系统和 S3 兼容存储
5. **灵活邮件**: 支持 SMTP、Postmark 等多种邮件驱动
6. **队列处理**: 使用 BullMQ 处理异步任务
7. **权限控制**: 基于 CASL 的细粒度权限管理
8. **企业功能**: 可选的企业版功能模块

---

## 数据流

```
客户端请求
    ↓
Fastify HTTP 服务器
    ↓
全局中间件（域名解析、认证）
    ↓
控制器（Controller）
    ↓
服务层（Service）
    ↓
仓储层（Repository）
    ↓
数据库（PostgreSQL）
```

## 实时协作流程

```
客户端 WebSocket
    ↓
Redis 适配器（多实例同步）
    ↓
Hocuspocus 服务器
    ↓
Yjs 文档同步
    ↓
持久化到数据库
```

---

## 开发建议

1. **添加新功能**: 在 `core/` 目录下创建新模块
2. **数据库变更**: 在 `database/migrations/` 创建迁移文件
3. **第三方集成**: 在 `integrations/` 目录添加集成模块
4. **公共工具**: 放在 `common/helpers/` 目录
5. **测试文件**: 与源文件同目录，使用 `.spec.ts` 后缀

---

**文档生成时间**: 2026-01-28
**Docmost 版本**: 基于当前代码库
