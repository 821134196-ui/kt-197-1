# 会展活动展位销售与参展证管理系统 - 技术说明文档

## 1. 系统概述

本系统是为会展主办方设计的一站式管理平台，覆盖展会全生命周期管理，包括展会规划、展位销售、展商服务、证件管理、搭建报馆、现场服务和数据统计等核心业务。

### 1.1 技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| 框架 | NestJS 10.x | 企业级Node.js框架，支持模块化架构 |
| 语言 | TypeScript 5.x | 类型安全，提升代码可维护性 |
| ORM | TypeORM 0.3.x | 支持多种数据库，实体关联管理 |
| 数据库 | SQLite (better-sqlite3) | 轻量级，便于开发部署 |
| 认证 | JWT + bcryptjs | 无状态认证，密码安全加密 |
| API文档 | Swagger/OpenAPI | 自动生成接口文档 |
| 二维码 | qrcode | 证件二维码生成与核验 |

### 1.2 核心设计原则

- **模块化架构**：按业务领域划分模块，高内聚低耦合
- **领域驱动设计**：实体与服务分离，清晰的业务边界
- **幂等性设计**：关键操作支持幂等，避免重复提交
- **并发控制**：内存锁机制防止展位超售
- **审计追踪**：所有操作记录创建人、更新人、操作时间
- **软删除**：数据保留审计痕迹，支持数据恢复

---

## 2. 多文件工程组织

```
kt-197-1/
├── src/
│   ├── main.ts                          # 应用入口
│   ├── app.module.ts                    # 根模块
│   ├── common/                          # 公共基础设施
│   │   ├── common.module.ts             # 公共模块
│   │   ├── entities/
│   │   │   └── base.entity.ts           # 基础实体（软删除、审计字段）
│   │   ├── enums/
│   │   │   └── business.enum.ts         # 业务枚举集合
│   │   ├── dto/
│   │   │   └── pagination.dto.ts        # 分页DTO与响应
│   │   ├── decorators/
│   │   │   └── roles.decorator.ts       # 角色权限装饰器
│   │   ├── guards/
│   │   │   └── auth.guard.ts            # JWT认证与权限守卫
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts # 全局异常过滤器
│   │   ├── interceptors/
│   │   │   ├── transform.interceptor.ts # 统一响应格式拦截器
│   │   │   └── idempotent.interceptor.ts# 幂等拦截器
│   │   └── services/
│   │       ├── booth-lock.service.ts    # 展位并发锁定服务
│   │       └── qrcode.service.ts        # 二维码生成与核验服务
│   └── modules/                         # 业务模块
│       ├── auth/                        # 认证模块
│       ├── exhibition/                  # 展会与展位图模块
│       ├── sales/                       # 销售与订单模块
│       ├── exhibitor/                   # 展商档案模块
│       ├── badge/                       # 证件生成与核验模块
│       ├── construction/                # 搭建报馆模块
│       ├── onsite/                      # 现场服务模块
│       └── statistics/                  # 统计报表模块
├── data/                                # 数据库文件目录
├── package.json                         # 项目依赖配置
├── tsconfig.json                        # TypeScript配置
└── .env.example                         # 环境变量示例
```

### 2.1 模块职责划分

| 模块 | 核心职责 | 主要文件 |
|------|----------|----------|
| **认证模块** | 用户登录、JWT认证、权限控制 | `auth.module.ts`, `auth.service.ts`, `auth.controller.ts`, `user.entity.ts` |
| **展会与展位图模块** | 展会管理、场馆/展馆/展区、展位图拓扑、展位管理 | `exhibition.module.ts`, `exhibition.service.ts`, `booth.service.ts`, `booth.entity.ts`, `booth-map.entity.ts` |
| **销售与订单模块** | 订单管理、优惠策略、付款记录、合同管理 | `sales.module.ts`, `order.service.ts`, `sales.service.ts`, `order.entity.ts`, `discount.entity.ts` |
| **展商档案模块** | 展商注册审核、档案管理、联系人、参展品类 | `exhibitor.module.ts`, `exhibitor.service.ts`, `exhibitor.entity.ts`, `contact.entity.ts` |
| **证件模块** | 证件类型配置、批量生成、二维码核验 | `badge.module.ts`, `badge.service.ts`, `badge.entity.ts`, `badge-batch.entity.ts` |
| **搭建报馆模块** | 搭建申请、图纸审核、电力/网络需求、押金/违规扣款 | `construction.module.ts`, `construction.service.ts`, `construction-application.entity.ts` |
| **现场服务模块** | 进馆登记、证件核销、展位巡查、投诉处理 | `onsite.module.ts`, `onsite.service.ts`, `check-in-record.entity.ts`, `complaint.entity.ts` |
| **统计报表模块** | 销售进度、展商来源、证件使用率、收入报表 | `statistics.module.ts`, `statistics.service.ts`, `statistics.controller.ts` |

---

## 3. 核心技术方案

### 3.1 展位图拓扑与并发锁定

#### 3.1.1 展位图拓扑关系计算

**设计思路**：通过展位坐标自动计算空间关系，无需人工维护。

