import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateOrderUseCase } from '../application/use-cases/create-order.use-case';
import { AddOrderItemUseCase } from '../application/use-cases/add-order-item.use-case';
import { PlaceOrderUseCase } from '../application/use-cases/place-order.use-case';
import { GetOrderUseCase } from '../application/use-cases/get-order.use-case';
import { OrderResponseDto } from '../application/dtos/order.response.dto';
import {
  AddOrderItemRequestDto,
  CreateOrderRequestDto,
} from './dtos/order.request.dtos';

/**
 * CONTROLLER — tầng presentation, mỏng nhất có thể:
 *  1. Nhận request, validate hình thức (ValidationPipe + DTO)
 *  2. Gọi đúng MỘT use case
 *  3. Trả DTO về client
 *
 * Không if/else nghiệp vụ, không truy cập repository trực tiếp.
 * Lỗi nghiệp vụ (DomainException) được DomainExceptionFilter
 * (đăng ký global ở main.ts) tự map sang 404/422.
 *
 * Các decorator @Api* của Swagger cũng nằm đúng chỗ của chúng:
 * tầng presentation — nơi duy nhất biết về HTTP.
 */
@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(
    private readonly createOrder: CreateOrderUseCase,
    private readonly addOrderItem: AddOrderItemUseCase,
    private readonly placeOrder: PlaceOrderUseCase,
    private readonly getOrder: GetOrderUseCase,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Tạo đơn hàng mới',
    description:
      'Đơn hàng luôn bắt đầu ở trạng thái DRAFT. Phát domain event `order.created`.',
  })
  @ApiResponse({ status: 201, type: OrderResponseDto })
  @ApiResponse({
    status: 422,
    description: 'Vi phạm quy tắc nghiệp vụ (ví dụ: tên khách hàng < 2 ký tự)',
  })
  create(@Body() body: CreateOrderRequestDto): Promise<OrderResponseDto> {
    return this.createOrder.execute({ customerName: body.customerName });
  }

  @Post(':id/items')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Thêm sản phẩm vào đơn hàng',
    description:
      'Chỉ đơn DRAFT mới thêm được (invariant của aggregate). ' +
      'Sản phẩm trùng tên sẽ được gộp số lượng.',
  })
  @ApiParam({ name: 'id', description: 'Id đơn hàng (UUID)' })
  @ApiResponse({ status: 200, type: OrderResponseDto })
  @ApiResponse({ status: 404, description: 'Không tìm thấy đơn hàng' })
  @ApiResponse({
    status: 422,
    description: 'Đơn đã PLACED/CANCELLED, không sửa được',
  })
  addItem(
    @Param('id') id: string,
    @Body() body: AddOrderItemRequestDto,
  ): Promise<OrderResponseDto> {
    return this.addOrderItem.execute({ orderId: id, ...body });
  }

  @Post(':id/place')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Chốt đơn hàng (DRAFT → PLACED)',
    description:
      'Invariant: đơn phải có ít nhất 1 sản phẩm. ' +
      'Phát domain event `order.placed` → handler giả lập gửi email xác nhận.',
  })
  @ApiParam({ name: 'id', description: 'Id đơn hàng (UUID)' })
  @ApiResponse({ status: 200, type: OrderResponseDto })
  @ApiResponse({ status: 404, description: 'Không tìm thấy đơn hàng' })
  @ApiResponse({
    status: 422,
    description: 'Đơn rỗng, hoặc đã PLACED/CANCELLED',
  })
  place(@Param('id') id: string): Promise<OrderResponseDto> {
    return this.placeOrder.execute(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Xem chi tiết một đơn hàng' })
  @ApiParam({ name: 'id', description: 'Id đơn hàng (UUID)' })
  @ApiResponse({ status: 200, type: OrderResponseDto })
  @ApiResponse({ status: 404, description: 'Không tìm thấy đơn hàng' })
  findOne(@Param('id') id: string): Promise<OrderResponseDto> {
    return this.getOrder.execute(id);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách tất cả đơn hàng' })
  @ApiResponse({ status: 200, type: [OrderResponseDto] })
  findAll(): Promise<OrderResponseDto[]> {
    return this.getOrder.executeAll();
  }
}
