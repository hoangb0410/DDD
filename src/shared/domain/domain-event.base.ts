/**
 * DOMAIN EVENT — ghi lại một điều ĐÃ XẢY RA trong domain.
 *
 * Quy ước đặt tên: thì quá khứ — OrderPlaced, PaymentReceived...
 * Event là immutable: nó mô tả quá khứ, không ai sửa được quá khứ.
 */
export abstract class DomainEvent {
  /** Tên event dùng để route tới handler, ví dụ 'order.placed' */
  abstract readonly eventName: string;

  public readonly occurredAt: Date;
  /** id của aggregate đã phát ra event */
  public readonly aggregateId: string;

  protected constructor(aggregateId: string) {
    this.aggregateId = aggregateId;
    this.occurredAt = new Date();
  }
}

/**
 * Interface cho handler lắng nghe domain event (đặt ở application layer).
 * Domain chỉ định nghĩa contract — không biết ai lắng nghe và lắng nghe làm gì.
 */
export interface IDomainEventHandler<T extends DomainEvent = DomainEvent> {
  /** Tên event mà handler này quan tâm */
  readonly subscribedTo: string;
  handle(event: T): Promise<void> | void;
}
