import { Injectable, Logger } from '@nestjs/common';
import { IDomainEventHandler } from '../../../../shared/domain/domain-event.base';
import { OrderPlacedEvent } from '../../domain/events/order-placed.event';

/**
 * EVENT HANDLER — phản ứng với domain event, tách side effect khỏi luồng chính.
 *
 * Order aggregate KHÔNG biết handler này tồn tại. Mai này thêm nghiệp vụ
 * "chốt đơn thì trừ kho" → chỉ cần viết thêm handler mới đăng ký cùng event,
 * không đụng vào Order hay PlaceOrderUseCase (Open/Closed).
 *
 * Ở đây giả lập gửi email xác nhận bằng log.
 */
@Injectable()
export class OrderPlacedHandler implements IDomainEventHandler<OrderPlacedEvent> {
  readonly subscribedTo = 'order.placed';

  private readonly logger = new Logger(OrderPlacedHandler.name);

  handle(event: OrderPlacedEvent): void {
    this.logger.log(
      `📧 [Giả lập] Gửi email xác nhận cho "${event.customerName}": ` +
        `đơn ${event.aggregateId} tổng ${event.totalAmount.toLocaleString('vi-VN')} ${event.currency}`,
    );
  }
}
