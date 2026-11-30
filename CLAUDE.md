# Orange-HIS 项目协作说明

本文件放在仓库根目录，供 Qoder、Claude Desktop、Claude Code 等客户端共同读取。
前端细节见 `vue/orange-his-frontend/.claude/CLAUDE.md`，契约见 `contracts/` 与 `docs/`。

## 1. 项目定位

- 开源医院信息系统（HIS）管理端，目标是可交付医院的完整系统；当前是演示级前端 + mock，后端尚未开工。
- 前端：Vue 3 + Vite + Element Plus + Pinia + Vue Router + ECharts，纯 JavaScript。
- 22 个业务模块、47 个页签；侧边栏二级菜单已实现；测试基线 167 条。
- 所有数据为虚构、脱敏的演示数据，不用于诊断、治疗、真实资金结算或对外服务调用。

## 2. 目录

```
orange-his/
├── CLAUDE.md                    # 本文件：跨客户端协作说明
├── docs/                        # API 约定、角色权限、领域文档
├── contracts/openapi.yaml       # 接口唯一事实来源（门诊切片）
├── .githooks/                   # 提交 hook
├── vue/orange-his-frontend/     # 前端与 mock
└── java/                        # 后端（待开工）
```

## 3. 当前阶段

- v0.1 只做门诊纵向切片：认证、机构、患者、挂号、收费、排班。
- 一次只开一条业务线；其他模块在菜单里标“规划中”，不要同时半成品。
- 顺序：冻结契约 → 补 mock/前端 → 后端模块化单体 → 契约测试与 E2E。

## 4. 契约与文档

改接口或改业务规则之前，先看这些文件：

- `contracts/openapi.yaml`：接口、字段、状态码、权限标注
- `docs/api-conventions.md`：响应、错误码、分页、认证、并发、权限约定
- `docs/roles-permissions.md`：角色、权限码、菜单与接口映射
- `docs/domain/outpatient.md`：门诊实体、状态机、联动、验收用例
- `docs/README.md`：文档索引与下一批计划

规则：先改契约，再同步 mock、前端和测试；后端不得单方面改变响应形状。

## 5. 技术决策

- 前端保持 Vue 3 + Element Plus，不引入第二套 UI 库。
- 数据库尚未最终拍板；当前建议 PostgreSQL 主库 + Redis + MinIO。
- MongoDB 只用于派生的患者 360/CDR 读模型，不作为交易主库；打印/证明不需要 Mongo。
- Oracle 仅在明确客户强制时增加方言，不作为默认。
- 后端先模块化单体，不先上微服务；按业务模块分 schema。
- 不随意升级框架大版本或引入新依赖；必须升级时单独开 PR 并记录 ADR。

## 6. 开发规则

- 纵向切片交付；每个切片要有契约、迁移、接口、页面、测试、验收用例。
- 每次改动后运行：
  - 前端：`npm run lint`、`npm run test`、`npm run build`
  - 后端（待建）：编译、单元测试、契约测试
- 医疗边界：不生成诊断、用药建议、医保待遇结论；不接真实支付、医保、短信、院外接口。
- 不提交真实患者数据、密钥、令牌、`.env`、数据库连接信息。
- 权限、状态机、`version` 乐观锁、审计日志是引擎不变量，不得为了 UI 方便削弱。
- 已知 P0：
  1. `/api-integration` 直链/刷新被 `/api` 代理拦截返回 502。
  2. 业务页直接刷新后机构/科室上下文丢失，顶栏显示“请选择”。

## 7. Git 提交与 AI 署名

### 7.1 原则

- 作者（author）始终是人类的 GitHub 账号。
- 只有**实际由 Claude 生成或参与修改**的提交，才加 Claude 的 co-author。
- 如果实际使用的是 DeepSeek 或其他模型，不要署 Claude；用 `Assisted-by:` 说明即可。
- 是否显示 Claude 图标由 git 元数据决定，与使用哪个客户端无关。

### 7.2 提交格式

提交信息最后一段（前面空一行）：

```
feat: 完成门诊挂号

Co-authored-by: Claude <noreply@anthropic.com>
Model: claude-sonnet-4-5
Provider: <中转站或提供方名称>
```

- GitHub 只用 `Co-authored-by` 计算贡献者。
- `Model`、`Provider`、`Assisted-by` 是给人看的来源说明，不会显示成贡献者。
- 如果同一次提交混有多个模型，拆成多个提交，或分别写清楚。

### 7.3 自动追加

仓库已提供 `.githooks/prepare-commit-msg`，默认给提交追加 Claude co-author。
启用一次：

```bash
git config core.hooksPath .githooks
```

如果某次提交不是 Claude 生成，跳过：

```bash
AI_COAUTHOR=none git commit -m "docs: ..."
```

注意：如果提交是通过 GitHub API 或网页直接创建，本地 hook 不会生效，需要手动加 trailer。

### 7.4 GitHub 归属规则

- GitHub 按“已添加到账号并验证的邮箱”映射作者/共同作者，没有“选择账号”步骤。
- `noreply@anthropic.com` 属于 Claude 的 GitHub 身份，不能绑定到个人账号。
- 想让贡献者显示自己，使用自己的 GitHub noreply 邮箱：

```
Co-authored-by: <你的名字> <12345678+<你的用户名>@users.noreply.github.com>
```

- 老提交不会自动补；改写历史并强推会影响别人，除非仓库只有你自己且确认无克隆，否则不建议。
- 贡献者列表只统计默认分支，刷新可能有延迟。

### 7.5 验证

```bash
git log -1 --format='%an <%ae>%n%B'
```

确认作者是你、trailer 存在；推送后提交行应显示“你 and claude”。

## 8. 多客户端协作

- Claude Desktop 打开仓库根目录 `orange-his`，优先读取本文件、`docs/`、`contracts/`。
- 同一时间只让一个客户端修改同一个工作区；并行时使用分支或 `git worktree`。
- 使用中转站时先确认当前模型；只有实际为 Claude 时才署 Claude。
- 会话记录不可依赖：跨会话的决策必须写进 `docs/`、`contracts/` 或 ADR。
- 不要在任何第三方网关中粘贴真实患者数据、密钥或生产配置。

## 9. 前端速查

```bash
cd vue/orange-his-frontend
npm ci
npm run dev     # http://localhost:5173，/api 代理到 localhost:8080
npm run lint
npm run test
npm run build
```

演示账号：`admin` / `123456`，验证码在 mock 模式会打印到控制台。
Mock 业务数据在 `localStorage['orange_his_demo_business_v1']`，清掉即可重置。

## 10. 完成定义

一个切片完成需要同时满足：

- 契约、mock、后端实现三者一致；
- 状态机、跨资源联动、失败零副作用有测试；
- 相关角色能完成自己的路径；
- 刷新、深链、权限不足、空列表、并发冲突都有可见反馈；
- lint、单元测试、契约测试、构建全部通过；
- 文档和已知缺口同步更新。