**拓扑数据结构**（[booth.entity.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/booth.entity.ts#L17-L23)）：
```typescript
interface BoothTopology {
  adjacentBoothIds: string[];      // 相邻展位（共享边）
  oppositeBoothIds: string[];      // 对面展位（隔过道）
  nearestExit?: string;            // 最近出口
  nearestFacility?: {              // 最近设施
    type: string;
    id: string;
    distance: number;
  }[];
  aisleWidth?: number;             // 过道宽度
}
```

**自动计算算法**（[booth.service.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/booth.service.ts#L320-L380)）：
1. **相邻展位判断**：两个展位边距小于15像素，视为相邻
2. **对面展位判断**：两个展位中心点Y坐标相近（<15像素），X间距在40-70像素之间（含过道），视为对面
3. **设施距离计算**：欧几里得距离计算展位到各设施的距离
4. **自动触发时机**：创建/更新展位时自动触发拓扑重计算

#### 3.1.2 展位并发锁定机制

**问题场景**：多个销售人员同时选择同一个展位，防止超售。

**设计方案**：内存Map实现分布式锁简化版，支持超时自动释放。

**锁服务**（[booth-lock.service.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/common/services/booth-lock.service.ts)）：
```typescript
interface BoothLock {
  boothId: string;
  userId: string;           // 锁定用户
  orderId?: string;         // 关联订单（确认后设置）
  lockedAt: number;         // 锁定时间戳
  expiresAt: number;        // 过期时间戳
  isConfirmed: boolean;     // 是否已确认（下单后确认）
}

class BoothLockService {
  // 尝试锁定（默认5分钟超时）
  async tryLock(boothId: string, userId: string, orderId?: string, ttlMs?: number): Promise<boolean>

  // 解锁（取消订单或超时）
  async unlock(boothId: string, userId: string): Promise<boolean>

  // 确认锁定（订单创建成功后，延长锁定时间）
  async confirmLock(boothId: string, orderId: string): Promise<boolean>

  // 获取锁定状态
  async getLockStatus(boothId: string): Promise<BoothLock | null>
}
```

**锁定流程**：
```
1. 用户选择展位 → 调用 tryLock()
2. 成功锁定 → 创建订单（占位）
3. 订单确认 → 调用 confirmLock() → 延长锁定时间
4. 订单支付完成 → 展位状态更新为 SOLD → 释放锁
5. 订单取消/超时 → 调用 unlock() → 展位恢复可售
```

**数据库层面保护**：
- 展位状态字段配合乐观锁：`status + version`
- 订单创建时校验展位状态是否为 `AVAILABLE` 或 `LOCKED`（当前用户锁定）

---

### 3.2 证件批量生成与核验幂等

#### 3.2.1 批量生成幂等性

**问题场景**：批量生成证件时网络超时重试，避免重复生成。

**双重幂等保障**：

**保障1：请求头幂等键**（[idempotent.interceptor.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/common/interceptors/idempotent.interceptor.ts)）
```typescript
// 请求头携带 x-idempotency-key
// 缓存key: `${method}:${url}:${idempotencyKey}`
// 缓存24小时，相同key直接返回上次结果
```

**保障2：内容哈希幂等键**（[badge-batch.entity.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge-batch.entity.ts)）
```typescript
@Column({ type: 'varchar', length: 128, unique: true, comment: '幂等键' })
idempotencyKey: string;

// 生成规则：MD5(展会ID + 证件类型 + 人员列表排序后的JSON)
```

**批量生成流程**（[badge.service.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/badge.service.ts#L210-L310)）：
```typescript
async batchCreate(batchDto: BatchCreateBadgeDto, userId: string): Promise<{
  batch: BadgeBatch;
  badges: Badge[];
  successCount: number;
  failCount: number;
}> {
  // 1. 计算幂等键
  const idempotencyKey = this.calculateIdempotencyKey(batchDto);

  // 2. 检查是否已处理
  const existing = await this.batchRepository.findOne({
    where: { idempotencyKey } as any
  });
  if (existing) {
    // 幂等命中，直接返回
    return this.getBatchResult(existing.id);
  }

  // 3. 数据库事务处理
  return await this.dataSource.transaction(async (manager) => {
    // 3.1 创建批次记录
    const batch = manager.create(BadgeBatch, {
      ...batchDto,
      batchNo: this.generateBatchNo(),
      idempotencyKey,
      totalCount: batchDto.persons.length,
      status: BatchStatus.PROCESSING,
      createdBy: userId,
    }) as BadgeBatch;
    await manager.save(batch);

    // 3.2 逐个生成证件（带失败处理）
    const badges: Badge[] = [];
    let successCount = 0;
    let failCount = 0;

    for (const person of batchDto.persons) {
      try {
        const badge = await this.createBadgeInternal(
          manager, batch, person, userId
        );
        badges.push(badge);
        successCount++;
      } catch (error) {
        failCount++;
        this.logger.error(`证件生成失败: ${person.name}`, error);
      }
    }

    // 3.3 更新批次状态
    batch.status = BatchStatus.COMPLETED;
    batch.successCount = successCount;
    batch.failCount = failCount;
    batch.completedAt = new Date();
    batch.updatedBy = userId;
    await manager.save(batch);

    return { batch, badges, successCount, failCount };
  });
}
```

#### 3.2.2 核验幂等性

**问题场景**：网络抖动导致同一核验请求多次发送，避免重复计数。

**核验幂等设计**（[badge.service.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/badge.service.ts#L460-L520)）：

```typescript
async verify(verifyDto: VerifyBadgeDto, operatorId?: string): Promise<{
  success: boolean;
  badge?: Badge;
  message: string;
}> {
  // 1. 解析二维码token
  const payload = this.qrcodeService.verifyToken(verifyDto.qrToken);
  if (!payload || payload.type !== 'badge') {
    return { success: false, message: '无效的二维码' };
  }

  // 2. 核验幂等：同一请求ID多次调用返回相同结果
  if (verifyDto.requestId) {
    const existing = await this.verifyLogRepository.findOne({
      where: { requestId: verifyDto.requestId } as any
    });
    if (existing) {
      return {
        success: existing.result === 'success',
        badge: existing.badgeId ? await this.badgeRepository.findOne({
          where: { id: existing.badgeId } as any
        }) : undefined,
        message: existing.message || '核验完成',
      };
    }
  }

  // 3. 业务校验（证件状态、有效期、权限、核验次数等）
  // ... 省略具体校验逻辑 ...

  // 4. 记录核验日志（含requestId）
  const log = this.verifyLogRepository.create({
    badgeId: badge.id,
    requestId: verifyDto.requestId,
    result: success ? 'success' : 'fail',
    message,
    verifiedAt: new Date(),
    operatorId,
    location: verifyDto.location,
  }) as BadgeVerifyLog;
  await this.verifyLogRepository.save(log);

  // 5. 更新证件核验次数
  if (success) {
    badge.verifyCount += 1;
    badge.lastVerifiedAt = new Date();
    badge.updatedBy = operatorId;
    await this.badgeRepository.save(badge);
  }

  return { success, badge, message };
}
```

**核验日志表**（[badge-verify-log.entity.ts](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge-verify-log.entity.ts)）：
```typescript
@Column({ type: 'varchar', length: 128, unique: true, comment: '请求ID（幂等用）', nullable: true })
requestId?: string;
```

---

## 4. 实体关系概览

```
展会 (Exhibition)
  ├── 场馆 (Venue)
  │    └── 展馆 (Hall)
  │         └── 展区 (Zone)
  │              └── 展位 (Booth)
  │                   ├── 展位图 (BoothMap)
  │                   ├── 订单明细 (OrderItem)
  │                   └── 搭建申请 (ConstructionApplication)
  ├── 订单 (Order)
  │    ├── 订单明细 (OrderItem)
  │    ├── 付款记录 (Payment)
  │    └── 合同 (Contract)
  ├── 展商 (Exhibitor)
  │    ├── 联系人 (Contact)
  │    ├── 参展品类 (ExhibitorCategory)
  │    └── 参展历史 (ExhibitorHistory)
  ├── 证件 (Badge)
  │    ├── 证件类型配置 (BadgeTypeConfig)
  │    ├── 证件批次 (BadgeBatch)
  │    └── 核验日志 (BadgeVerifyLog)
  └── 现场服务
       ├── 进馆记录 (CheckInRecord)
       ├── 展位巡查 (BoothInspection)
       ├── 投诉 (Complaint)
       └── 现场服务 (OnsiteService)
```

---

## 5. API 契约

### 5.1 全局约定

- **基础路径**：`/api/v1`
- **认证方式**：`Authorization: Bearer <access_token>`
- **幂等请求头**：`x-idempotency-key: <uuid>`（用于创建、更新等关键操作）
- **请求ID**：`x-request-id: <uuid>`（用于日志追踪和核验幂等）
- **统一响应格式**：
  ```json
  {
    "code": 0,
    "message": "success",
    "data": {},
    "timestamp": 1718000000000
  }
  ```
- **分页响应**：
  ```json
  {
    "code": 0,
    "message": "success",
    "data": {
      "list": [],
      "total": 100,
      "page": 1,
      "pageSize": 20,
      "totalPages": 5
    },
    "timestamp": 1718000000000
  }
  ```

### 5.2 认证接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/auth/login` | 用户登录 | 公开 |
| GET | `/auth/profile` | 获取当前用户信息 | 已登录 |

**登录请求**：
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**登录响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": "uuid",
      "username": "admin",
      "realName": "系统管理员",
      "roles": ["admin"],
      "permissions": ["*"]
    }
  }
}
```

默认账号：`admin / admin123`

---

### 5.3 展会与展位图接口

#### 展会管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/exhibitions` | 创建展会 | admin, exhibition_manager |
| GET | `/exhibitions` | 展会列表（分页） | 已登录 |
| GET | `/exhibitions/:id` | 展会详情 | 已登录 |
| PUT | `/exhibitions/:id` | 更新展会 | admin, exhibition_manager |
| DELETE | `/exhibitions/:id` | 删除展会 | admin |
| POST | `/exhibitions/:id/publish` | 发布展会 | admin, exhibition_manager |

**创建展会请求**：
```json
{
  "name": "2026中国国际进口博览会",
  "code": "CIIE2026",
  "startDate": "2026-11-05",
  "endDate": "2026-11-10",
  "venueId": "venue-uuid",
  "description": "第六届中国国际进口博览会",
  "expectedExhibitors": 3000,
  "expectedVisitors": 150000
}
```

#### 场馆/展馆/展区

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/venues` | 创建场馆 | admin |
| GET | `/venues` | 场馆列表 | 已登录 |
| POST | `/halls` | 创建展馆 | admin, exhibition_manager |
| GET | `/exhibitions/:id/halls` | 展会展馆列表 | 已登录 |
| POST | `/zones` | 创建展区 | admin, exhibition_manager |
| GET | `/halls/:id/zones` | 展馆展区列表 | 已登录 |

#### 展位管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/booths` | 创建单个展位 | admin, exhibition_manager |
| POST | `/booths/batch` | 批量创建展位（自动布局） | admin, exhibition_manager |
| GET | `/booths` | 展位列表（分页） | 已登录 |
| GET | `/zones/:id/booths` | 展区展位列表 | 已登录 |
| GET | `/booths/:id` | 展位详情（含拓扑） | 已登录 |
| PUT | `/booths/:id` | 更新展位 | admin, exhibition_manager |
| DELETE | `/booths/:id` | 删除展位 | admin |
| POST | `/booths/:id/lock` | 锁定展位（销售前置） | sales_manager, sales |
| POST | `/booths/:id/unlock` | 解锁展位 | sales_manager, sales |
| POST | `/booths/calculate-topology` | 重新计算拓扑 | admin, exhibition_manager |

**批量创建展位请求**：
```json
{
  "zoneId": "zone-uuid",
  "layoutType": "grid",
  "rows": 10,
  "cols": 20,
  "boothWidth": 3,
  "boothHeight": 3,
  "aisleWidth": 2,
  "startX": 10,
  "startY": 10,
  "standardPrice": 1500,
  "boothType": "standard"
}
```

**展位锁定请求**：
```json
{
  "userId": "user-uuid",
  "holdDuration": 30
}
```

#### 展位图管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/booth-maps` | 创建展位图 | admin, exhibition_manager |
| GET | `/exhibitions/:id/booth-maps` | 展会展位图列表 | 已登录 |
| GET | `/booth-maps/:id` | 展位图详情 | 已登录 |
| PUT | `/booth-maps/:id` | 更新展位图 | admin, exhibition_manager |
| POST | `/booth-maps/:id/publish` | 发布展位图 | admin, exhibition_manager |

**展位数据结构**：
```json
{
  "id": "uuid",
  "code": "A101",
  "name": "1号展位",
  "type": "standard",
  "status": "available",
  "area": 9,
  "standardPrice": 13500,
  "actualPrice": 13500,
  "position": {
    "x": 10,
    "y": 10,
    "width": 90,
    "height": 90
  },
  "topology": {
    "adjacentBoothIds": ["A102", "A103"],
    "oppositeBoothIds": ["B101"],
    "nearestExit": "EXIT-1",
    "aisleWidth": 2
  },
  "zone": {
    "id": "uuid",
    "name": "A区",
    "hall": {
      "id": "uuid",
      "name": "1号馆"
    }
  }
}
```

---

### 5.4 销售与订单接口

#### 订单管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/orders` | 创建订单（锁定展位） | sales_manager, sales |
| GET | `/orders` | 订单列表（分页） | 已登录 |
| GET | `/orders/:id` | 订单详情 | 已登录 |
| PUT | `/orders/:id` | 更新订单 | sales_manager, sales |
| POST | `/orders/:id/confirm` | 确认订单 | sales_manager |
| POST | `/orders/:id/cancel` | 取消订单 | sales_manager |
| POST | `/orders/:id/payments` | 添加付款记录 | finance, sales_manager |
| POST | `/payments/:id/confirm` | 确认到账 | finance |
| POST | `/orders/:id/contract` | 生成合同 | sales_manager |
| PUT | `/contracts/:id/status` | 更新合同状态 | admin, sales_manager |

**创建订单请求**（支持幂等）：
```json
{
  "exhibitionId": "exhibition-uuid",
  "exhibitorId": "exhibitor-uuid",
  "exhibitorName": "上海汽车集团股份有限公司",
  "salesRepId": "sales-uuid",
  "salesRepName": "张三",
  "discountCode": "VIP2026",
  "contractDate": "2026-06-01",
  "dueDate": "2026-06-30",
  "holdDuration": 30,
  "items": [
    {
      "boothId": "booth-uuid-1",
      "boothCode": "A101",
      "boothType": "standard",
      "area": 9,
      "unitPrice": 1500,
      "discountRate": 0.9
    },
    {
      "boothId": "booth-uuid-2",
      "boothCode": "A102",
      "boothType": "raw_space",
      "area": 100,
      "unitPrice": 1200
    }
  ]
}
```

**添加付款请求**：
```json
{
  "amount": 50000,
  "method": "bank_transfer",
  "paymentDate": "2026-06-15",
  "transactionId": "BT202606150001",
  "vouchers": ["https://example.com/voucher1.jpg"]
}
```

#### 优惠管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/discounts` | 创建优惠策略 | admin, sales_manager |
| GET | `/discounts` | 优惠列表 | sales_manager, sales |
| GET | `/discounts/:id` | 优惠详情 | sales_manager, sales |
| POST | `/discounts/apply` | 试算优惠 | sales_manager, sales |
| PUT | `/discounts/:id` | 更新优惠 | admin, sales_manager |
| DELETE | `/discounts/:id` | 删除优惠 | admin |

**创建优惠请求**：
```json
{
  "name": "早鸟优惠10%",
  "code": "EARLY10",
  "type": "percentage",
  "value": 10,
  "scope": "exhibition",
  "exhibitionId": "exhibition-uuid",
  "minArea": 36,
  "maxDiscount": 50000,
  "validFrom": "2026-01-01",
  "validTo": "2026-03-31",
  "usageLimit": 100,
  "description": "早鸟优惠，面积36㎡以上享受10%折扣，最高5万"
}
```

**优惠类型**：
- `percentage`：按百分比折扣（value为折扣比例，如10表示9折）
- `fixed`：固定金额减免（value为减免金额）
- `floor`：满额减免（value为满额基数，每满减100）

---

### 5.5 展商档案接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/exhibitors/register` | 展商注册（公开） | 公开 |
| GET | `/exhibitors` | 展商列表（分页） | 已登录 |
| GET | `/exhibitors/:id` | 展商详情 | 已登录 |
| PUT | `/exhibitors/:id` | 更新展商信息 | admin, exhibitor_manager |
| POST | `/exhibitors/:id/approve` | 审核通过 | admin, exhibitor_manager |
| POST | `/exhibitors/:id/reject` | 审核拒绝 | admin, exhibitor_manager |
| POST | `/exhibitors/:id/assign-booth` | 分配展位 | admin, sales_manager |
| GET | `/exhibitors/:id/history` | 参展历史 | 已登录 |
| POST | `/exhibitors/:id/contacts` | 添加联系人 | admin, exhibitor_manager |
| PUT | `/contacts/:id` | 更新联系人 | admin, exhibitor_manager |
| DELETE | `/contacts/:id` | 删除联系人 | admin, exhibitor_manager |

**展商注册请求**：
```json
{
  "companyName": "上海汽车集团股份有限公司",
  "companyType": "state_owned",
  "industry": "Automotive",
  "categories": ["乘用车", "新能源汽车"],
  "province": "上海市",
  "city": "上海市",
  "address": "上海市静安区威海路489号",
  "sourceChannel": "官方网站",
  "website": "https://www.saicmotor.com",
  "description": "中国最大的汽车制造商之一",
  "contactName": "王经理",
  "contactPhone": "13800138000",
  "contactEmail": "expo@saicmotor.com",
  "expectedArea": 200,
  "expectedBoothType": "raw_space",
  "businessLicense": "https://example.com/license.jpg"
}
```

**分配展位请求**：
```json
{
  "boothIds": ["booth-uuid-1", "booth-uuid-2"],
  "exhibitionId": "exhibition-uuid"
}
```

---

### 5.6 证件管理接口

#### 证件类型配置

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/badge-types` | 创建证件类型 | admin, badge_manager |
| GET | `/badge-types` | 证件类型列表 | 已登录 |
| PUT | `/badge-types/:id` | 更新证件类型 | admin, badge_manager |
| DELETE | `/badge-types/:id` | 删除证件类型 | admin |

**创建证件类型请求**：
```json
{
  "name": "参展商证",
  "code": "EXHIBITOR",
  "badgeType": "exhibitor",
  "permissions": {
    "enterExhibition": true,
    "enterSetup": true,
    "enterTeardown": true,
    "accessVip": false,
    "allowedZones": ["A", "B", "C"],
    "maxVerifyCount": 10
  },
  "validDays": 10,
  "price": 0,
  "enabled": true
}
```

#### 证件管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/badges` | 单个生成证件 | admin, badge_manager |
| POST | `/badges/batch` | 批量生成证件（支持幂等） | admin, badge_manager |
| GET | `/badges` | 证件列表（分页） | 已登录 |
| GET | `/badges/:id` | 证件详情 | 已登录 |
| GET | `/badges/:id/qrcode` | 获取证件二维码 | 已登录 |
| PUT | `/badges/:id` | 更新证件信息 | admin, badge_manager |
| POST | `/badges/:id/activate` | 激活证件 | admin, badge_manager |
| POST | `/badges/:id/cancel` | 注销证件 | admin, badge_manager |
| POST | `/badges/verify` | 证件核验（支持幂等） | onsite_manager, staff |
| GET | `/badge-batches` | 证件批次列表 | admin, badge_manager |
| GET | `/badge-batches/:id` | 批次详情 | admin, badge_manager |

**单个生成证件请求**：
```json
{
  "exhibitionId": "exhibition-uuid",
  "exhibitorId": "exhibitor-uuid",
  "type": "exhibitor",
  "badgeTypeCode": "EXHIBITOR",
  "name": "张三",
  "gender": "male",
  "mobile": "13800138000",
  "idCard": "310101199001011234",
  "company": "上海汽车集团",
  "position": "市场部经理",
  "photoUrl": "https://example.com/photo.jpg"
}
```

**批量生成证件请求**（支持幂等）：
```json
{
  "exhibitionId": "exhibition-uuid",
  "exhibitorId": "exhibitor-uuid",
  "name": "上汽集团第一批证件",
  "badgeType": "exhibitor",
  "badgeTypeCode": "EXHIBITOR",
  "persons": [
    {
      "name": "张三",
      "gender": "male",
      "mobile": "13800138000",
      "idCard": "310101199001011234",
      "company": "上海汽车集团",
      "position": "市场部经理",
      "photoUrl": "https://example.com/photo1.jpg"
    },
    {
      "name": "李四",
      "gender": "female",
      "mobile": "13900139000",
      "idCard": "310101199202024321",
      "company": "上海汽车集团",
      "position": "销售代表",
      "photoUrl": "https://example.com/photo2.jpg"
    }
  ]
}
```

**证件核验请求**（支持幂等）：
```json
{
  "qrToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "requestId": "req-uuid",
  "location": "1号馆入口A闸机"
}
```

**证件核验响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "success": true,
    "badge": {
      "id": "uuid",
      "badgeNo": "BADGE2026060100001",
      "type": "exhibitor",
      "name": "张三",
      "company": "上海汽车集团",
      "status": "active",
      "verifyCount": 1,
      "maxVerifyCount": 10
    },
    "message": "核验通过，欢迎参展"
  }
}
```

---

### 5.7 搭建报馆接口

#### 搭建申请

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/construction-applications` | 创建搭建申请 | exhibitor, construction_manager |
| GET | `/construction-applications` | 申请列表（分页） | 已登录 |
| GET | `/construction-applications/:id` | 申请详情 | 已登录 |
| PUT | `/construction-applications/:id` | 更新申请 | exhibitor, construction_manager |
| POST | `/construction-applications/:id/submit` | 提交审核 | exhibitor |
| POST | `/construction-applications/:id/review` | 审核 | construction_manager |
| POST | `/construction-applications/:id/cancel` | 撤销申请 | exhibitor, construction_manager |

