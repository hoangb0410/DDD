import { Module, OnModuleInit } from '@nestjs/common';
import { OrderController } from './presentation/order.controller';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { AddOrderItemUseCase } from './application/use-cases/add-order-item.use-case';
import { PlaceOrderUseCase } from './application/use-cases/place-order.use-case';
import { GetOrderUseCase } from './application/use-cases/get-order.use-case';
import { OrderPlacedHandler } from './application/event-handlers/order-placed.handler';
import { ORDER_REPOSITORY } from './domain/repositories/order.repository.port';
import { OrderInMemoryRepository } from './infrastructure/repositories/order.in-memory.repository';
import { DomainEventDispatcher } from '../../shared/application/domain-event.dispatcher';

/**
 * MODULE = nơi DUY NHẤT biết cả 4 tầng — làm nhiệm vụ "dán" chúng lại (composition root).
 *
 * Điểm quan trọng nhất là dòng binding port ↔ adapter bên dưới:
 * muốn chuyển từ in-memory sang Postgres, CHỈ đổi useClass —
 * domain, application, presentation không đổi một dòng nào.
 */
@Module({
  controllers: [OrderController],
  providers: [
    // Binding Dependency Inversion: ai xin ORDER_REPOSITORY (port)
    // thì Nest đưa cho OrderInMemoryRepository (adapter)
    {
      provide: ORDER_REPOSITORY,
      useClass: OrderInMemoryRepository,
    },
    // Use cases
    CreateOrderUseCase,
    AddOrderItemUseCase,
    PlaceOrderUseCase,
    GetOrderUseCase,
    // Event handlers
    OrderPlacedHandler,
  ],
})
export class OrderModule implements OnModuleInit {
  constructor(
    private readonly dispatcher: DomainEventDispatcher,
    private readonly orderPlacedHandler: OrderPlacedHandler,
  ) {}

  /** Đăng ký các event handler của context này khi app khởi động */
  onModuleInit(): void {
    this.dispatcher.register(this.orderPlacedHandler);
  }
}
