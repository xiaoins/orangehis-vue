# Orange-HIS 医疗系统前端

一体化医院信息管理平台（管理端工作台）。Vue 3 + Vite + JavaScript + Element Plus + Vue Router + Pinia + Axios + ECharts。

## 快速开始

```bash
npm ci          # 安装依赖（锁定版本见 package-lock.json）
npm run dev     # 开发服务器（默认 5173 端口，/api 代理到 localhost:8080）
npm run build   # 生产构建，输出 dist/
npm run lint    # ESLint 检查
npm run test    # Vitest 单元/组件测试
npm run format  # Prettier 格式化
```

## 演示账号（mock 环境）

`VITE_USE_MOCK=true`（开发默认）时：

- 账号：`admin` 密码：`123456`（验证码按页面显示输入）
- 所有数据为 mock 示例数据，不对应真实患者或机构

## 环境变量

见 `.env.example`：

| 变量 | 说明 |
| --- | --- |
| `VITE_API_BASE_URL` | 后端统一 API 入口，默认 `/api` |
| `VITE_USE_MOCK` | 是否启用 mock；生产必须为 `false`，关闭后请求失败不会回退 mock |

`VITE_*` 变量会被编译进产物，禁止存放任何密钥或数据库凭据。

## 用户流程

`/` 开屏 logo 动画（可点击跳过）→ `/login` 登录 → `/dashboard` 工作台。

## 目录结构

```
src/
├── api/            # 统一请求层与 API 模块（request.js + modules/）
├── assets/styles/  # 设计变量、reset、全局样式
├── components/     # common(状态组件/图表) dashboard(工作台卡片) layout(布局)
├── composables/    # useDashboard / usePermission / useFullscreen
├── constants/      # 权限码、菜单与快捷入口配置
├── layouts/        # MainLayout
├── mock/           # mock 数据（仅 VITE_USE_MOCK=true，生产构建不打包）
├── router/         # 路由与守卫
├── stores/         # user / permission / app / organization
├── utils/          # date / format / error
└── views/          # splash / login / dashboard / error
```

## 设计基线

需求与验收标准见《ORANGE-HIS-FRONTEND-UI-REQUIREMENTS-DESIGN-V1.0》，UI 参考图在 `design-refs/`。规划中模块在侧边栏与快捷入口中标注“规划中”，不指向空白页面。
