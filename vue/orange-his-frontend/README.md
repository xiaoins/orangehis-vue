# Orange-HIS 医疗系统前端

一体化医院信息管理平台的管理端工作台前端。Vue 3 + Vite + JavaScript + Element Plus + Vue Router + Pinia + Axios + ECharts。

当前使用本地 mock 数据完整演示业务闭环，所有患者、医生和金额均为虚构脱敏数据，不用于诊断、治疗或真实结算。

## 界面预览

| 登录 | 工作台 |
| --- | --- |
| ![登录页](../../docs/assets/screenshots/login.png) | ![工作台](../../docs/assets/screenshots/dashboard.png) |

| 门诊系统（侧栏二级菜单） | 门诊医生站 |
| --- | --- |
| ![门诊系统](../../docs/assets/screenshots/outpatient.png) | ![门诊医生站](../../docs/assets/screenshots/doctor-station.png) |

| 数据统计分析 |
| --- |
| ![数据统计分析](../../docs/assets/screenshots/statistics.png) |

## 快速开始

```bash
npm ci          # 按 package-lock.json 安装
npm run dev     # 开发服务器，默认 5173，/api 代理到 localhost:8080
npm run build   # 生产构建，输出 dist/
npm run lint    # ESLint
npm run test    # Vitest，当前 167 条
npm run format  # Prettier
```

演示账号（`VITE_USE_MOCK=true` 时）：

- 用户名：`admin`
- 密码：`123456`
- 验证码：按页面显示输入；mock 模式会在控制台打印当前验证码

## 功能模块

| 分组 | 模块与页签 |
| --- | --- |
| 工作台 | 核心指标、门诊趋势、科室排行、床位、今日手术、危急值、系统消息、快捷入口 |
| 医疗业务中心 | 门诊系统（挂号/患者/收费/排班）、住院系统（登记/床位/结算）、医保申报、手术与麻醉、病案管理 |
| 医护工作站 | 门诊医生站（接诊/病历/处方/检验/影像）、门诊护士站（分诊/体征/采样）、住院医生站（在院/医嘱/病程）、住院护士站（执行/护理/交接班） |
| 医技中心 | 药房（发药/库存）、RIS/PACS、LIS、临床输血、临床路径 |
| 财务与运营 | 电子票据、健康卡、支付接口、数据统计分析 |
| 系统平台 | 综合接口、后勤、库房、系统管理（用户/角色/科室/医生/日志） |

多页签模块在侧边栏有二级菜单，与页面页签通过 `?tab=` 双向同步。

## 核心设计

- **配置驱动**：22 个业务模块的字段、列、状态机、动作都定义在 `src/business/*.js`，页面由通用业务壳渲染。
- **Mock 业务引擎**：`src/mock/` 按真实接口路径分发，支持分页、状态计数、机构隔离、`version` 乐观锁、审计日志和跨资源联动。
- **权限裁剪**：`src/constants/permissions.js` 定义权限码，菜单、路由和按钮按权限过滤。
- **状态与异常**：列表和表单覆盖 loading、empty、error；请求失败不会回退 mock。
- **角色与范围**：支持机构/科室切换；窄屏侧栏变为抽屉。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `VITE_API_BASE_URL` | 后端统一入口，默认 `/api` |
| `VITE_USE_MOCK` | 是否启用 mock；生产必须为 `false`，关闭后请求失败不回退 mock |

`VITE_*` 会被编译进产物，禁止存放密钥或数据库凭据。

## 目录结构

```
src/
├── api/            # 统一请求层与 API 模块
├── assets/styles/  # 设计变量、reset、全局样式
├── business/       # 业务 schema：模块页签、字段、状态机、动作
├── components/     # common / dashboard / layout / business
├── composables/    # 工作台、业务记录、编辑、权限、全屏
├── constants/      # 权限码、菜单与快捷入口
├── layouts/        # MainLayout
├── mock/           # 分发、业务引擎、联动机、种子数据
├── router/         # 路由与守卫
├── stores/         # user / permission / organization / app
├── utils/          # date / format / error
└── views/          # splash / login / dashboard / business / error
```

## 测试

```bash
npm run test
```

- `tests/business.test.js`：mock 引擎契约测试，覆盖 22 个模块、资源注册、分页权限、状态机、跨资源联动、并发版本、失败回滚和审计日志。
- 另有日期、格式化、权限和 KPI 卡片测试，共 167 条。

## 相关文档

- [项目协作说明](../../CLAUDE.md)
- [API 约定](../../docs/api-conventions.md)
- [角色与权限矩阵](../../docs/roles-permissions.md)
- [门诊领域文档](../../docs/domain/outpatient.md)
- [OpenAPI 契约](../../contracts/openapi.yaml)

## 当前状态与已知问题

- 已完成：开屏、登录、工作台、22 个业务模块、侧栏二级菜单、状态流转、权限裁剪、审计和测试。
- 未开始：Java 后端；`java/` 为空。
- `/api-integration` 直接访问或刷新会被 `/api` 代理拦截并返回 502。
- 业务页直接刷新后机构/科室上下文丢失，顶栏显示“请选择”。

## 设计基线

需求与验收标准见《ORANGE-HIS-FRONTEND-UI-REQUIREMENTS-DESIGN-V1.0》，UI 参考图在 `design-refs/`。

## License

Apache-2.0
