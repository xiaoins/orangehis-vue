# 门诊纵向切片领域文档 v0.1

状态：从现有 mock 引擎（`src/mock/business.js`、`src/mock/workflows.js`、`src/business/clinical.js`）反向整理。
目标：作为门诊线后端建表、接口实现、联调验收的共同依据。

## 1. 范围

本切片包含：患者档案、门诊挂号、门诊收费、门诊排班、操作日志与审计。
不包含：诊断/ICD、门诊病历、处方、检验、影像、医保结算。这些在后续切片中补充。

## 2. 角色

| 角色 | 本切片中的操作 |
| --- | --- |
| 门诊医生 | 查看候诊队列、开始接诊、完成就诊 |
| 门诊护士 | 查看分诊队列、维护患者 |
| 收费员 | 查询收费单、确认收费、登记退费 |
| 门诊管理员 | 维护患者、挂号、排班 |
| 管理员 | 全部 |

## 3. 实体与字段

通用字段（所有资源）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 资源主键，不透明 |
| `status` | string | 中文状态枚举，见状态机 |
| `organizationId` | string | 所属机构，默认 `org-main` |
| `version` | integer | 乐观锁版本，新建为 1 |
| `createdAt` / `updatedAt` | ISO datetime | UTC 时间 |
| `history` | array | `{ time, action, operator }` 操作历史 |

### 3.1 患者 Patient

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `name` | string | 必填，2–40 字符，演示环境脱敏 |
| `gender` | enum | `男` / `女` / `未知` |
| `age` | integer | 0–120 |
| `phone` | string | 必填，7–20 字符，演示请脱敏 |
| `department` | enum | `内科` / `普外科` / `骨科` / `儿科` / `妇科` / `心内科` |
| `status` | enum | `正常` / `停用` |

### 3.2 门诊挂号 Registration

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `patientId` | string | 必填，患者必须存在、未停用、同机构 |
| `patientName` | string | 服务端根据 `patientId` 回填，前端不提交 |
| `department` | enum | 同上六个科室 |
| `doctor` | string | 必填，2–40 字符 |
| `date` | date | 必填，`YYYY-MM-DD` |
| `period` | enum | `上午` / `下午` / `夜间` |
| `category` | enum | `普通门诊` / `专家门诊` / `急诊` |
| `fee` | number | 0–10000 元，默认 0 |
| `remark` | string | 可选，最多 300 字符 |
| `chargeId` | string | 创建时自动生成，指向挂号费收费单 |

### 3.3 门诊收费 Charge

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `patientId` | string | 必填，患者必须有效 |
| `patientName` | string | 服务端回填 |
| `item` | string | 必填，2–100 字符 |
| `amount` | number | 0–1,000,000 元 |
| `method` | enum | `微信` / `支付宝` / `银行卡` / `现金` / `医保` |
| `remark` | string | 可选，最多 300 字符 |
| `paymentId` | string | 收费成功后生成 |
| `invoiceId` | string | 收费成功后生成 |

### 3.4 门诊排班 Schedule

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `doctor` | string | 必填，2–40 字符 |
| `department` | enum | 同上六个科室 |
| `date` | date | 必填 |
| `period` | enum | `上午` / `下午` / `夜间` |
| `capacity` | integer | 0–300，默认 30 |
| `fee` | number | 0–10000 元 |

## 4. 状态机

### 4.1 挂号

```mermaid
stateDiagram-v2
  [*] --> 待候诊: 创建挂号
  待候诊 --> 就诊中: start（需挂号费已收）
  待候诊 --> 已取消: cancel（未收费则撤销收费单）
  就诊中 --> 已完成: complete
  已完成 --> [*]
  已取消 --> [*]
```

- 只有 `待候诊` 可以开始接诊或取消。
- 只有 `就诊中` 可以完成就诊。
- `已完成` 和 `已取消` 为终态。

### 4.2 收费

```mermaid
stateDiagram-v2
  [*] --> 待收费: 挂号/处方生成
  待收费 --> 已收费: pay
  待收费 --> 已取消: 业务取消
  已收费 --> 已退费: refund
  已收费 --> [*]
  已退费 --> [*]
  已取消 --> [*]
```

- 只有 `待收费` 可以确认收费。
- 只有 `已收费` 可以全额退费；本切片不支持部分退费。
- 已发药的费用不能直接退费（处方属于后续切片，但规则已在引擎中）。

### 4.3 排班

```mermaid
stateDiagram-v2
  [*] --> 未发布
  未发布 --> 已发布: publish
  已发布 --> 已停诊: suspend
  已停诊 --> 已发布: resume
```

- 只有 `未发布` 可以编辑。
- 停诊不会自动处理已挂号患者，需要人工核对。

### 4.4 患者

`正常 → 停用 → 正常`。停用不删除既有就诊与收费记录。

## 5. 跨资源联动

