import { Inject, Injectable } from '@nestjs/common';
import { OrderNotFoundException } from '../../domain/exceptions/order.exceptions';
import { ORDER_REPOSITORY } from '../../domain/repositories/order.repository.port';
import type { OrderRepositoryPort } from '../../domain/repositories/order.repository.port';
import { OrderResponseDto } from '../dtos/order.response.dto';

/**
 * Use case truy vấn (query) — chỉ đọc, không đổi state, không phát event.
 *
 * Ghi chú: hệ thống lớn thường tách hẳn query khỏi domain model (CQRS) —
 * query đọc thẳng DB ra DTO cho nhanh, khỏi dựng aggregate.
 * Ở mức cơ bản, đi qua repository như thế này là đủ.
 */
@Injectable()
export class GetOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  async execute(orderId: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new OrderNotFoundException(orderId);
    return OrderResponseDto.fromDomain(order);
  }

  async executeAll(): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.findAll();
    return orders.map((o) => OrderResponseDto.fromDomain(o));
  }
}
