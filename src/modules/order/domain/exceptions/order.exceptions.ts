import {
  DomainException,
  NotFoundDomainException,
} from '../../../../shared/domain/domain.exception';

/**
 * Các lỗi nghiệp vụ của Bounded Context Order.
 * Mỗi lỗi là một QUY TẮC NGHIỆP VỤ bị vi phạm, có mã ổn định để client xử lý.
 */

export class OrderNotFoundException extends NotFoundDomainException {
  readonly code = 'ORDER_NOT_FOUND';
  constructor(orderId: string) {
    super(`Không tìm thấy đơn hàng: ${orderId}`);
  }
}

export class EmptyOrderCannotBePlacedException extends DomainException {
  readonly code = 'EMPTY_ORDER_CANNOT_BE_PLACED';
  constructor() {
    super('Không thể chốt đơn hàng rỗng — cần ít nhất 1 sản phẩm');
  }
}

export class OrderAlreadyPlacedException extends DomainException {
  readonly code = 'ORDER_ALREADY_PLACED';
  constructor() {
    super('Đơn hàng đã được chốt, không thể thay đổi');
  }
}

export class OrderCancelledException extends DomainException {
  readonly code = 'ORDER_CANCELLED';
  constructor() {
    super('Đơn hàng đã bị hủy, không thể thao tác');
  }
}

export class InvalidMoneyException extends DomainException {
  readonly code = 'INVALID_MONEY';
}

export class InvalidCustomerNameException extends DomainException {
  readonly code = 'INVALID_CUSTOMER_NAME';
}

export class InvalidOrderItemException extends DomainException {
  readonly code = 'INVALID_ORDER_ITEM';
}
