import { Order } from '../entities/order.entity';

/**
 * PORT (interface) của repository — nằm ở DOMAIN layer.
 *
 * Đây là điểm mấu chốt của Dependency Inversion trong DDD:
 *  - Domain định nghĩa "tôi cần lưu/lấy Order" (CÁI GÌ)
 *  - Infrastructure quyết định lưu bằng gì: in-memory, Postgres, Mongo... (NHƯ THẾ NÀO)
 *
 * Chỉ Aggregate Root mới có repository — không có OrderItemRepository.
 */
export interface OrderRepositoryPort {
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
  findAll(): Promise<Order[]>;
}

/**
 * DI token: TypeScript interface biến mất khi compile nên NestJS
 * không thể inject theo interface — phải dùng token (Symbol) làm định danh.
 * Binding token → class cụ thể nằm ở order.module.ts.
 */
export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');