**创建搭建申请请求**：
```json
{
  "exhibitionId": "exhibition-uuid",
  "exhibitorId": "exhibitor-uuid",
  "boothId": "booth-uuid",
  "boothCode": "A101",
  "constructorName": "上海展览工程有限公司",
  "constructorQualification": "一级资质",
  "projectManager": "王工",
  "projectManagerPhone": "13800138000",
  "safetyOfficer": "李工",
  "safetyOfficerPhone": "13900139000",
  "electrician": "张工",
  "electricianLicense": "DG3101011990001",
  "workerCount": "10人",
  "setupStartDate": "2026-11-01T09:00:00.000Z",
  "setupEndDate": "2026-11-04T18:00:00.000Z",
  "teardownStartDate": "2026-11-11T09:00:00.000Z",
  "teardownEndDate": "2026-11-13T18:00:00.000Z",
  "requirements": {
    "power": {
      "required": true,
      "capacity": 50,
      "voltage": 380,
      "socketCount": 10
    },
    "network": {
      "required": true,
      "type": "wired",
      "bandwidth": 100,
      "ipCount": 5
    },
    "water": {
      "required": true,
      "type": "water"
    }
  },
  "structure": {
    "isSpecialDecoration": true,
    "height": 6,
    "isOpenShelf": false,
    "hasStaircase": true,
    "hasElevator": false,
    "structureType": "铝合金型材",
    "totalWeight": 5000
  },
  "schemeDescription": "双层特装展台，采用铝合金型材结构，高度6米"
}
```