| 触发 | 结果 | 失败条件 |
| --- | --- | --- |
| 创建挂号 | 自动创建一笔 `待收费` 的挂号费收费单，`item=门诊挂号费`，金额取 `fee`，回写 `chargeId` | 患者无效、科室/日期/金额非法 |
| 开始接诊 `start` | 挂号变为 `就诊中` | 关联收费单不是 `已收费`，返回 409「挂号费尚未缴纳…」 |
| 取消挂号 `cancel` | 挂号变为 `已取消`；若收费单是 `待收费`，同时改为 `已取消` | 收费单已收费，返回 409「请先退还挂号费…」 |
| 确认收费 `pay` | 收费单变为 `已收费`；生成支付流水（`已支付`）和电子票据（`待开具`），回写 `paymentId`、`invoiceId` | 状态不是 `待收费` |
| 全额退费 `refund` | 收费单变为 `已退费`；支付流水变为 `已退款`；票据作废 | 该费用对应处方已发药；状态不是 `已收费` |
| 发布排班 `publish` | 排班变为 `已发布` | 状态不是 `未发布` |
| 停诊 `suspend` | 排班变为 `已停诊`，记录原因 | 状态不是 `已发布` |
| 恢复出诊 `resume` | 排班变为 `已发布` | 状态不是 `已停诊` |

所有写操作都会：

- 递增 `version`，更新 `updatedAt`；
- 追加 `history`；
- 写入一条操作日志（模块、动作、目标 ID、操作人、结果、机构）。

失败请求必须整体回滚：记录、收费单、支付流水、票据、库存、版本和审计日志都不得变化。

## 6. 数据范围与并发

- 机构：所有查询按 `organizationId` 隔离；患者与记录必须同机构。
- 科室：后端按用户授权科室过滤；当前 mock 只实现了内科/外科映射，属于演示限制。
- 并发：编辑与动作请求携带 `version`；不一致返回 409，不自动重试。
- 删除：不做物理删除，使用 `停用`、`已取消`、`已作废` 等状态。

## 7. 接口映射

| 业务 | 接口 |
| --- | --- |
| 患者列表/详情 | `GET /api/business/patients`、`GET /api/business/patients/{id}` |
| 新增患者 | `POST /api/business/patients` |
| 编辑患者 | `POST /api/business/patients/{id}/update` |
| 停用/启用患者 | `POST /api/business/patients/{id}/actions/disable\|enable` |
| 患者搜索 | `GET /api/patients/search?keyword=` |
| 挂号列表/详情 | `GET /api/business/registrations`、`GET /api/business/registrations/{id}` |
| 新增挂号 | `POST /api/business/registrations` |
| 接诊/完成/取消 | `POST /api/business/registrations/{id}/actions/start\|complete\|cancel` |
| 收费列表/详情 | `GET /api/business/charges`、`GET /api/business/charges/{id}` |
| 新增收费 | `POST /api/business/charges` |
| 确认收费/退费 | `POST /api/business/charges/{id}/actions/pay\|refund` |
| 排班列表/详情 | `GET /api/business/schedules`、`GET /api/business/schedules/{id}` |
| 新增/编辑排班 | `POST /api/business/schedules`、`POST /api/business/schedules/{id}/update` |
| 发布/停诊/恢复 | `POST /api/business/schedules/{id}/actions/publish\|suspend\|resume` |

详细字段与错误码见 `contracts/openapi.yaml` 和 `docs/api-conventions.md`。

## 8. 验收用例

1. 创建挂号成功：返回新挂号，`status=待候诊`，同时存在一笔 `待收费` 挂号费，`chargeId` 一致。
2. 未缴费开始接诊：返回 409，挂号仍为 `待候诊`，费用仍为 `待收费`。
3. 缴费后开始接诊：收费单 `已收费`，挂号 `就诊中`。
4. 完成就诊：挂号 `已完成`，不再允许取消。
5. 待收费时取消挂号：挂号 `已取消`，收费单 `已取消`，不生成支付流水。
6. 已收费时取消挂号：返回 409，提示先退费，两个记录都不变。
7. 确认收费：生成 `已支付` 支付流水和 `待开具` 票据，回写两个 ID。
8. 全额退费：收费 `已退费`，支付 `已退款`，票据作废。
9. 已发药费用退费：返回 409，所有记录不变。
10. 并发提交：携带旧 `version` 的请求返回 409，数据不变。
11. 跨机构患者挂号：返回 400/409，不产生记录。
12. 排班 `publish → suspend → resume`：状态和原因正确，非法跳转返回 409。

## 9. 已知偏差与待办

1. 当前 mock 的科室过滤只覆盖内科/外科；后端必须使用真实科室授权。
2. 排班写操作没有独立权限码，当前沿用 `outpatient:view`；建议新增 `schedule:manage`。
3. 退费只支持全额；部分退费、退费审批、日结不在本切片。
4. 收费单与挂号费是简化模型；真实 HIS 需要费用明细、物价目录和医保分解。
5. 没有打印、发票重打、收费员班次和现金对账。
6. 支付、票据、流水均为 mock；真实支付不在本切片。

## 10. 完成定义

- mock 与后端对 `contracts/openapi.yaml` 的契约测试全部通过。
- 状态机与跨资源联动用例全部通过，失败场景零副作用。
- 门诊医生、门诊护士、收费员三个角色能完成各自路径。
- 页面刷新、深链、权限不足、空列表、并发冲突都有可见反馈。
