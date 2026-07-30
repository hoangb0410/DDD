import { Inject, Injectable } from '@nestjs/common';
import { Order } from '../../domain/entities/order.entity';
import { CustomerName } from '../../domain/value-objects/customer-name.vo';
import { ORDER_REPOSITORY } from '../../domain/repositories/order.repository.port';
import type { OrderRepositoryPort } from '../../domain/repositories/order.repository.port';
import { DomainEventDispatcher } from '../../../../shared/application/domain-event.dispatcher';
import { OrderResponseDto } from '../dtos/order.response.dto';

/**
 * USE CASE — tầng application. Nhiệm vụ: ĐIỀU PHỐI, không chứa business rule.
 *
 * Công thức chung của mọi use case:
 *   input thô → Value Object → gọi domain → lưu → phát event → map DTO ra
 *
 * Chú ý: use case inject theo PORT (interface + token), không biết
 * implementation là in-memory hay Postgres.
 */
@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepositoryPort,
    private readonly eventDispatcher: DomainEventDispatcher,
  ) {}

  async execute(input: { customerName: string }): Promise<OrderResponseDto> {
    // 1. Chuyển input thô thành Value Object (validate nghiệp vụ tại đây)
    const customerName = CustomerName.create(input.customerName);

    // 2. Nghiệp vụ: factory đảm bảo Order sinh ra hợp lệ + phát OrderCreated
    const order = Order.create(customerName);

    // 3. Lưu, rồi mới phát event (không phát event cho thay đổi chưa lưu)
    await this.orderRepository.save(order);
    await this.eventDispatcher.dispatchEventsOf(order);

    return OrderResponseDto.fromDomain(order);
  }
}
