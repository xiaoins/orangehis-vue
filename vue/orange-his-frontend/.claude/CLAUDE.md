# Orange-HIS 医疗系统前端

## 1. 项目定位

医院信息管理平台的管理端工作台，纯前端演示项目：Vue 3 + Vite + JavaScript + Element Plus + Pinia + Vue Router + Axios + ECharts。

- 没有真实后端。开发环境默认 `VITE_USE_MOCK=true`，所有接口由 `src/mock/` 拦截；生产配置 `VITE_USE_MOCK=false`，`/api` 经 Vite 代理到 `localhost:8080`（后端尚未实现，同级 `java/` 目录为空）。
- 所有数据均为虚构、脱敏的演示数据。界面与代码必须保留医疗边界：仅供产品演示与流程验证，不用于诊断、治疗、真实资金结算或对外服务调用。
- 不要把业务写成"能上线"的样子：真实支付、医保、短信、院外 HTTP 调用一律 Mock，不产生真实网络请求，也不输出诊断/用药/医保待遇结论。
- 演示账号：`admin` / `123456`，外加登录页 canvas 验证码；mock 模式下验证码会 `console.info` 打印。

## 1.1 契约文档（仓库根目录）

- `../../../contracts/openapi.yaml`：接口唯一事实来源（当前覆盖门诊切片）
- `../../../docs/api-conventions.md`：响应、错误码、分页、认证、并发、权限约定
- `../../../docs/roles-permissions.md`：角色、权限码与菜单/接口映射
- `../../../docs/domain/outpatient.md`：门诊实体、状态机、联动与验收用例

改接口先改契约，再同步 mock、前端和测试；后端实现以契约为准。

## 2. 技术栈与版本注意事项

- 框架在 RC/新大版本通道：`vue` 锁定 `rc`（package.json 的 `overrides` 全量锁 rc）、`vue-router@5`、`pinia@4`、`vite@8`（rolldown）。API 可能与主流 v3/v4 教程不同，先读现有代码或依赖源码，不要凭记忆改接口。
- 纯 JavaScript，无 TypeScript。不要新增 `.ts` 或 `<script lang="ts">`。
- Node 引擎：`^22.18.0 || >=24.12.0`；依赖按 `package-lock.json` 安装，优先 `npm ci`。
- 路径别名 `@` → `src`（见 `vite.config.js`）。
- Element Plus 全量注册并设 `zh-cn` locale；图标从 `@element-plus/icons-vue` 按需 import。
- 构建产物分组在 `vite.config.js`（vendor / element-plus / echarts），改构建配置时保持分组。
- 本机若 `npm install` 报 EPERM（npm 缓存目录不可写），追加 `--cache D:/test/npm-cache`。

## 3. 常用命令

```bash
npm ci                      # 按锁文件安装
npm run dev                 # Vite 开发服务器，5173，/api → localhost:8080
npm run build               # 生产构建到 dist/
npm run lint                # ESLint flat config
npm run test                # Vitest 全量（当前 5 个文件 / 167 条）
npm run format              # Prettier 全量格式化
npx vitest run tests/business.test.js   # 只跑 mock 引擎契约测试
```

## 4. 目录职责

```
src/
├── api/               request.js（唯一请求层）+ modules/（按域拆的接口函数）
├── assets/styles/     variables.css 设计令牌、reset、global(.app-card/.page-container)、business
├── business/          业务配置：modules（菜单页签）+ resources（字段/列/状态机/动作 schema）
├── components/
│   ├── common/        AppLoading / AppEmpty / AppError / VChart
│   ├── dashboard/     工作台卡片（KPI、趋势、科室、床位、手术、预警、消息、快捷入口）
│   ├── business/      通用业务壳：ResourcePanel/Table/Filters/Editor/Detail、PatientQueue、DomainCards、StatStrip、AnalyticsOverview
│   └── layout/        SidebarMenu、HeaderBar、品牌、机构/科室切换、搜索、通知、用户菜单
├── composables/       useDashboard、useBusinessRecords/Mutation/Editor/Presentation、usePermission、useFullscreen
├── constants/         permissions.js（权限码）、dashboard.js（菜单 + 快捷入口）
├── layouts/           MainLayout（侧栏 + 顶栏 + router-view）
├── mock/              index.js（请求分发）、business.js（业务引擎）、workflows.js（跨资源联动）、seeds/（演示数据）、data.js（旧静态数据）
├── router/            routes.js（自动生成业务路由）、guards.js（认证/权限）
├── stores/            user / permission / organization / app
├── utils/             date / format / error(normalizeError)
└── views/             splash / login / dashboard / business(ModuleView, AppDirectory) / error
tests/                 Vitest 测试
design-refs/           UI 基线图（dashboard-ui.png、login-ui.png）
dist/                  旧构建产物，勿改
```