#### 图纸与材料

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/construction-applications/:id/drawings` | 上传图纸 | exhibitor |
| GET | `/construction-applications/:id/drawings` | 图纸列表 | 已登录 |
| POST | `/drawings/:id/review` | 审核图纸 | construction_manager |
| POST | `/construction-applications/:id/materials` | 提交材料清单 | exhibitor |
| GET | `/construction-applications/:id/materials` | 材料清单 | 已登录 |

**上传图纸请求**：
```json
{
  "drawingType": "floor_plan",
  "name": "展位平面图",
  "version": "v1.0",
  "fileUrl": "https://example.com/drawings/floor_plan_v1.pdf",
  "fileSize": 2048,
  "fileType": "application/pdf"
}
```

#### 押金与违规管理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/construction-deposits` | 创建押金记录 | finance, construction_manager |
| GET | `/construction-deposits` | 押金列表 | finance, construction_manager |
| POST | `/construction-deposits/:id/confirm` | 确认到账 | finance |
| POST | `/construction-deposits/:id/refund` | 退还押金 | finance, construction_manager |
| POST | `/construction-violations` | 创建违规记录 | construction_manager, onsite_manager |
| GET | `/construction-violations` | 违规记录列表 | construction_manager, onsite_manager |
| POST | `/construction-violations/:id/process` | 处理违规 | construction_manager |
| POST | `/construction-inspections` | 提交安全检查 | construction_manager |
| GET | `/construction-inspections` | 检查记录列表 | construction_manager |

