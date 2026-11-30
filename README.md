# Orange-HIS 医疗系统

开源医院信息管理平台的管理端前端。使用 Vue 3 + Vite + Element Plus + Pinia + ECharts，当前以本地 mock 数据完整演示门诊、住院、医护工作站、医技、财务和系统平台等业务。

> 演示项目：所有患者、医生、金额和业务数据均为虚构、脱敏数据，不用于诊断、治疗、真实资金结算或对外服务调用。

## 界面预览

| 登录 | 工作台 |
| --- | --- |
| ![登录页](docs/assets/screenshots/login.png) | ![工作台](docs/assets/screenshots/dashboard.png) |

| 门诊系统（侧栏二级菜单） | 门诊医生站 |
| --- | --- |
| ![门诊系统](docs/assets/screenshots/outpatient.png) | ![门诊医生站](docs/assets/screenshots/doctor-station.png) |

| 数据统计分析 |
| --- |
| ![数据统计分析](docs/assets/screenshots/statistics.png) |

## 功能

- **22 个业务模块、47 个页签**：门诊、住院、医保、手麻、病案、门诊/住院医生站、门诊/住院护士站、药房、RIS/PACS、LIS、临床输血、临床路径、电子票据、健康卡、支付接口、数据统计、综合接口、后勤、库房、系统管理。
- **侧边栏二级菜单**：多页签模块可展开子项，与页面页签通过 `?tab=` 双向同步；医生、护士等角色按权限裁剪。
- **状态机与跨资源联动**：挂号自动生成待收费、未缴费不能接诊、退费联动票据、入院占用床位、发药扣减库存等。
- **权限与数据范围**：权限码控制菜单、路由和按钮；机构/科室上下文切换；前端仅做展示层过滤，安全边界应在后端。
- **审计与并发**：每次写操作记录操作历史与审计日志，使用 `version` 乐观锁处理并发冲突。
- **Mock 业务引擎**：数据保存在浏览器本地，刷新不丢；清空 `localStorage['orange_his_demo_business_v1']` 即可重置。
- **响应式布局**：窄屏侧栏切换为抽屉，表格分页自适应。

## 技术栈

- Vue 3 + Vue Router + Pinia
- Vite 8 + Element Plus + ECharts
- Axios（统一请求层，可切换 mock / 真实后端）
- Vitest（单元与业务契约测试，当前 167 条）

## 快速开始

```bash
cd vue/orange-his-frontend
npm ci
npm run dev
```

开发服务器默认运行在 `http://localhost:5173`，`/api` 代理到 `http://localhost:8080`。

演示账号：

- 用户名：`admin`
- 密码：`123456`
- 验证码：按页面显示输入；mock 模式会在浏览器控制台打印当前验证码

## 常用命令

```bash
npm run dev      # 开发服务器
npm run build    # 生产构建，输出 dist/
npm run lint     # ESLint
npm run test     # Vitest
npm run format   # Prettier
```

## Cloudflare Pages 部署

前端不在仓库根目录，Cloudflare 默认在根目录执行构建会找不到 `package.json`。配置时使用：

| 配置项 | 值 |
| --- | --- |
| 根目录 | `vue/orange-his-frontend` |
| 构建命令 | `npm ci && npm run build` |
| 构建输出目录 | `dist` |
| Node 版本 | `22.18.0` 或 `24.12.0` |
| 环境变量 | `VITE_USE_MOCK=true` |

`VITE_USE_MOCK=true` 必须设置：仓库的 `.env.production` 关闭了 mock，静态部署没有后端，不打开会没有数据。如果环境变量不生效，改用构建命令 `npm ci && npm run build -- --mode development`。

`public/_redirects` 已提供 SPA 回退，直接访问或刷新 `/dashboard`、`/outpatient` 等前端路由不会 404。

## 目录结构

```
orange-his/
├── CLAUDE.md                    # 项目协作与 AI 开发约定
├── contracts/openapi.yaml       # 接口契约（当前覆盖门诊切片）
├── docs/                        # API 约定、角色权限、领域文档、截图
├── vue/orange-his-frontend/     # 前端与 mock 数据
└── java/                        # 后端（待开工）
```

前端内部结构：

```
vue/orange-his-frontend/src/
├── api/          # 统一请求层与接口模块
├── business/     # 业务 schema：字段、状态机、动作、页签
├── components/   # 通用状态组件、工作台卡片、布局、业务通用壳
├── composables/  # 工作台、业务记录、编辑、权限等组合式逻辑
├── constants/    # 权限码、菜单与快捷入口
├── mock/         # mock 分发、业务引擎、联动机与种子数据
├── router/       # 路由与守卫
├── stores/       # 用户、权限、机构、UI 状态
└── views/        # 开屏、登录、工作台、业务模块、错误页
```

## 文档与契约

- [项目协作说明](CLAUDE.md)
- [API 约定](docs/api-conventions.md)
- [角色与权限矩阵](docs/roles-permissions.md)
- [门诊领域文档](docs/domain/outpatient.md)
- [OpenAPI 契约](contracts/openapi.yaml)
- [文档索引](docs/README.md)

接口以 `contracts/openapi.yaml` 为唯一事实来源。修改接口时先改契约，再同步 mock、前端和测试。

## 当前状态

- 已完成：开屏、登录、工作台、22 个业务模块、侧栏二级菜单、状态动作、跨资源联动、权限裁剪、审计与测试。
- 进行中：门诊纵向切片（患者、挂号、收费、排班）的契约与后端表设计。
- 未开始：Java 后端；`java/` 目前为空。
- 已知问题：
  - `/api-integration` 直接访问或刷新会被 `/api` 代理拦截并返回 502。
  - 业务页直接刷新后机构/科室上下文丢失，顶栏显示“请选择”。

## 规划

| 版本 | 范围 |
| --- | --- |
| v0.1 | 门诊：认证、患者、挂号、收费、排班 |
| v0.2 | 住院：入院、床位、医嘱、结算 |
| v0.3 | 药房、收费与票据联动 |
| v0.4 | LIS/RIS 只读与报告回写 |
| v0.5 | 角色化、打印与证明、审计完善 |

## 说明

- 本项目为演示与学习用途，不是可直接上线的医疗系统。
- 不包含真实支付、医保、短信或院外接口调用。
- 页面中的“Mock 演示环境”“仅供产品演示”等提示请保留。

## License

Apache-2.0
