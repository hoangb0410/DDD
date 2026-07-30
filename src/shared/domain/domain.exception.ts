/**
 * Base exception cho mọi lỗi NGHIỆP VỤ (vi phạm business rule).
 * Không phải lỗi kỹ thuật (DB down, timeout...) — những lỗi đó dùng Error thường.
 *
 * Domain layer ném DomainException, tầng presentation sẽ map nó sang HTTP status
 * (xem shared/presentation/domain-exception.filter.ts) — nhờ vậy domain
 * không cần biết gì về HTTP.
 */
export abstract class DomainException extends Error {
  /** Mã lỗi ổn định để client phân biệt loại lỗi, ví dụ 'ORDER_ALREADY_PLACED' */
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

/** Lỗi "không tìm thấy aggregate" — filter sẽ map sang HTTP 404 */
export abstract class NotFoundDomainException extends DomainException {}