**创建押金请求**：
```json
{
  "applicationId": "application-uuid",
  "exhibitorId": "exhibitor-uuid",
  "boothId": "booth-uuid",
  "amount": 10000,
  "depositType": "structure",
  "remark": "特装搭建押金，面积100㎡，100元/㎡"
}
```

**创建违规记录请求**：
```json
{
  "applicationId": "application-uuid",
  "exhibitorId": "exhibitor-uuid",
  "boothId": "booth-uuid",
  "violationType": "fire_safety",
  "description": "未按规定配备灭火器",
  "fineAmount": 2000,
  "images": ["https://example.com/violation1.jpg"],
  "reportedBy": "安检员",
  "reportedAt": "2026-11-02T14:30:00.000Z"
}
```

---

### 5.8 现场服务接口

#### 进馆登记

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/check-in-records` | 进馆登记（支持幂等） | onsite_manager, staff |
| GET | `/check-in-records` | 登记记录列表 | onsite_manager |
| GET | `/check-in-records/statistics` | 进馆统计 | onsite_manager, admin |

**进馆登记请求**（支持幂等）：
```json
{
  "exhibitionId": "exhibition-uuid",
  "badgeId": "badge-uuid",
  "badgeNo": "BADGE2026060100001",
  "checkInType": "exhibition",
  "personName": "张三",
  "personMobile": "13800138000",
  "idCard": "310101199001011234",
  "companyName": "上海汽车集团",
  "exhibitorId": "exhibitor-uuid",
  "boothId": "booth-uuid",
  "location": "1号馆入口A闸机",
  "device": "闸机-001",
  "temperature": 36.5,
  "verifyRequestId": "verify-req-uuid",
  "remark": "正常进馆"
}
```

#### 展位巡查

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/booth-inspections` | 创建巡查记录 | onsite_manager, staff |
| GET | `/booth-inspections` | 巡查记录列表 | onsite_manager |
| GET | `/booth-inspections/:id` | 巡查详情 | onsite_manager |
| POST | `/booth-inspections/:id/rectify` | 提交整改 | exhibitor |
| POST | `/booth-inspections/:id/review` | 整改复核 | onsite_manager |

