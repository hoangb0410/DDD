import { DomainEvent } from '../../../../shared/domain/domain-event.base';

/** Phát ra khi một đơn hàng mới được tạo (trong factory Order.create) */
export class OrderCreatedEvent extends DomainEvent {
  readonly eventName = 'order.created';

  constructor(
    aggregateId: string,
    public readonly customerName: string,
  ) {
    super(aggregateId);
  }
}
