import { Entity } from '../../../../shared/domain/entity.base';
import { Money } from '../value-objects/money.vo';
import { InvalidOrderItemException } from '../exceptions/order.exceptions';

interface OrderItemProps {
  productName: string;
  unitPrice: Money;
  quantity: number;
}

/**
 * ENTITY CON bên trong Order aggregate — KHÔNG phải Aggregate Root.
 *
 * Điều đó nghĩa là:
 *  - Không có OrderItemRepository — item luôn được lưu/lấy cùng Order.
 *  - Code bên ngoài aggregate không được tạo/sửa item trực tiếp,
 *    phải đi qua order.addItem(...) — vì chỉ Order mới biết toàn cảnh
 *    (ví dụ: đơn đã PLACED thì cấm thêm item).
 */
export class OrderItem extends Entity {
  private props: OrderItemProps;

  private constructor(props: OrderItemProps, id?: string) {
    super(id);
    this.props = props;
  }

  /** Chỉ Order aggregate gọi factory này (qua order.addItem) */
  static create(
    productName: string,
    unitPrice: Money,
    quantity: number,
    id?: string,
  ): OrderItem {
    const name = productName?.trim();
    if (!name) {
      throw new InvalidOrderItemException('Tên sản phẩm không được rỗng');
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new InvalidOrderItemException(
        `Số lượng phải là số nguyên dương, nhận được: ${quantity}`,
      );
    }
    return new OrderItem({ productName: name, unitPrice, quantity }, id);
  }

  get productName(): string {
    return this.props.productName;
  }

  get unitPrice(): Money {
    return this.props.unitPrice;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  /** Thành tiền của dòng này = đơn giá × số lượng */
  get subTotal(): Money {
    return this.props.unitPrice.multiply(this.props.quantity);
  }

  /** internal — chỉ Order gọi khi gộp item trùng tên sản phẩm */
  increaseQuantity(by: number): void {
    if (!Number.isInteger(by) || by < 1) {
      throw new InvalidOrderItemException(
        'Số lượng tăng phải là số nguyên dương',
      );
    }
    this.props = { ...this.props, quantity: this.props.quantity + by };
  }
}
