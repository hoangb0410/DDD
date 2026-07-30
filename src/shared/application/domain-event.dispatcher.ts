import { Injectable, Logger } from '@nestjs/common';
import { AggregateRoot } from '../domain/aggregate-root.base';
import {
  DomainEvent,
  IDomainEventHandler,
} from '../domain/domain-event.base';

/**
 * Dispatcher đơn giản chạy in-process: phát domain events của một aggregate
 * tới các handler đã đăng ký.
 *
 * Nằm ở tầng application (không phải domain) vì nó là cơ chế ĐIỀU PHỐI,
 * không phải business rule. Trong hệ thống thật có thể thay bằng
 * @nestjs/cqrs EventBus, RabbitMQ, Kafka... — domain không cần biết.
 */
@Injectable()
export class DomainEventDispatcher {
  private readonly logger = new Logger(DomainEventDispatcher.name);
  private readonly handlers = new Map<string, IDomainEventHandler[]>();

  /** Các module gọi hàm này lúc khởi động để đăng ký handler */
  register(handler: IDomainEventHandler): void {
    const existing = this.handlers.get(handler.subscribedTo) ?? [];
    this.handlers.set(handler.subscribedTo, [...existing, handler]);
  }

  /**
   * Phát toàn bộ events mà aggregate đã tích lũy, rồi xóa chúng đi.
   * Use case gọi hàm này SAU KHI repository.save() thành công —
   * không phát event cho thay đổi chưa được lưu.
   */
  async dispatchEventsOf(aggregate: AggregateRoot): Promise<void> {
    const events = [...aggregate.domainEvents];
    aggregate.clearDomainEvents();

    for (const event of events) {
      await this.dispatch(event);
    }
  }

  private async dispatch(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventName) ?? [];
    this.logger.log(
      `Event "${event.eventName}" (aggregate ${event.aggregateId}) → ${handlers.length} handler(s)`,
    );
    for (const handler of handlers) {
      await handler.handle(event);
    }
  }
}