## 5. 架构核心：配置驱动的业务模块

- 22 个业务菜单 = `MENU_GROUPS`（`constants/dashboard.js`）与 `businessModules`（`business/{clinical,stations,technical,operations}.js`）按 `id` 合并。
- `router/routes.js` 从 `MENU_GROUPS` 中 `status === 'ready'` 的条目自动生成路由，全部指向同一个 `views/business/ModuleView.vue`。
- `ModuleView` 按 `route.name` 找模块、按 `route.query.tab` 找页签 → `ResourcePanel` → 通用表格/筛选/分页/详情/编辑（`ResourceTable`、`RecordEditor`、`RecordDetail`），行为全部来自 `businessResources[resource]` schema。
- 结论：大多数"页面"不是 `.vue`，而是 schema + mock 引擎。新增能力优先改配置，不要复制一套页面。
- 路由支持 query 驱动：`?tab=` 切页签、`?action=create` 自动打开新增、`?keyword=` 预填搜索；切换模块/机构/科室会清空当前选中患者。
- 侧边栏二级菜单由 `businessModules[].tabs` 自动派生：只有页签数 > 1 的模块可展开，单页签模块保持平铺。子项与页面页签共用 `route.query.tab`，双向同步；新增模块的 tabs 会自动出现在侧栏，不需要改 `SidebarMenu.vue`。
- 菜单 `status: 'ready' | 'planned'`：`planned` 只显示"规划中"并提示，不建空路由。
- 工作台是独立实现（`views/dashboard` + `components/dashboard` + `composables/useDashboard`），每张卡片各自 loading / success / empty / error，并用序号丢弃过期请求。

## 6. 新增或修改业务资源：改动清单

按顺序改，保持 schema / mock / 测试三者一致：

1. `constants/permissions.js`：新增权限码和 `PERMISSION_LABELS`（角色矩阵展示用）。
2. `constants/dashboard.js`：新增 `MENU_GROUPS` 条目（`id/title/icon/routeName/permission/status`）；需要的话加 `QUICK_ACTIONS`。
3. `business/<domain>.js`：新增 module（`id/description/tabs[{id,label,resource}]`）和 resource schema（`title/description/prefix/createLabel/editable/fields/columns/statuses/initialStatus/actions`）。
4. `mock/seeds/<domain>.js`：每个 resource 至少一条演示数据，字段与 schema 对齐；`patientId` 必须引用 `patients` 里存在且同院区的记录。
5. `mock/workflows.js`：只有需要跨资源联动（占床、扣库存、生成收费/支付/票据、审计、校验前置状态）时才加 effects。
6. `business/index.js`：新资源的写权限和动作权限要加进 `writePermissions` / `actionPermissions`，否则动作会退化为模块权限。
7. `tests/business.test.js`：不要手写重复用例，它的自动遍历会覆盖新 resource；先跑通全量测试再调 UI。
8. 需要特殊卡片/字段控件时，再改 `DomainCards.vue` / `RecordEditor.vue`。

字段类型（`RecordEditor` 支持）：`text`、`textarea`、`select`、`number`（含 `min/max/precision`）、`date`、`patient`、`permissions`；`drugId/supplyId/pathwayId` 由 `useBusinessEditor` 动态转成下拉引用。校验规则在后端 mock 的 `validate()`，前端 `RecordEditor` 做同构提示。

## 7. Mock 后端规则（不要绕过）

- 分发入口 `src/mock/index.js`：按 `${METHOD} ${url}` 匹配；未实现接口抛 404「Mock 未实现接口」。
- 业务引擎 `src/mock/business.js`：`createBusinessService({ storage: localStorage })`，整库 JSON 存在 `localStorage['orange_his_demo_business_v1']`；缓存损坏时回退 seeds。清掉该键即可重置演示数据。
- 鉴权：mock token 为 `mock-token-orange-his`，缺失返回 401；`api/request.js` 收到 401 会清 sessionStorage 并跳登录。
- 列表响应固定为 `{ items, total, page, pageSize, counts, scopeTotal, updatedAt }`；`counts` 是当前范围（忽略 status/keyword）的状态计数。
- 乐观锁：update / action 必须带 `body.version`，与记录 `version` 不一致返回 409「记录已更新，请刷新后重试」。
- 每次写操作自动写 `auditLogs`，并推进 `version / updatedAt / history`。
- 院区隔离：记录都有 `organizationId`（默认 `org-main`），查询按 `organizationId` 过滤。
- 科室过滤存在硬编码映射：`dept-internal → 内科`、`dept-surgery → 外科/普外科`，在 `mock/index.js` 和 `mock/business.js` 各有一份，改动时两处同步。
- 业务不变量在 `mock/workflows.js`：挂号生成待收费、未缴费不能接诊/发药、退费联动票据、入院占床/出院释放并生成结算、库存扣减、接口"测试"只写日志不联网等。失败请求必须整体不落库（测试会断言零副作用）。
- 不要在组件里直接改数据或读写业务 localStorage；所有写操作走 `api/modules/business.js` → mock 引擎。

