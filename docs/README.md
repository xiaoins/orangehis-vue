# Orange-HIS 交付文档

本目录存放前后端协作所需的契约与领域文档。原则：**契约先行，mock 与后端实现同一份契约**。

项目总览与界面截图见仓库根目录 [README.md](../README.md)。

## 文件

| 文件 | 状态 | 内容 |
| --- | --- | --- |
| `api-conventions.md` | 已提取 | 响应格式、错误码、分页、认证、并发、权限、审计、变更规则 |
| `roles-permissions.md` | 已提取 | 权限模型、当前种子角色、目标角色矩阵、菜单与接口权限 |
| `domain/outpatient.md` | 已提取 | 门诊切片的实体、状态机、跨资源联动、验收用例 |
| `../contracts/openapi.yaml` | 草案 | 认证、机构、患者、门诊挂号/收费/排班接口 |

## 当前范围

第一批只覆盖门诊纵向切片：认证、机构、患者、挂号、收费、排班。其余 18 个业务模块在后续切片中逐步纳入，不提前设计全量数据库。

## 使用方式

1. 改接口先改 `contracts/openapi.yaml`，再同步 mock 与前端。
2. mock 与后端必须通过同一套契约测试；行为不一致时以契约为准，双方一起修。
3. 新增权限码先改 `vue/orange-his-frontend/src/constants/permissions.js`，再更新 `roles-permissions.md`。
4. 领域规则以 `domain/*.md` 为准；代码中的状态机、动作、校验必须与文档一致。

## 目录

```
orange-his/
├── docs/                        # 约定与领域文档
│   └── domain/outpatient.md
├── contracts/openapi.yaml       # 契约
├── vue/orange-his-frontend/     # 前端与 mock
└── java/                        # 后端（待开工）
```

## 下一批

1. `CONTRIBUTING.md`：分支、契约变更流程、验收标准。
2. `seed-data.md`：演示数据规格、重置方式、前后端种子一致性。
3. 后端模块化单体骨架与门诊接口实现。
4. 契约测试适配层：同一套用例分别跑 mock 与 HTTP 后端。
