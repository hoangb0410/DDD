import { ValueObject } from '../../../../shared/domain/value-object.base';
import { InvalidCustomerNameException } from '../exceptions/order.exceptions';

interface CustomerNameProps extends Record<string, unknown> {
  value: string;
}

/**
 * Ví dụ VO "bọc" một string đơn giản.
 *
 * Lợi ích so với string thô:
 *  - Quy tắc "tên 2-100 ký tự, không rỗng" được ép ở MỘT chỗ duy nhất
 *  - Chữ ký hàm rõ nghĩa: place(customer: CustomerName) thay vì place(s: string)
 *  - Không thể truyền nhầm email vào chỗ cần tên (type-safety theo nghiệp vụ)
 */
export class CustomerName extends ValueObject<CustomerNameProps> {
  private constructor(props: CustomerNameProps) {
    super(props);
  }

  static create(raw: string): CustomerName {
    const value = raw?.trim();
    if (!value || value.length < 2 || value.length > 100) {
      throw new InvalidCustomerNameException(
        'Tên khách hàng phải từ 2 đến 100 ký tự',
      );
    }
    return new CustomerName({ value });
  }

  get value(): string {
    return this.props.value;
  }
}
