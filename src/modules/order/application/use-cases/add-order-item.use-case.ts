import { Inject, Injectable } from '@nestjs/common';
import { Money } from '../../domain/value-objects/money.vo';
import { OrderNotFoundException } from '../../domain/exceptions/order.exceptions';
import { ORDER_REPOSITORY } from '../../domain/repositories/order.repository.port';
import type { OrderRepositoryPort } from '../../domain/repositories/order.repository.port';
import { OrderResponseDto } from '../dtos/order.response.dto';

@Injectable()
export class AddOrderItemUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  async execute(input: {
    orderId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
  }): Promise<OrderResponseDto> {
    // 1. Lấy aggregate từ repository
    const order = await this.orderRepository.findById(input.orderId);
    if (!order) throw new OrderNotFoundException(input.orderId);

    // 2. Nghiệp vụ nằm TRONG aggregate: addItem tự kiểm tra
    //    "đơn đã PLACED/CANCELLED thì cấm sửa", tự gộp item trùng tên
    order.addItem(
      input.productName,
      Money.create(input.unitPrice),
      input.quantity,
    );

    // 3. Lưu lại
    await this.orderRepository.save(order);

    return OrderResponseDto.fromDomain(order);
  }
}
