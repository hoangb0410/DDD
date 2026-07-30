import { DomainEvent } from '../../../../shared/domain/domain-event.base';

/**
 * Phát ra khi đơn hàng được chốt (trong Order.place()).
 *
 * Event mang đủ dữ liệu để handler xử lý mà KHÔNG cần query lại aggregate —
 * ví dụ context Inventory trừ kho, context Notification gửi email.
 */
export class OrderPlacedEvent extends DomainEvent {
  readonly eventName = 'order.placed';

  constructor(
    aggregateId: string,
    public readonly customerName: string,
    public readonly totalAmount: number,
    public readonly currency: string,
  ) {
    super(aggregateId);
  }
}
