import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsString, Min, MinLength } from 'class-validator';

/**
 * REQUEST DTOs — biên giới HTTP của hệ thống.
 *
 * Validation ở đây là validation HÌNH THỨC (đúng kiểu, không thiếu field) —
 * chặn sớm input rác trước khi vào application layer.
 * Validation NGHIỆP VỤ (tên 2-100 ký tự, tiền không âm...) vẫn nằm trong
 * domain (Value Object) — hai lớp bảo vệ, không thay thế nhau.
 *
 * @ApiProperty là decorator của Swagger — nằm ở presentation layer nên
 * hoàn toàn hợp lệ theo Dependency Rule (domain vẫn sạch).
 */
export class CreateOrderRequestDto {
  @ApiProperty({
    description: 'Tên khách hàng (quy tắc nghiệp vụ: 2-100 ký tự)',
    example: 'Nguyen Van A',
  })
  @IsString()
  @MinLength(1)
  customerName: string;
}

export class AddOrderItemRequestDto {
  @ApiProperty({ description: 'Tên sản phẩm', example: 'Ban phim co' })
  @IsString()
  @MinLength(1)
  productName: string;

  @ApiProperty({
    description: 'Đơn giá (VND, không âm)',
    example: 1500000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({
    description: 'Số lượng (số nguyên dương)',
    example: 2,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number;
}
