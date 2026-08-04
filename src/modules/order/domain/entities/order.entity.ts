import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { OrderItem } from './order-item.entity';
import { Money } from '../value-objects/money.vo';
import { CustomerName } from '../value-objects/customer-name.vo';
import { OrderStatus } from '../value-objects/order-status.vo';
import { OrderCreatedEvent } from '../events/order-created.event';
import { OrderPlacedEvent } from '../events/order-placed.event';
import {
  EmptyOrderCannotBePlacedException,
  OrderAlreadyPlacedException,
  OrderCancelledException,
} from '../exceptions/order.exceptions';

/**
 * ⭐ AGGREGATE ROOT của Order aggregate — trái tim của Bounded Context này.
 *
 * Toàn bộ BUSINESS RULE của đơn hàng nằm ở đây, không nằm ở service:
 *  - Chỉ đơn DRAFT mới được thêm item / chốt đơn
 *  - Không thể chốt đơn rỗng
 *  - Đơn đã hủy thì không thao tác được nữa
 *  - Thêm sản phẩm trùng tên → gộp số lượng thay vì tạo dòng mới
 *
 * Chú ý file này KHÔNG import gì từ NestJS/ORM/HTTP — TypeScript thuần.
 * Nhờ vậy có thể unit test không cần framework (xem order.entity.spec.ts).
 */
export class Order extends AggregateRoot {
  private _customerName: CustomerName;
  private _status: OrderStatus;
  private _items: OrderItem[];
  private readonly _createdAt: Date;

  /** private để ép mọi nơi phải đi qua factory create() / hydrate() */
  private constructor(
    customerName: CustomerName,
    status: OrderStatus,
    items: OrderItem[],
    createdAt: Date,
    id?: string,
  ) {
    super(id);
    this._customerName = customerName;
    this._status = status;
    this._items = items;
    this._createdAt = createdAt;
  }

  // ---------- FACTORY ----------

  /** Tạo đơn hàng MỚI — luôn bắt đầu ở DRAFT, phát event OrderCreated */
  static create(customerName: CustomerName): Order {
    const order = new Order(customerName, OrderStatus.DRAFT, [], new Date());
    order.addDomainEvent(new OrderCreatedEvent(order.id, customerName.value));
    return order;
  }

  /**
   * Khôi phục aggregate từ nơi lưu trữ (repository gọi) —
   * khác create() ở chỗ: không validate lại quy trình, không phát event.
   */
  static hydrate(
    id: string,
    customerName: CustomerName,
    status: OrderStatus,
    items: OrderItem[],
    createdAt: Date,
  ): Order {
    return new Order(customerName, status, items, createdAt, id);
  }

  // ---------- HÀNH VI NGHIỆP VỤ (Ubiquitous Language) ----------

  /** Thêm sản phẩm vào đơn. Invariant: chỉ đơn DRAFT mới sửa được. */
  addItem(productName: string, unitPrice: Money, quantity: number): void {
    this.ensureIsDraft();

    // Quy tắc: sản phẩm trùng tên thì gộp số lượng
    const existing = this._items.find(
      (i) => i.productName === productName.trim(),
    );
    if (existing) {
      existing.increaseQuantity(quantity);
      return;
    }
    this._items.push(OrderItem.create(productName, unitPrice, quantity));
  }

  /** Chốt đơn: DRAFT → PLACED. Invariant: đơn phải có ít nhất 1 item. */
  place(): void {
    this.ensureIsDraft();
    if (this._items.length === 0) {
      throw new EmptyOrderCannotBePlacedException();
    }

    this._status = OrderStatus.PLACED;

    const total = this.totalAmount;
    this.addDomainEvent(
      new OrderPlacedEvent(
        this.id,
        this._customerName.value,
        total.amount,
        total.currency,
      ),
    );
  }

  /** Hủy đơn — được phép từ DRAFT hoặc PLACED */
  cancel(): void {
    if (this._status === OrderStatus.CANCELLED) {
      throw new OrderCancelledException();
    }
    this._status = OrderStatus.CANCELLED;
  }

  // ---------- INVARIANT GUARDS ----------

  private ensureIsDraft(): void {
    if (this._status === OrderStatus.PLACED) {
      throw new OrderAlreadyPlacedException();
    }
    if (this._status === OrderStatus.CANCELLED) {
      throw new OrderCancelledException();
    }
  }

  // ---------- GETTERS (read-only, không có setter thô) ----------

  get customerName(): CustomerName {
    return this._customerName;
  }

  get status(): OrderStatus {
    return this._status;
  }

  /** Trả bản copy để bên ngoài không thể mutate mảng nội bộ */
  get items(): ReadonlyArray<OrderItem> {
    return [...this._items];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  /** Tổng tiền — derived value, tính từ items, không lưu thừa state */
  get totalAmount(): Money {
    return this._items.reduce(
      (sum, item) => sum.add(item.subTotal),
      Money.zero(this._items[0]?.unitPrice.currency ?? 'VND'),
    );
  }
}