**创建巡查记录请求**：
```json
{
  "inspectionType": "fire_safety",
  "exhibitionId": "exhibition-uuid",
  "exhibitorId": "exhibitor-uuid",
  "boothId": "booth-uuid",
  "boothCode": "A101",
  "checkItems": [
    { "name": "灭火器配备", "result": "fail", "remark": "缺少2具4kg干粉灭火器" },
    { "name": "电气安全", "result": "pass" }
  ],
  "issues": "消防器材配备不足，存在安全隐患",
  "issueLevel": "major",
  "rectificationRequirements": "限24小时内配备足够的灭火器",
  "rectificationDeadline": "2026-11-03T14:00:00.000Z",
  "images": ["https://example.com/inspection1.jpg"],
  "status": "fail",
  "signature": "展商代表签字",
  "remark": "已现场告知展商负责人"
}
```

#### 投诉处理

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/complaints` | 创建投诉 | onsite_manager, staff |
| GET | `/complaints` | 投诉列表 | onsite_manager |
| GET | `/complaints/:id` | 投诉详情 | onsite_manager |
| POST | `/complaints/:id/handle` | 分配处理 | onsite_manager |
| POST | `/complaints/:id/complete` | 处理完成 | onsite_manager |

**创建投诉请求**：
```json
{
  "complaintType": "noise",
  "source": "on_site",
  "exhibitionId": "exhibition-uuid",
  "complainantName": "王先生",
  "complainantMobile": "13800138000",
  "complainantCompany": "某科技公司",
  "complainantIdentity": "参观观众",
  "boothId": "booth-uuid",
  "boothCode": "A102",
  "respondent": "A102展位",
  "location": "1号馆A区",
  "content": "该展位音响音量过大，严重影响周边展位交流",
  "images": ["https://example.com/complaint1.jpg"],
  "urgency": "high",
  "remark": "已多次口头提醒无效"
}
```

**投诉处理请求**：
```json
{
  "handler": "李主管",
  "process": "已联系A102展位负责人，要求将音量调至60分贝以下",
  "result": "已协调降低音响音量",
  "status": "processing"
}
```

**投诉完成请求**：
```json
{
  "result": "展位已将音响音量调至规定范围内，投诉人表示满意",
  "isSatisfied": true,
  "satisfactionScore": 5,
  "feedback": "处理及时，效果很好"
}
```

#### 现场服务

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/onsite-services` | 创建服务申请 | onsite_manager, staff |
| GET | `/onsite-services` | 服务列表 | onsite_manager |
| GET | `/onsite-services/:id` | 服务详情 | onsite_manager |
| PUT | `/onsite-services/:id` | 更新服务 | onsite_manager |
| POST | `/onsite-services/:id/complete` | 完成服务 | onsite_manager |

