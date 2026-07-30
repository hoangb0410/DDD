import { ValueObject } from '../../../../shared/domain/value-object.base';
import { InvalidMoneyException } from '../exceptions/order.exceptions';

interface MoneyProps extends Record<string, unknown> {
  amount: number;
  currency: string;
}

/**
 * VALUE OBJECT kinh điển nhất: Money.
 *
 * Tại sao không dùng `number` thô?
 *  - number không mang đơn vị tiền tệ → dễ cộng nhầm VND với USD
 *  - number cho phép giá trị âm → phải validate rải rác khắp nơi
 *  - Money gom validate + phép toán tiền tệ về MỘT chỗ
 */
export class Money extends ValueObject<MoneyProps> {
  private constructor(props: MoneyProps) {
    super(props);
  }

  /** Factory method — cửa duy nhất để tạo Money, validate ngay tại đây */
  static create(amount: number, currency = 'VND'): Money {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new InvalidMoneyException(`Số tiền không hợp lệ: ${amount}`);
    }
    if (!currency || currency.trim().length !== 3) {
      throw new InvalidMoneyException(`Mã tiền tệ không hợp lệ: ${currency}`);
    }
    return new Money({ amount, currency: currency.toUpperCase() });
  }

  static zero(currency = 'VND'): Money {
    return Money.create(0, currency);
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  /** Immutable: các phép toán luôn trả về Money MỚI */
  add(other: Money): Money {
    if (other.currency !== this.currency) {
      throw new InvalidMoneyException(
        `Không thể cộng ${this.currency} với ${other.currency}`,
      );
    }
    return Money.create(this.amount + other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return Money.create(this.amount * factor, this.currency);
  }
}
