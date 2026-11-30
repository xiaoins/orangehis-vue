# 角色与权限矩阵 v0.1

状态：以 `src/constants/permissions.js` 和 `src/constants/dashboard.js` 为准，结合当前 mock 种子角色整理。
目标：明确“角色 → 权限 → 菜单/接口”的关系，供前端菜单裁剪和后端鉴权共同使用。

## 1. 权限模型

权限码格式为 `<域>:<动作>`，分三类：

| 类型 | 示例 | 作用 |
| --- | --- | --- |
| 模块查看 | `outpatient:view`、`pharmacy:view` | 控制菜单、路由和模块内列表的读取 |
| 业务写 | `registration:manage`、`charge:manage`、`bed:manage` | 控制资源的新增、编辑和默认动作 |
| 动作 | `outpatient-doctor:view` 等 | 在资源动作映射中覆盖写权限，控制接诊、发药、审核等 |

关键原则：

- 前端权限只负责展示层裁剪，**后端必须逐接口校验**。
- 菜单权限不等于数据权限；机构/科室范围由后端根据用户授权推导。
- 一个资源可能被多个模块使用（例如 `registrations` 同时出现在门诊系统、门诊医生站、门诊护士站），读取时任一相关模块权限即可。

## 2. 菜单模块对应的查看权限

| 菜单模块 | 权限码 |
| --- | --- |
| 工作台 | `dashboard:view` |
| 门诊系统 | `outpatient:view` |
| 住院系统 | `inpatient:view` |
| 医保系统 | `insurance:view` |
| 手麻管理系统 | `anesthesia:view` |
| 病案管理系统 | `medical-records:view` |
| 门诊医生系统 | `outpatient-doctor:view` |
| 门诊护士系统 | `outpatient-nurse:view` |
| 住院医生系统 | `inpatient-doctor:view` |
| 住院护士系统 | `inpatient-nurse:view` |
| 药房系统 | `pharmacy:view` |
| RIS/PACS 影像管理 | `ris-pacs:view` |
| 实验室管理 | `lis:view` |
| 临床输血管理 | `blood:view` |
| 临床路径 | `pathway:view` |
| 电子票据系统 | `e-invoice:view` |
| 健康卡管理 | `health-card:view` |
| 支付接口管理 | `payment:view` |
| 数据统计分析 | `statistics:view` |
| 综合接口管理 | `api-integration:view` |
| 后勤管理 | `logistics:view` |
| 库房系统 | `warehouse:view` |
| 系统管理 | `system:manage` |

## 3. 当前 mock 种子角色

当前只有 `admin` 一个可登录账号，`users` 与 `roles` 是演示数据，修改角色不会影响当前会话。

| 角色 | 权限码 |
| --- | --- |
| 管理员 | 全部权限码 |
| 门诊医生 | `dashboard:view`、`patient:read`、`outpatient-doctor:view`、`order:manage`、`medical-record:write`、`lab:apply`、`pacs:apply`、`prescription:write` |
| 财务人员 | `dashboard:view`、`patient:read`、`charge:manage`、`e-invoice:view`、`health-card:view`、`payment:view`、`statistics:view` |
| 后勤人员 | `dashboard:view`、`logistics:view`、`warehouse:view` |

## 4. 目标角色矩阵（建议）

以下为前端登录后应能演示的角色集合；权限码全部来自现有定义，不新增。

| 角色 | 建议权限码 |
| --- | --- |
| 管理员 | 全部 |
| 门诊医生 | `dashboard:view`、`patient:read`、`outpatient:view`、`outpatient-doctor:view`、`medical-record:write`、`prescription:write`、`lab:apply`、`pacs:apply` |
| 门诊护士 | `dashboard:view`、`patient:read`、`outpatient-nurse:view`、`nursing:record`、`lab:apply`、`registration:manage` |
| 住院医生 | `dashboard:view`、`patient:read`、`inpatient:view`、`inpatient-doctor:view`、`order:manage`、`medical-record:write`、`prescription:write`、`lab:apply`、`pacs:apply` |
| 住院护士 | `dashboard:view`、`patient:read`、`inpatient-nurse:view`、`nursing:record`、`order:manage`、`bed:manage` |
| 收费员 | `dashboard:view`、`patient:read`、`outpatient:view`、`charge:manage`、`registration:manage`、`inpatient:manage`、`e-invoice:view`、`health-card:view`、`payment:view`、`statistics:view` |
| 药房 | `dashboard:view`、`patient:read`、`pharmacy:view` |
| 医技 | `dashboard:view`、`patient:read`、`ris-pacs:view`、`lis:view`、`blood:view` |
| 系统管理员 | `dashboard:view`、`patient:read`、`system:manage`、`api-integration:view`、`logistics:view`、`warehouse:view`、`statistics:view` |
| 后勤 | `dashboard:view`、`logistics:view`、`warehouse:view` |