## 8. 请求层约定

- 所有请求走 `src/api/request.js` 的 `get/post`；组件不得自拼 URL、不得直接 import axios。
- 响应拦截器已解包 `response.data`，API 模块拿到的就是响应体，不要再 `.data`。
- 新接口两处同步：`src/api/modules/<domain>.js` 导出函数 + `src/mock/index.js` 加 case，路径与方法必须一致。
- 错误统一用 `utils/error.js` 的 `normalizeError`，只展示 message，不透传堆栈/SQL。
- 状态组件：加载用 `AppLoading`，空态用 `AppEmpty`，失败用 `AppError`（带重试）。
- 会话：token 在 `sessionStorage['orange_his_token']`，用户缓存在 `orange_his_user`。

主要接口：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 登录（admin / 123456） |
| GET | `/api/auth/me` | 当前用户与权限 |
| POST | `/api/auth/logout` | 登出 |
| GET | `/api/dashboard/{summary,outpatient-trend,department-top,bed-occupancy,surgeries/today,critical-alerts,messages}` | 工作台卡片 |
| GET | `/api/notifications/unread-count` | 未读数 |
| GET | `/api/organizations/accessible`、`/api/departments/accessible` | 院区/科室上下文 |
| GET | `/api/patients/search?keyword=` | 患者搜索，关键词 <2 字返回空 |
| GET | `/api/business/:resource` | 分页列表（page/pageSize/keyword/status/patientId/organizationId/departmentId） |
| GET | `/api/business/:resource/:id` | 详情 |
| POST | `/api/business/:resource` | 新增 |
| POST | `/api/business/:resource/:id/update` | 编辑（仅 `editable` 且处于初始状态） |
| POST | `/api/business/:resource/:id/actions/:actionId` | 状态机动作 |
| GET | `/api/business/overview` | 统计汇总（需 `statistics:view`） |

## 9. 权限模型

- 权限码集中在 `constants/permissions.js`，分三类：模块查看（`*:view`）、业务写/读（如 `registration:manage`、`patient:read`）、动作权限（`business/index.js` 的 `actionPermissions`）。
- 前端权限只负责菜单/按钮/路由展示，安全边界在后端；mock 引擎也做了 `canUseResource` 校验，保留这一层。
- 路由 `meta.permission` 在 `router/guards.js` 校验，失败跳 `/403`；`usePermission` 提供 `hasPermission` 和可见菜单/快捷入口。
- 新增菜单或动作时，同步更新：权限码、标签、角色 seeds（`roles` 使用 `ALL_PERMISSION_CODES`）、路由/菜单、测试。

## 10. 视觉、状态与文案

- 设计令牌在 `assets/styles/variables.css`（`--card-background`、`--border-color`、`--text-secondary`、`--sidebar-width` 等）；scoped 样式优先引用变量。
- 基线图：`design-refs/dashboard-ui.png`、`design-refs/login-ui.png`；需求文档《ORANGE-HIS-FRONTEND-UI-REQUIREMENTS-DESIGN-V1.0》不在仓库内。
- 通用类：`.app-card`、`.page-container`；业务页统一结构 = 面包屑 + 标题 + "Mock 演示环境" 标签 + 描述 + 可选患者队列 + 页签 + 面板 + 免责声明。
- 文案使用中文、面向医院工作人员；页面必须保留"演示 / 不用于诊断治疗 / 不发起真实支付"边界。
- 状态颜色统一走 `statusTone()`（danger / success / primary / warning），不要在组件里另造一套颜色判断。
- 列表/表单必须覆盖 loading、empty、error；768px 以下侧栏变抽屉、分页简化。
- CSV 导出在 `useBusinessPresentation.exportPage`，已做公式注入转义（`= + - @` 前加 `'`），不要删除。

## 11. 代码风格

- Prettier：无分号、单引号、100 列、`trailingComma: all`；ESLint 用 flat config + vue/recommended + prettier。
- 现有配置类文件写法偏紧凑（`business/*.js`、`mock/index.js` 常一行一条配置）；改配置时跟随既有密度，避免整文件重排造成大 diff。
- 组件统一 `<script setup>` + 组合式 API；共享逻辑放 `composables/`，`useXxx` 命名并返回 ref / 方法。
- 组件 PascalCase；业务组件放 `components/business`，通用状态组件放 `components/common`。
- 注释只写"为什么/边界"，现有注释多用于医疗合规和业务不变量，保留。
- 不新增依赖（UI 库、状态库、工具库）除非确有必要；不要改 `package.json` 的 `overrides` 或升级框架大版本。