**创建服务申请请求**：
```json
{
  "serviceType": "maintenance",
  "exhibitionId": "exhibition-uuid",
  "applicantName": "张经理",
  "applicantMobile": "13800138000",
  "applicantCompany": "上海汽车集团",
  "location": "A101展位",
  "description": "展位射灯不亮，需要维修",
  "appointmentTime": "2026-11-02T10:00:00.000Z",
  "fee": 200,
  "remark": "请尽快安排"
}
```

---

### 5.9 统计报表接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/statistics/dashboard/:exhibitionId` | 仪表盘数据 | admin, exhibition_manager |
| GET | `/statistics/booth-sales/:exhibitionId` | 展位销售进度 | admin, sales_manager |
| GET | `/statistics/sales/:exhibitionId` | 销售数据统计 | admin, sales_manager, finance |
| GET | `/statistics/exhibitors/:exhibitionId` | 展商来源统计 | admin, exhibitor_manager |
| GET | `/statistics/badges/:exhibitionId` | 证件使用率 | admin, badge_manager, onsite_manager |
| GET | `/statistics/revenue/:exhibitionId` | 收入报表 | admin, finance |
| GET | `/statistics/comprehensive/:exhibitionId` | 综合报表 | admin, exhibition_manager |
| GET | `/statistics/export/:exhibitionId` | 导出报表 | admin, finance |

**仪表盘响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "keyMetrics": [
      {
        "label": "销售展位",
        "value": 856,
        "total": 1200,
        "unit": "个",
        "rate": 71.33
      },
      {
        "label": "销售面积",
        "value": "12840",
        "total": "18000",
        "unit": "㎡",
        "rate": 71.33
      },
      {
        "label": "确认订单",
        "value": 320,
        "total": 345,
        "unit": "单",
        "rate": 92.75
      },
      {
        "label": "销售金额",
        "value": "19260000",
        "total": "27000000",
        "unit": "元",
        "rate": 71.33
      },
      {
        "label": "通过展商",
        "value": 342,
        "total": 368,
        "unit": "家",
        "rate": 92.93
      },
      {
        "label": "证件核验",
        "value": 12850,
        "total": 15000,
        "unit": "张",
        "rate": 85.67
      }
    ],
    "todayVerify": 1856,
    "boothSalesChart": [
      {
        "zone": "A区",
        "available": 50,
        "reserved": 30,
        "sold": 120,
        "locked": 0
      }
    ],
    "recentOrders": []
  }
}
```

**展位销售进度响应**：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "summary": {
      "totalBooths": 1200,
      "totalArea": 18000,
      "soldBooths": 856,
      "soldArea": 12840,
      "boothSalesRate": 71.33,
      "areaSalesRate": 71.33,
      "totalRevenue": 19260000,
      "avgPricePerSqm": 1500,
      "avgPricePerBooth": 22500
    },
    "byStatus": {
      "available": { "count": 344, "area": 5160 },
      "reserved": { "count": 89, "area": 1335 },
      "sold": { "count": 856, "area": 12840 },
      "locked": { "count": 11, "area": 165 }
    },
    "byType": {
      "standard": { "count": 720, "area": 6480 },
      "raw_space": { "count": 136, "area": 6360 }
    },
    "byZone": [
      {
        "zoneName": "A区",
        "totalBooths": 200,
        "soldBooths": 170,
        "totalArea": 3000,
        "soldArea": 2550,
        "revenue": 3825000
      }
    ]
  }
}
```

---

## 6. 安全与权限

### 6.1 角色定义

| 角色代码 | 角色名称 | 主要权限 |
|----------|----------|----------|
| `admin` | 系统管理员 | 所有权限 |
| `exhibition_manager` | 展会经理 | 展会、场馆、展区、展位图管理 |
| `sales_manager` | 销售经理 | 订单管理、优惠策略、展位销售 |
| `sales` | 销售人员 | 创建订单、查看客户 |
| `exhibitor_manager` | 展商经理 | 展商审核、档案管理 |
| `badge_manager` | 证件经理 | 证件类型配置、批量生成 |
| `construction_manager` | 搭建经理 | 搭建申请审核、押金管理 |
| `onsite_manager` | 现场经理 | 进馆登记、巡查、投诉处理 |
| `finance` | 财务人员 | 付款确认、收入报表 |
| `staff` | 现场工作人员 | 证件核验、进馆登记 |

### 6.2 权限控制

- **认证方式**：JWT Token 存储用户角色和权限
- **守卫检查**：`@Roles()` 装饰器 + `AuthGuard` 守卫
- **细粒度权限**：支持到接口级别的权限控制
- **数据隔离**：销售人员只能查看自己的订单

---

## 7. 关键业务流程

### 7.1 展位销售流程

```
1. 展位锁定
   ↓
2. 创建订单（生成订单号、占位30分钟）
   ↓
3. 优惠试算 → 应用折扣
   ↓
4. 生成合同
   ↓
5. 展商付款 → 创建付款记录
   ↓
6. 财务确认到账 → 订单状态更新为 PAID
   ↓
7. 展位状态更新为 SOLD → 释放锁
   ↓
8. 分配展商 → 关联展商ID
```

