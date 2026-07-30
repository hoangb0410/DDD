# Domain-Driven Design (DDD) — Tài liệu đầy đủ

> Tài liệu này giải thích kiến trúc DDD từ khái niệm đến thực hành. Repo đi kèm một dự án NestJS minh họa (Bounded Context `Order`) — xem [Phụ lục: Dự án minh họa](#phụ-lục-dự-án-minh-họa) ở cuối tài liệu.

## Mục lục

**Phần lý thuyết (nội dung chính)**

1. [DDD là gì?](#1-ddd-là-gì)
2. [Strategic Design (Thiết kế chiến lược)](#2-strategic-design-thiết-kế-chiến-lược)
3. [Tactical Design — Các Building Blocks](#3-tactical-design--các-building-blocks)
4. [Kiến trúc phân tầng (Layered Architecture)](#4-kiến-trúc-phân-tầng-layered-architecture)
5. [Các nguyên tắc vàng](#5-các-nguyên-tắc-vàng)
6. [Những sai lầm thường gặp](#6-những-sai-lầm-thường-gặp)
7. [Khi nào nên / không nên dùng DDD](#7-khi-nào-nên--không-nên-dùng-ddd)
8. [Đọc thêm](#8-đọc-thêm)

**Phụ lục (minh họa)**

- [Dự án minh họa: cấu trúc, luồng request, cách chạy](#phụ-lục-dự-án-minh-họa)

---

## 1. DDD là gì?

**Domain-Driven Design** là phương pháp thiết kế phần mềm do Eric Evans giới thiệu (2003), với tư tưởng cốt lõi:

> **Phần mềm phải được xây dựng xoay quanh nghiệp vụ (domain), chứ không phải xoay quanh database hay framework.**

Thay vì bắt đầu bằng câu hỏi *"bảng database có những cột gì?"*, DDD bắt đầu bằng *"nghiệp vụ hoạt động như thế nào? Có những quy tắc gì?"*.

### So sánh nhanh với cách viết truyền thống (Anemic Model)

| | Cách truyền thống | DDD |
|---|---|---|
| Logic nghiệp vụ nằm ở | Service (hàm dài, if/else) | Bên trong Entity / Aggregate |
| Model | "Anemic" — chỉ có getter/setter | "Rich" — có hành vi, tự bảo vệ tính đúng đắn |
| Database | Trung tâm của thiết kế | Chỉ là chi tiết hạ tầng (infrastructure) |
| Thay đổi nghiệp vụ | Sửa nhiều nơi, dễ lỗi | Sửa tập trung trong domain layer |

**Ví dụ Anemic Model (cách nên tránh):**

```ts
// ❌ Entity chỉ là túi dữ liệu, logic nằm rải rác ở service
order.status = 'PLACED';  // ai cũng set được, không kiểm tra gì
order.items = [];         // đơn hàng rỗng vẫn "PLACED" được?
```

**Ví dụ Rich Model (cách DDD):**

```ts
// ✅ Entity tự bảo vệ quy tắc nghiệp vụ (invariant)
order.place(); // bên trong tự kiểm tra: phải có ít nhất 1 item, status phải là DRAFT
               // nếu vi phạm → ném DomainException
```

DDD gồm 2 nhóm công cụ:

- **Strategic Design** — chia hệ thống lớn thành các phần đúng ranh giới nghiệp vụ (mục 2).
- **Tactical Design** — các "viên gạch" để xây code bên trong mỗi phần (mục 3).

---

## 2. Strategic Design (Thiết kế chiến lược)

Strategic Design trả lời câu hỏi **"chia hệ thống lớn thành các phần như thế nào?"** — quan trọng nhất khi làm hệ thống lớn / microservices.

### 2.1. Ubiquitous Language (Ngôn ngữ chung)

Cả team (dev + BA + khách hàng) dùng **cùng một bộ từ vựng** để nói về nghiệp vụ, và từ vựng đó **xuất hiện y nguyên trong code**.

- Nếu nghiệp vụ gọi là "đặt hàng" (*place order*) → code phải có method `order.place()`, không phải `order.updateStatus(2)`.
- Nếu nghiệp vụ phân biệt "Khách hàng" (Customer) và "Người nhận hàng" (Recipient) → code cũng phải có 2 khái niệm riêng.

Lợi ích: khi khách hàng nói *"đơn hàng đã chốt thì không sửa được nữa"*, dev tìm ngay được chỗ code tương ứng — vì code dùng đúng những từ đó.

### 2.2. Bounded Context (Ngữ cảnh giới hạn)

Một khái niệm có thể mang **ý nghĩa khác nhau ở các ngữ cảnh khác nhau**. Bounded Context là ranh giới mà bên trong đó, mỗi từ chỉ có đúng một nghĩa.

Ví dụ từ **"Product"**:
- Trong context **Catalog**: có tên, mô tả, hình ảnh, SEO...
- Trong context **Ordering**: chỉ cần id, tên, giá tại thời điểm đặt.
- Trong context **Shipping**: chỉ cần cân nặng, kích thước.

→ **Không** dùng chung 1 class `Product` khổng lồ cho cả 3. Mỗi context có model riêng.

Bounded Context là đơn vị chia microservices tự nhiên nhất: mỗi context có thể thành một service riêng, hoặc một module riêng trong monolith (trong NestJS: một module trong `src/modules/`).

### 2.3. Context Map

Sơ đồ mô tả các Bounded Context giao tiếp với nhau như thế nào (qua event, API, shared kernel...). Một số pattern phổ biến:

- **Customer/Supplier**: context này cung cấp dữ liệu cho context kia, có thỏa thuận rõ ràng.
- **Conformist**: bên dùng chấp nhận model của bên cung cấp y nguyên.
- **Anti-Corruption Layer (ACL)**: lớp "phiên dịch" để model bẩn/legacy của hệ thống ngoài không lây lan vào domain của mình.

---

## 3. Tactical Design — Các Building Blocks

Tactical Design trả lời câu hỏi **"bên trong một Bounded Context, code được tổ chức bằng những viên gạch nào?"**

### 3.1. Entity (Thực thể)

- Có **danh tính (identity)** riêng, không đổi theo thời gian.
- Hai entity **bằng nhau khi cùng ID**, dù thuộc tính khác nhau.
- Có vòng đời: được tạo ra, thay đổi, có thể bị xóa.

```ts
// Order id=1 hôm qua có 2 items, hôm nay 5 items → vẫn là MỘT đơn hàng đó
class Order extends Entity {
  private _status: OrderStatus;
  private _items: OrderItem[];
}
```

Điểm quan trọng: entity trong DDD **không expose setter thô** — mọi thay đổi state phải đi qua method nghiệp vụ (`place()`, `cancel()`...) để entity tự bảo vệ tính đúng đắn của nó.

📁 Minh họa: [entity.base.ts](src/shared/domain/entity.base.ts), [order-item.entity.ts](src/modules/order/domain/entities/order-item.entity.ts)

### 3.2. Value Object (Đối tượng giá trị)

- **Không có identity** — được định nghĩa hoàn toàn bởi giá trị của nó.
- Hai VO **bằng nhau khi mọi thuộc tính bằng nhau** (100.000 VND == 100.000 VND).
- **Bất biến (immutable)** — muốn "thay đổi" thì tạo object mới.
- **Tự validate** ngay khi khởi tạo → không bao giờ tồn tại VO không hợp lệ.

```ts
const price = Money.create(100_000, 'VND'); // ném lỗi nếu amount < 0
const total = price.multiply(3);            // trả về Money MỚI, không sửa cái cũ
```

Ví dụ điển hình: `Money`, `Email`, `Address`, `DateRange`, `PhoneNumber`.

> 💡 Mẹo: nếu bạn đang truyền `string`/`number` thô và phải validate nó ở nhiều nơi → đó là dấu hiệu nên tạo Value Object.

📁 Minh họa: [value-object.base.ts](src/shared/domain/value-object.base.ts), [money.vo.ts](src/modules/order/domain/value-objects/money.vo.ts)

### 3.3. Aggregate & Aggregate Root

**Aggregate** = một cụm Entity + Value Object được coi là **một đơn vị nhất quán** về mặt dữ liệu.

**Aggregate Root** = entity "đầu não" của cụm đó. Quy tắc:

1. **Mọi thao tác từ bên ngoài phải đi qua Root** — không được sửa trực tiếp entity con.
2. **Root chịu trách nhiệm bảo vệ invariant** (quy tắc bất biến) của cả cụm.
3. **Repository chỉ tồn tại cho Aggregate Root** — không có `OrderItemRepository`.
4. Aggregate khác nhau chỉ tham chiếu nhau **qua ID**, không giữ object reference.
5. **Một transaction chỉ nên sửa một Aggregate.**

```
┌─────────────── Order Aggregate ───────────────┐
│  Order (Aggregate Root)                        │
│   ├── customerName: CustomerName (VO)          │
│   ├── status: OrderStatus                      │
│   └── items: OrderItem[] (Entity con)          │
│        └── unitPrice: Money (VO)               │
└────────────────────────────────────────────────┘
        ▲ bên ngoài chỉ được thao tác qua Order:
        order.addItem(...)                  ✅
        order.items[0].changeQuantity(99)   ❌
```

**Invariant** là quy tắc phải đúng ở MỌI thời điểm, ví dụ: *"đơn hàng đã PLACED thì không được thêm/bớt item"*, *"không thể place đơn hàng rỗng"*. Các quy tắc này nằm **bên trong class Order**, không nằm ở service — đó chính là điểm khác biệt lớn nhất so với cách viết truyền thống.

📁 Minh họa: [aggregate-root.base.ts](src/shared/domain/aggregate-root.base.ts), [order.entity.ts](src/modules/order/domain/entities/order.entity.ts)

### 3.4. Domain Event (Sự kiện nghiệp vụ)

Ghi lại **một điều đã xảy ra** trong domain, đặt tên ở **thì quá khứ**: `OrderPlaced`, `PaymentReceived`.

- Aggregate phát event khi có thay đổi quan trọng.
- Các phần khác của hệ thống (gửi email, trừ kho...) **lắng nghe** event thay vì bị gọi trực tiếp → giảm coupling.
- Event chỉ được phát **sau khi aggregate đã lưu thành công** — không thông báo về thay đổi chưa tồn tại.

```ts
// Bên trong Order.place():
this.addDomainEvent(new OrderPlacedEvent(this.id, this.totalAmount));
// Sau khi repository lưu thành công → dispatcher phát event cho các handler
```

Domain Event cũng là cầu nối giữa các Bounded Context: context `Ordering` phát `OrderPlaced`, context `Inventory` lắng nghe để trừ kho — hai context không gọi trực tiếp nhau.

📁 Minh họa: [domain-event.base.ts](src/shared/domain/domain-event.base.ts), [order-placed.event.ts](src/modules/order/domain/events/order-placed.event.ts), handler tại [order-placed.handler.ts](src/modules/order/application/event-handlers/order-placed.handler.ts)

### 3.5. Repository (Kho lưu trữ)

- Trừu tượng hóa việc **lưu/lấy Aggregate**, làm cho domain layer không biết gì về database.
- **Interface (port) đặt ở domain layer**, **implementation (adapter) đặt ở infrastructure layer** — đây là **Dependency Inversion**.

```ts
// domain layer — chỉ là interface, không import gì từ TypeORM/Prisma
interface OrderRepositoryPort {
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
}

// infrastructure layer — implement bằng công nghệ cụ thể
class OrderInMemoryRepository implements OrderRepositoryPort { ... }
// mai này đổi sang Postgres → chỉ viết class mới, domain KHÔNG đổi 1 dòng nào
```

📁 Minh họa: port tại [order.repository.port.ts](src/modules/order/domain/repositories/order.repository.port.ts), adapter tại [order.in-memory.repository.ts](src/modules/order/infrastructure/repositories/order.in-memory.repository.ts), binding tại [order.module.ts](src/modules/order/order.module.ts)

### 3.6. Domain Service

Khi một logic nghiệp vụ **không thuộc về riêng một Entity/VO nào** (ví dụ: tính phí ship dựa trên cả Order, Customer và Warehouse) → đặt vào Domain Service. Domain Service **thuần nghiệp vụ, stateless, không đụng database**.

> ⚠️ Đừng lạm dụng: nếu logic thuộc về một Entity thì để trong Entity. Domain Service quá nhiều = dấu hiệu của Anemic Model.

### 3.7. Application Service / Use Case

Điều phối (orchestrate) một ca sử dụng hoàn chỉnh: nhận input → lấy aggregate từ repository → gọi method trên aggregate → lưu lại → phát event. **Không chứa logic nghiệp vụ**, chỉ chứa logic điều phối.

```ts
class PlaceOrderUseCase {
  async execute(orderId: string) {
    const order = await this.orderRepo.findById(orderId); // 1. lấy
    if (!order) throw new OrderNotFoundException(orderId);
    order.place();                                        // 2. nghiệp vụ nằm TRONG order
    await this.orderRepo.save(order);                     // 3. lưu
    await this.eventDispatcher.dispatchEventsOf(order);   // 4. phát event
  }
}
```

📁 Minh họa: [src/modules/order/application/use-cases/](src/modules/order/application/use-cases/)

### 3.8. Factory

Đóng gói logic khởi tạo phức tạp của Aggregate. Thường là static method `Order.create(...)` — đảm bảo aggregate sinh ra **luôn hợp lệ** ngay từ đầu và phát event `OrderCreated`. Constructor để `private` để ép mọi nơi phải đi qua factory.

---

## 4. Kiến trúc phân tầng (Layered Architecture)

DDD thường đi kèm kiến trúc 4 tầng (biến thể của Clean/Hexagonal Architecture):

```
┌──────────────────────────────────────────────────────┐
│  PRESENTATION (Interface)                             │
│  Controllers, DTOs request/response, validation pipe  │
│  "Nói chuyện với thế giới bên ngoài qua HTTP"          │
├──────────────────────────────────────────────────────┤
│  APPLICATION                                          │
│  Use Cases, Application DTOs, event handlers           │
│  "Điều phối use case, KHÔNG chứa business rule"        │
├──────────────────────────────────────────────────────┤
│  DOMAIN  ⭐ trái tim của hệ thống                       │
│  Entities, Value Objects, Aggregates, Domain Events,   │
│  Repository interfaces, Domain Services, Exceptions    │
│  "Business rules thuần túy, KHÔNG phụ thuộc framework" │
├──────────────────────────────────────────────────────┤
│  INFRASTRUCTURE                                       │
│  Repository implementations, ORM, message queue,       │
│  external API clients, mappers                         │
│  "Chi tiết kỹ thuật, dễ dàng thay thế"                 │
└──────────────────────────────────────────────────────┘
```

### Quy tắc phụ thuộc (Dependency Rule) — QUAN TRỌNG NHẤT

```
Presentation ──► Application ──► Domain ◄── Infrastructure
```

- Mũi tên chỉ được **hướng vào Domain**. Domain **không import bất cứ thứ gì** từ 3 tầng còn lại (không NestJS decorator*, không TypeORM, không Express).
- Infrastructure phụ thuộc Domain (implement interface của Domain) — **không phải ngược lại**. Đây chính là **Dependency Inversion Principle**.

> \* Trong thực tế NestJS, nhiều team chấp nhận để `@Injectable()` trong domain service cho tiện DI — đó là trade-off có ý thức. Dự án minh họa giữ domain layer **hoàn toàn sạch** (không một import framework nào) để bạn thấy rõ ranh giới.

Lợi ích lớn nhất: có thể test toàn bộ business logic **không cần database, không cần HTTP** — chỉ cần `Order.create(...)` và gọi method. Xem [order.entity.spec.ts](src/modules/order/domain/entities/order.entity.spec.ts).

### Ranh giới của DTO

- **Request DTO** (presentation): validate hình thức (đúng kiểu, không thiếu field), chặn input rác tại biên HTTP.
- **Value Object** (domain): validate nghiệp vụ (tên 2-100 ký tự, tiền không âm...). Hai lớp bảo vệ này **không thay thế nhau**.
- **Response DTO** (application): map từ domain ra dữ liệu phẳng. Không bao giờ trả domain entity trực tiếp ra HTTP — đổi cấu trúc domain là vỡ API contract.

---

## 5. Các nguyên tắc vàng

1. **Domain layer không import framework** — không NestJS, không ORM, không HTTP. Chỉ TypeScript thuần.
2. **Business rule nằm trong Aggregate**, không nằm trong Service/Controller. Hỏi: *"nếu bỏ NestJS đi, business logic còn chạy được không?"* — câu trả lời phải là **có**.
3. **Không bao giờ để aggregate ở trạng thái không hợp lệ.** Constructor private + factory method `create()` + validate trong mọi method thay đổi state.
4. **Value Object cho mọi khái niệm có quy tắc** — đừng truyền `string`, `number` thô.
5. **Repository theo Aggregate, không theo bảng.** Một aggregate = một repository, dù nó map ra 5 bảng DB.
6. **DTO ở biên, domain object ở trong.** Không bao giờ trả entity domain trực tiếp ra HTTP response; không nhận request DTO vào tận domain.
7. **Use case mỏng, domain dày.** Nếu use case dài quá 15-20 dòng → có thể logic nghiệp vụ đang bị rò rỉ ra ngoài domain.
8. **Đặt tên theo Ubiquitous Language** — `order.place()`, `order.cancel()` thay vì `orderService.updateStatus(order, 3)`.

---

## 6. Những sai lầm thường gặp

| Sai lầm | Hậu quả | Cách sửa |
|---|---|---|
| Anemic Domain Model (entity chỉ có getter/setter) | Logic rải rác, trùng lặp, dễ tạo state sai | Chuyển logic vào entity, setter → method nghiệp vụ |
| Aggregate quá to (Order chứa cả Customer, Product...) | Lock/conflict, load chậm, khó maintain | Tham chiếu aggregate khác qua ID |
| Repository cho entity con (`OrderItemRepository`) | Phá vỡ invariant của aggregate | Chỉ repository cho Aggregate Root |
| Domain import ORM decorator (`@Column()` trong entity domain) | Domain bị khóa chặt vào công nghệ | Tách ORM model riêng + mapper |
| Dùng DDD cho CRUD đơn giản | Over-engineering, chậm tiến độ | CRUD thì cứ viết CRUD (xem mục 7) |
| Use case gọi use case khác chằng chịt | Khó trace, side effect ẩn | Dùng domain event hoặc tách domain service |
| Validate chỉ ở DTO/controller | Domain vẫn tạo được state sai qua đường khác | Validate ở DTO (format) **và** trong domain (business rule) |

---

## 7. Khi nào nên / không nên dùng DDD

**Nên dùng khi:**
- Nghiệp vụ phức tạp, nhiều quy tắc, nhiều trạng thái (e-commerce, banking, logistics, bảo hiểm...).
- Hệ thống sống lâu, nhiều người maintain, nghiệp vụ thay đổi thường xuyên.
- Cần chia microservices → Bounded Context là công cụ chia tốt nhất.

**Không cần khi:**
- App CRUD đơn giản, ít quy tắc nghiệp vụ (admin panel, landing page, prototype).
- Team nhỏ, deadline gấp, nghiệp vụ chưa rõ ràng.

> 💡 Có thể áp dụng **DDD một phần**: chỉ dùng tactical patterns (Value Object, Rich Entity) cho phần nghiệp vụ phức tạp, phần còn lại viết CRUD bình thường.

---

## 8. Đọc thêm

- *Domain-Driven Design* — Eric Evans (cuốn "Blue Book" gốc)
- *Implementing Domain-Driven Design* — Vaughn Vernon (thực hành hơn, "Red Book")
- *Learning Domain-Driven Design* — Vlad Khononov (dễ đọc nhất cho người mới)
- [domain-driven-hexagon](https://github.com/Sairyss/domain-driven-hexagon) — repo tham khảo DDD + NestJS nổi tiếng nhất

---
---

# Phụ lục: Dự án minh họa

> Phần này mô tả dự án NestJS trong repo — một Bounded Context `Order` implement đúng các khái niệm ở trên. Đọc lý thuyết xong, mở code đối chiếu từng khái niệm với file tương ứng.

## Cấu trúc thư mục

```
src/
├── main.ts                          # Bootstrap NestJS + global pipes/filters
├── app.module.ts                    # Root module
│
├── shared/                          # Building blocks dùng chung mọi module
│   ├── domain/
│   │   ├── entity.base.ts           # Base Entity (identity, equals)
│   │   ├── aggregate-root.base.ts   # Base AggregateRoot (chứa domain events)
│   │   ├── value-object.base.ts     # Base ValueObject (structural equality)
│   │   ├── domain-event.base.ts     # Interface DomainEvent + IEventHandler
│   │   └── domain.exception.ts      # Base exception cho lỗi nghiệp vụ
│   ├── application/
│   │   └── domain-event.dispatcher.ts  # Phát domain events tới handlers
│   └── presentation/
│       └── domain-exception.filter.ts  # Map DomainException → HTTP status
│
└── modules/
    └── order/                       # ⬅ MỘT Bounded Context
        ├── order.module.ts          # Wiring DI: bind port ↔ adapter
        │
        ├── domain/                  # ⭐ Tầng DOMAIN — TypeScript thuần 100%
        │   ├── entities/
        │   │   ├── order.entity.ts        # Aggregate Root
        │   │   ├── order.entity.spec.ts   # Unit test domain — không cần Nest/DB
        │   │   └── order-item.entity.ts   # Entity con trong aggregate
        │   ├── value-objects/
        │   │   ├── money.vo.ts
        │   │   ├── customer-name.vo.ts
        │   │   └── order-status.vo.ts
        │   ├── events/
        │   │   ├── order-created.event.ts
        │   │   └── order-placed.event.ts
        │   ├── repositories/
        │   │   └── order.repository.port.ts   # CHỈ là interface (port)
        │   └── exceptions/
        │       └── order.exceptions.ts
        │
        ├── application/             # Tầng APPLICATION
        │   ├── use-cases/
        │   │   ├── create-order.use-case.ts
        │   │   ├── add-order-item.use-case.ts
        │   │   ├── place-order.use-case.ts
        │   │   └── get-order.use-case.ts
        │   ├── dtos/
        │   │   └── order.response.dto.ts      # DTO trả ra + mapper từ domain
        │   └── event-handlers/
        │       └── order-placed.handler.ts    # Lắng nghe domain event
        │
        ├── infrastructure/          # Tầng INFRASTRUCTURE
        │   └── repositories/
        │       └── order.in-memory.repository.ts  # Adapter implement port
        │
        └── presentation/            # Tầng PRESENTATION
            ├── order.controller.ts
            └── dtos/
                └── order.request.dtos.ts      # class-validator DTOs
```

Muốn thêm Bounded Context mới (ví dụ `inventory`) → tạo `src/modules/inventory/` với đúng 4 tầng như trên.

> 📝 Dự án dùng **in-memory repository** để bạn tập trung vào DDD mà không cần setup DB. Khi cần DB thật, chỉ việc viết `OrderTypeOrmRepository implements OrderRepositoryPort` và đổi 1 dòng binding trong `order.module.ts` — toàn bộ domain + application **không đổi dòng nào**. Đó chính là sức mạnh của Dependency Inversion.

## Luồng xử lý một request

Ví dụ: `POST /orders/:id/place` (chốt đơn hàng)

```
 HTTP Request
    │
    ▼
 ① OrderController.placeOrder()            [presentation]
    │   - validate params bằng ValidationPipe
    │   - DomainExceptionFilter map lỗi domain → HTTP status
    ▼
 ② PlaceOrderUseCase.execute(orderId)      [application]
    │   - điều phối, không chứa business rule
    ▼
 ③ orderRepository.findById(id)            [port ở domain, adapter ở infrastructure]
    │   - trả về Order aggregate
    ▼
 ④ order.place()                           [domain] ⭐
    │   - kiểm tra invariant: có item chưa? đang DRAFT không?
    │   - đổi status → PLACED
    │   - addDomainEvent(OrderPlacedEvent)
    ▼
 ⑤ orderRepository.save(order)             [infrastructure]
    ▼
 ⑥ eventDispatcher.dispatchEventsOf(order) [application]
    │   - OrderPlacedHandler chạy (giả lập gửi email/ghi log)
    ▼
 ⑦ Controller map aggregate → OrderResponseDto trả về client
```

## Chạy dự án

```bash
yarn install --ignore-engines
cp .env.example .env   # config môi trường (PORT...) — .env không được commit
yarn start:dev
# API chạy tại http://localhost:3000
# Swagger UI:  http://localhost:3000/docs  ← thử API trực tiếp trên trình duyệt

yarn test   # unit test domain — chạy không cần DB, không cần HTTP
```

Thử nhanh luồng nghiệp vụ:

```bash
# 1. Tạo đơn hàng (DRAFT)
curl -X POST http://localhost:3000/orders -H 'Content-Type: application/json' \
  -d '{"customerName": "Nguyen Van A"}'

# 2. Thêm sản phẩm vào đơn (thay :id bằng id trả về ở bước 1)
curl -X POST http://localhost:3000/orders/:id/items -H 'Content-Type: application/json' \
  -d '{"productName": "Ban phim co", "unitPrice": 1500000, "quantity": 2}'

# 3. Chốt đơn (DRAFT → PLACED, phát domain event OrderPlaced)
curl -X POST http://localhost:3000/orders/:id/place

# 4. Xem đơn
curl http://localhost:3000/orders/:id

# Thử vi phạm quy tắc nghiệp vụ: place đơn rỗng, hoặc thêm item vào đơn đã PLACED
# → nhận lỗi 422 với message nghiệp vụ rõ ràng
```

## Gợi ý bài tập tự luyện

1. Thêm endpoint `POST /orders/:id/cancel` — method `order.cancel()` đã có sẵn trong domain, bạn chỉ cần viết use case + route (sẽ thấy rõ "use case mỏng" nghĩa là gì).
2. Thêm quy tắc mới vào domain: *"đơn hàng tối đa 10 items"* — viết test trước, rồi sửa `order.addItem()`.
3. Tạo Bounded Context `inventory` lắng nghe event `order.placed` để trừ kho — trải nghiệm giao tiếp giữa 2 context qua domain event.
4. Viết `OrderTypeOrmRepository` với SQLite và swap binding trong `order.module.ts` — chứng kiến domain không đổi một dòng nào.