## 12. 测试

- Vitest + jsdom，`include: ['tests/**/*.test.js']`，配置在 `vite.config.js` 的 `test` 字段。
- `tests/business.test.js`（149 条）是 mock 引擎契约测试：22 模块/资源注册、分页详情权限、状态机、跨资源联动、并发版本、失败回滚、审计日志。
- 改 schema / seeds / workflows / permissions 必须跑全量测试；新增资源靠自动遍历覆盖，但必须保证 seeds 非空、状态合法。
- 组件测试目前只有 `KpiCard`；`date/format/permission` 为纯函数测试。
- 当前基线：5 个文件 167 条全绿。不要带着红灯结束任务。

## 13. 当前完成度与已知缺口（2026-11-30 核对）

已实现：开屏 → 登录 → 工作台；22 个业务模块的通用 CRUD、状态机动作和跨资源联动；4 个医护工作站的候诊/在院患者队列；CSV 导出；系统管理演示页；响应式抽屉侧栏；路由守卫与 401 处理；167 条测试。

缺口与坑：

- 没有真实后端，`java/` 为空，`/api` 代理 8080 只是占位；`VITE_USE_MOCK=false` 时应用基本不可用。
- 所有业务模块共用一个通用壳，没有模块定制页面；深度界面（报告全文、时间轴、图形化看板等）尚未实现。
- 工作台 `critical-alerts` 的 mock 恒返回空数组 → 预警卡永远空态；`summary.items[].comparison` 恒为 `null` → KPI 环比不显示。
- `src/mock/data.js` 的静态 dashboard/trend/alerts/messages 是旧数据，实际工作台数据由 `mock/index.js` 基于业务库实时计算；改数据前先确认走的是哪条路径。
- 登录页"企业微信/扫码"只是提示占位；验证码纯前端 canvas，不构成安全校验。
- 所有菜单 `status` 目前都是 `ready`，"规划中"机制可用但无实际条目。
- `dist/` 是旧构建产物（已在 .gitignore），不要手改，也不要当作源码基线。
- 业务约束容易踩：发药前必须已缴费、退费前药未发、出院前无未完成医嘱、挂号取消会撤销待缴费用、患者搜索 ≥2 字。改流程前先读 `mock/workflows.js` 与对应测试。

## 14. 给 AI 的工作规则

必须：

- 改功能前先定位三处：schema（`business/`）、mock（`mock/seeds` + `mock/business|workflows|index`）、测试（`tests/`）；一次改动保持三者一致。
- 新增联调字段也必须是虚构脱敏数据，并保留演示/非临床/非真实支付的文案边界。
- 权限、状态机、`version` 乐观锁、审计日志是引擎不变量，不要为了 UI 方便削弱。
- 完成前执行 `npm run lint`、`npm run test`、`npm run build`，并在 dev server 走一遍：开屏 → 登录 → 工作台 → 改动的模块页签 → 新增/动作/详情 → 切换院区/科室。

禁止：

- 引入真实患者数据、密钥、数据库连接；`VITE_*` 会被编译进产物。
- 加"生产环境请求失败回退 mock"的逻辑。
- 在组件里直连 axios、拼后端 URL、直接读写业务 localStorage。
- 加真实支付/医保/短信/外部 HTTP 调用，或让演示系统看起来可上线。
- 大规模重构目录、升级框架大版本、改 `package-lock.json` / `dist/` / `node_modules/`（确需装依赖时除外）。

## 15. Git 提交与 AI 署名

以仓库根目录 `CLAUDE.md` 为准，这里只列前端执行要点。

- 作者始终是人类的 GitHub 账号；只有实际由 Claude 生成或修改的提交，才加：

```
Co-authored-by: Claude <noreply@anthropic.com>
```

- 使用 DeepSeek 或其他模型时不要署 Claude；用 `Assisted-by: <模型>` 说明。
- 仓库已提供根目录 `.githooks/prepare-commit-msg`，启用一次：

```bash
git config core.hooksPath .githooks
```

- 非 Claude 提交可用 `AI_COAUTHOR=none git commit ...` 跳过自动 trailer。
- 不要在 PR 描述里代替提交信息；trailer 必须放在提交信息最后一段。
- `noreply@anthropic.com` 属于 Claude 的 GitHub 身份，不能绑定到个人账号；GitHub 没有“选择账号”步骤。
- 不要改写已推送历史来补 contributor；从新提交开始带即可。
