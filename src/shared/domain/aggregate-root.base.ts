import { Entity } from './entity.base';
import { DomainEvent } from './domain-event.base';

/**
 * AGGREGATE ROOT — entity "đầu não" của một cụm nhất quán (aggregate).
 *
 * Trách nhiệm thêm so với Entity thường:
 *  1. Là cổng vào DUY NHẤT của aggregate — mọi thay đổi tới entity con
 *     phải đi qua các method của root.
 *  2. Bảo vệ invariant (quy tắc bất biến) của TOÀN BỘ cụm.
 *  3. Thu thập domain events phát sinh khi state thay đổi; các event này
 *     được dispatch SAU KHI aggregate đã lưu thành công.
 *
 * Repository chỉ tồn tại cho Aggregate Root, không cho entity con.
 */
export abstract class AggregateRoot extends Entity {
  private _domainEvents: DomainEvent[] = [];

  get domainEvents(): ReadonlyArray<DomainEvent> {
    return this._domainEvents;
  }

  /** Gọi bên trong các method nghiệp vụ khi có sự kiện đáng chú ý xảy ra */
  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  /** Dispatcher gọi sau khi đã phát hết events, tránh phát trùng */
  public clearDomainEvents(): void {
    this._domainEvents = [];
  }
}