注意：收费员若只给 `charge:manage` 而不给 `outpatient:view`，前端无法进入门诊系统的收费页签。当前种子里的“财务人员”就存在这个问题；上线前要么补 `outpatient:view`，要么为收费员单独做工作台入口。

## 5. 门诊切片的接口权限

| 接口 | 所需权限 |
| --- | --- |
| `GET /api/patients/search` | `patient:read` |
| `GET /api/business/patients` | `patient:read` 或 `outpatient:view` |
| `GET /api/business/patients/{id}` | 同上 |
| `POST /api/business/patients` | `registration:manage` |
| `POST /api/business/patients/{id}/update` | `registration:manage` |
| `POST /api/business/patients/{id}/actions/{disable\|enable}` | `registration:manage` |
| `GET /api/business/registrations` | `outpatient:view`、`outpatient-doctor:view`、`outpatient-nurse:view` 任一 |
| `GET /api/business/registrations/{id}` | 同上 |
| `POST /api/business/registrations` | `registration:manage` |
| `POST /api/business/registrations/{id}/actions/start` | `outpatient-doctor:view` |
| `POST /api/business/registrations/{id}/actions/complete` | `outpatient-doctor:view` |
| `POST /api/business/registrations/{id}/actions/cancel` | `registration:manage` |
| `GET /api/business/charges` | `outpatient:view` |
| `POST /api/business/charges` | `charge:manage` |
| `POST /api/business/charges/{id}/actions/pay` | `charge:manage` |
| `POST /api/business/charges/{id}/actions/refund` | `charge:manage` |
| `GET /api/business/schedules` | `outpatient:view` |
| `POST /api/business/schedules` | `outpatient:view`（待拆分 `schedule:manage`） |
| `POST /api/business/schedules/{id}/update` | 同上 |
| `POST /api/business/schedules/{id}/actions/{publish\|suspend\|resume}` | 同上 |

认证、`/auth/me`、可访问机构/科室只要求登录；`/business/overview` 要求 `statistics:view`。

## 6. 数据范围

- 权限回答“能不能做”，数据范围回答“能对哪些数据做”。
- 机构范围（`organizationId`）与科室范围（`departmentId`）必须由后端从用户授权中得出。
- 当前 mock 的科室过滤只实现了内科/外科映射，属于演示限制；后端不得沿用。
- 跨机构访问必须返回 `403` 或 `404`，不能返回空列表掩盖越权。

## 7. 前后端职责

前端：

- `usePermissionStore` 提供 `hasPermission`、`visibleMenus`、`visibleQuickActions`。
- 路由 `meta.permission` 在守卫中校验，失败跳 `/403`。
- 按钮和动作按 `canUseResource(permissions, resource, operation)` 显示。
- 不把权限判断当成安全边界。

后端：

- 登录响应返回用户、角色、权限码和数据范围。
- 每个接口按 `contracts/openapi.yaml` 的 `x-required-permission` 校验。
- 写操作同时校验业务状态和版本号。
- 角色/权限变更后要求重新登录或刷新令牌；不要让旧令牌继续携带过期权限。

## 8. 维护规则

- 新增权限码时同步更新：`constants/permissions.js`、`PERMISSION_LABELS`、mock 角色种子、本文件、OpenAPI 和测试。
- 删除权限码属于破坏性变更，必须确认没有菜单、路由、动作仍在使用。
- 权限码只表达能力，不表达菜单层级；菜单层级由 `constants/dashboard.js` 决定。
