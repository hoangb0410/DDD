import { ApiProperty } from '@nestjs/swagger';
import { Order } from '../../domain/entities/order.entity';

/**
 * DTO trả ra ngoài — "DTO ở biên, domain object ở trong".
 *
 * KHÔNG BAO GIỜ trả domain entity trực tiếp ra HTTP response:
 *  - lộ cấu trúc nội bộ của aggregate (đổi domain là vỡ API contract)
 *  - serialize Value Object / private field cho kết quả khó kiểm soát
 *
 * ⚖️ Trade-off có ý thức: @ApiProperty (Swagger) xuất hiện ở application
 * layer — nghiêm ngặt nhất thì phải tách response DTO riêng cho presentation,
 * nhưng sẽ duplicate class chỉ để chép decorator. Đa số dự án thực tế chấp
 * nhận decorator "trơ" (chỉ là metadata, không kéo behavior) ở DTO này.
 * Quan trọng là DOMAIN vẫn sạch 100%.
 */
export class OrderItemResponseDto {
  @ApiProperty({ example: 'b109e127-c822-472b-abf6-0d4aeb07052b' })
  id: string;

  @ApiProperty({ example: 'Ban phim co' })
  productName: string;

  @ApiProperty({ example: 1500000 })
  unitPrice: number;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({
    example: 3000000,
    description: 'Thành tiền = đơn giá * số lượng',
  })
  subTotal: number;
}

export class OrderResponseDto {
  @ApiProperty({ example: '4b9c1043-2c06-4f26-b764-412ddacfe39b' })
  id: string;

  @ApiProperty({ example: 'Nguyen Van A' })
  customerName: string;

  @ApiProperty({
    example: 'DRAFT',
    enum: ['DRAFT', 'PLACED', 'CANCELLED'],
    description: 'Vòng đời: DRAFT → PLACED, hoặc → CANCELLED',
  })
  status: string;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiProperty({ example: 3500000, description: 'Tổng tiền, tính từ items' })
  totalAmount: number;

  @ApiProperty({ example: 'VND' })
  currency: string;

  @ApiProperty({ example: '2026-07-30T17:07:09.058Z' })
  createdAt: string;

  /** Mapper: domain aggregate → DTO phẳng cho client */
  static fromDomain(order: Order): OrderResponseDto {
    const dto = new OrderResponseDto();
    dto.id = order.id;
    dto.customerName = order.customerName.value;
    dto.status = order.status;
    dto.items = order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      unitPrice: item.unitPrice.amount,
      quantity: item.quantity,
      subTotal: item.subTotal.amount,
    }));
    dto.totalAmount = order.totalAmount.amount;
    dto.currency = order.totalAmount.currency;
    dto.createdAt = order.createdAt.toISOString();
    return dto;
  }
}