### 7.2 证件生成与核验流程

```
1. 提交批量生成请求（带幂等键）
   ↓
2. 幂等检查 → 已处理直接返回
   ↓
3. 创建批次记录 → 状态 PROCESSING
   ↓
4. 循环生成证件
   ├─ 生成证件编号
   ├─ 生成权限配置
   ├─ 生成二维码token
   └─ 保存证件记录
   ↓
5. 更新批次状态 → COMPLETED
   ↓
6. 现场核验
   ├─ 解析二维码
   ├─ 请求ID幂等检查
   ├─ 证件状态校验
   ├─ 权限校验
   ├─ 有效期校验
   ├─ 核验次数校验
   ├─ 记录核验日志
   └─ 更新证件核验次数
```

### 7.3 搭建报馆流程

```
1. 展商提交搭建申请 + 图纸
   ↓
2. 缴纳押金
   ↓
3. 图纸审核
   ├─ 平面图审核
   ├─ 结构图审核
   ├─ 电路图审核
   └─ 材料清单审核
   ↓
4. 审核通过 → 允许进场搭建
   ↓
5. 现场安全检查
   ↓
6. 搭建完成 → 竣工验收
   ↓
7. 展会期间巡查（违规处理 → 扣款）
   ↓
8. 撤展完成 → 无违规 → 退还押金
```

---

## 8. 启动说明

### 8.1 环境要求

- Node.js >= 18.x
- npm >= 9.x

### 8.2 安装依赖

```bash
npm install
```

### 8.3 环境配置

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

### 8.4 启动服务

```bash
# 开发模式
npm run start:dev

# 生产构建
npm run build
npm run start:prod
```

### 8.5 访问接口文档

启动后访问 Swagger 文档：
```
http://localhost:3000/api-docs
```

---

## 9. 实体清单（40+）

| 模块 | 实体类 | 说明 |
|------|--------|------|
| 公共 | [BaseEntity](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/common/entities/base.entity.ts) | 基础实体（软删除、审计） |
| 认证 | [User](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/auth/entities/user.entity.ts) | 用户 |
| 展会 | [Exhibition](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/exhibition.entity.ts) | 展会 |
| 展会 | [Venue](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/venue.entity.ts) | 场馆 |
| 展会 | [Hall](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/hall.entity.ts) | 展馆 |
| 展会 | [Zone](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/zone.entity.ts) | 展区 |
| 展会 | [Booth](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/booth.entity.ts) | 展位（含拓扑） |
| 展会 | [BoothMap](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibition/entities/booth-map.entity.ts) | 展位图 |
| 销售 | [Order](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/sales/entities/order.entity.ts) | 订单 |
| 销售 | [OrderItem](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/sales/entities/order-item.entity.ts) | 订单明细 |
| 销售 | [Payment](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/sales/entities/payment.entity.ts) | 付款记录 |
| 销售 | [Discount](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/sales/entities/discount.entity.ts) | 优惠策略 |
| 销售 | [Contract](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/sales/entities/contract.entity.ts) | 合同 |
| 展商 | [Exhibitor](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibitor/entities/exhibitor.entity.ts) | 展商 |
| 展商 | [Contact](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibitor/entities/contact.entity.ts) | 联系人 |
| 展商 | [ExhibitorCategory](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibitor/entities/exhibitor-category.entity.ts) | 参展品类 |
| 展商 | [ExhibitorHistory](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/exhibitor/entities/exhibitor-history.entity.ts) | 参展历史 |
| 证件 | [Badge](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge.entity.ts) | 证件 |
| 证件 | [BadgeBatch](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge-batch.entity.ts) | 证件批次（含幂等键） |
| 证件 | [BadgeTypeConfig](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge-type-config.entity.ts) | 证件类型配置 |
| 证件 | [BadgeVerifyLog](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/badge/entities/badge-verify-log.entity.ts) | 核验日志（含幂等键） |
| 搭建 | [ConstructionApplication](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-application.entity.ts) | 搭建申请 |
| 搭建 | [ConstructionDrawing](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-drawing.entity.ts) | 图纸 |
| 搭建 | [ConstructionMaterial](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-material.entity.ts) | 材料清单 |
| 搭建 | [ConstructionDeposit](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-deposit.entity.ts) | 押金 |
| 搭建 | [ConstructionViolation](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-violation.entity.ts) | 违规扣款 |
| 搭建 | [ConstructionInspection](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/construction/entities/construction-inspection.entity.ts) | 安全检查 |
| 现场 | [CheckInRecord](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/onsite/entities/check-in-record.entity.ts) | 进馆登记 |
| 现场 | [BoothInspection](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/onsite/entities/booth-inspection.entity.ts) | 展位巡查 |
| 现场 | [Complaint](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/onsite/entities/complaint.entity.ts) | 投诉处理 |
| 现场 | [OnsiteService](file:///c:/Users/Administrator/Desktop/0601solocodernew/kt-197-1/src/modules/onsite/entities/onsite-service.entity.ts) | 现场服务 |

---

## 10. 技术亮点总结

1. **展位图拓扑自动计算**：通过坐标自动识别相邻、对面展位，距离设施距离，无需人工维护
2. **展位并发锁定**：内存锁 + 数据库状态双重保护，防止超售，支持超时自动释放
3. **双重幂等设计**：请求头幂等键 + 内容哈希幂等键，确保批量操作不重复
4. **证件核验幂等**：请求ID防止重复核验，二维码token防篡改
5. **完整工作流**：订单、搭建申请、投诉处理都设计了完整的状态流转
6. **多维度统计**：销售进度、展商来源、证件使用率、收入报表，支持数据导出
7. **RBAC权限体系**：9种角色，细粒度权限控制
8. **审计追踪**：所有操作记录创建人、更新人、操作时间，支持软删除
