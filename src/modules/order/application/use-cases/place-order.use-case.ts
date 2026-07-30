import { Inject, Injectable } from '@nestjs/common';
import { OrderNotFoundException } from '../../domain/exceptions/order.exceptions';
import { ORDER_REPOSITORY } from '../../domain/repositories/order.repository.port';
import type { OrderRepositoryPort } from '../../domain/repositories/order.repository.port';
import { DomainEventDispatcher } from '../../../../shared/application/domain-event.dispatcher';
import { OrderResponseDto } from '../dtos/order.response.dto';

/**
 * Use case "chốt đơn" — ví dụ điển hình của nguyên tắc "use case mỏng, domain dày":
 * toàn bộ quy tắc (đơn rỗng? đã chốt rồi? đã hủy?) nằm trong order.place(),
 * use case chỉ có 4 bước: lấy → gọi → lưu → phát event.
 */
@Injectable()
export class PlaceOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepositoryPort,
    private readonly eventDispatcher: DomainEventDispatcher,
  ) {}

  async execute(orderId: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new OrderNotFoundException(orderId);

    order.place(); // ⭐ business rule ở đây, bên trong aggregate

    await this.orderRepository.save(order);
    await this.eventDispatcher.dispatchEventsOf(order); // → OrderPlacedHandler

    return OrderResponseDto.fromDomain(order);
  }
}
