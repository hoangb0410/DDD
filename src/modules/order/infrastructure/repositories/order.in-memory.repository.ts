import { Injectable } from '@nestjs/common';
import { Order } from '../../domain/entities/order.entity';
import { OrderItem } from '../../domain/entities/order-item.entity';
import { Money } from '../../domain/value-objects/money.vo';
import { CustomerName } from '../../domain/value-objects/customer-name.vo';
import { OrderStatus } from '../../domain/value-objects/order-status.vo';
import { OrderRepositoryPort } from '../../domain/repositories/order.repository.port';

/**
 * PERSISTENCE MODEL — hình dạng dữ liệu khi lưu trữ (tương đương row trong DB).
 * Tách riêng khỏi domain model: domain có Value Object + method,
 * persistence chỉ là dữ liệu phẳng.
 */
interface OrderRecord {
  id: string;
  customerName: string;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    unitPriceAmount: number;
    unitPriceCurrency: string;
    quantity: number;
  }>;
}

/**
 * ADAPTER — implementation cụ thể của OrderRepositoryPort, dùng Map trong RAM.
 *
 * Đây là minh họa Dependency Inversion: class này phụ thuộc vào domain
 * (implements port của domain), domain KHÔNG biết class này tồn tại.
 * Muốn chuyển sang Postgres → viết OrderTypeOrmRepository implements
 * OrderRepositoryPort, đổi 1 dòng binding trong order.module.ts. Hết.
 *
 * Repository lưu dạng RECORD phẳng và hydrate lại aggregate khi đọc —
 * đúng như cách làm với DB thật (mapper 2 chiều domain ↔ persistence).
 */
@Injectable()
export class OrderInMemoryRepository implements OrderRepositoryPort {
  private readonly store = new Map<string, OrderRecord>();

  async save(order: Order): Promise<void> {
    await Promise.resolve(this.store.set(order.id, this.toRecord(order)));
  }

  async findById(id: string): Promise<Order | null> {
    const record = this.store.get(id);
    return Promise.resolve(record ? this.toDomain(record) : null);
  }

  findAll(): Promise<Order[]> {
    return Promise.resolve(
      [...this.store.values()].map((r) => this.toDomain(r)),
    );
  }

  // ---------- MAPPERS: domain ↔ persistence ----------

  private toRecord(order: Order): OrderRecord {
    return {
      id: order.id,
      customerName: order.customerName.value,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        unitPriceAmount: item.unitPrice.amount,
        unitPriceCurrency: item.unitPrice.currency,
        quantity: item.quantity,
      })),
    };
  }

  private toDomain(record: OrderRecord): Order {
    const items = record.items.map((i) =>
      OrderItem.create(
        i.productName,
        Money.create(i.unitPriceAmount, i.unitPriceCurrency),
        i.quantity,
        i.id,
      ),
    );
    return Order.hydrate(
      record.id,
      CustomerName.create(record.customerName),
      record.status as OrderStatus,
      items,
      new Date(record.createdAt),
    );
  }
}
