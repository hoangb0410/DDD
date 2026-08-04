import { Order } from './order.entity';
import { Money } from '../value-objects/money.vo';
import { CustomerName } from '../value-objects/customer-name.vo';
import { OrderStatus } from '../value-objects/order-status.vo';
import {
  EmptyOrderCannotBePlacedException,
  OrderAlreadyPlacedException,
  InvalidMoneyException,
} from '../exceptions/order.exceptions';

/**
 * Điểm mạnh nhất của DDD thể hiện ở đây:
 * test TOÀN BỘ business rule mà không cần NestJS, không cần database,
 * không cần mock framework — chỉ là object thuần.
 */
describe('Order Aggregate', () => {
  const makeDraftOrder = () =>
    Order.create(CustomerName.create('Nguyen Van A'));

  it('tạo mới luôn ở trạng thái DRAFT và phát event order.created', () => {
    const order = makeDraftOrder();

    expect(order.status).toBe(OrderStatus.DRAFT);
    expect(order.domainEvents.map((e) => e.eventName)).toEqual([
      'order.created',
    ]);
  });

  it('tính tổng tiền từ các items (derived value)', () => {
    const order = makeDraftOrder();
    order.addItem('Ban phim', Money.create(1_500_000), 2);
    order.addItem('Chuot', Money.create(500_000), 1);

    expect(order.totalAmount.amount).toBe(3_500_000);
  });

  it('gộp số lượng khi thêm sản phẩm trùng tên', () => {
    const order = makeDraftOrder();
    order.addItem('Ban phim', Money.create(1_500_000), 1);
    order.addItem('Ban phim', Money.create(1_500_000), 2);

    expect(order.items).toHaveLength(1);
    expect(order.items[0].quantity).toBe(3);
  });

  it('INVARIANT: không thể chốt đơn rỗng', () => {
    const order = makeDraftOrder();

    expect(() => order.place()).toThrow(EmptyOrderCannotBePlacedException);
    expect(order.status).toBe(OrderStatus.DRAFT); // state không bị đổi dở dang
  });

  it('chốt đơn hợp lệ: DRAFT → PLACED, phát event order.placed', () => {
    const order = makeDraftOrder();
    order.addItem('Ban phim', Money.create(1_500_000), 2);

    order.place();

    expect(order.status).toBe(OrderStatus.PLACED);
    const placed = order.domainEvents.find(
      (e) => e.eventName === 'order.placed',
    );
    expect(placed).toBeDefined();
  });

  it('INVARIANT: đơn đã PLACED thì không thêm item / chốt lại được', () => {
    const order = makeDraftOrder();
    order.addItem('Ban phim', Money.create(1_500_000), 1);
    order.place();

    expect(() => order.addItem('Chuot', Money.create(500_000), 1)).toThrow(
      OrderAlreadyPlacedException,
    );
    expect(() => order.place()).toThrow(OrderAlreadyPlacedException);
  });

  it('Value Object Money tự validate: không cho tiền âm', () => {
    expect(() => Money.create(-1)).toThrow(InvalidMoneyException);
  });

  it('Value Object Money bất biến: phép toán trả về object mới', () => {
    const a = Money.create(100);
    const b = a.multiply(3);

    expect(a.amount).toBe(100); // a không đổi
    expect(b.amount).toBe(300);
    expect(a.equals(Money.create(100))).toBe(true); // structural equality
  });
});
