import { randomUUID } from 'crypto';

/**
 * ENTITY — building block của DDD.
 *
 * Đặc điểm (ngược với Value Object):
 *  1. Có identity (id) — id không đổi trong suốt vòng đời.
 *  2. Hai entity bằng nhau khi CÙNG ID, kể cả khi thuộc tính khác nhau.
 *  3. Có thể thay đổi state, nhưng CHỈ qua các method nghiệp vụ
 *     (không expose setter thô) — entity tự bảo vệ invariant của nó.
 */
export abstract class Entity {
  private readonly _id: string;

  protected constructor(id?: string) {
    // id truyền vào khi hydrate từ DB; tự sinh khi tạo mới
    this._id = id ?? randomUUID();
  }

  get id(): string {
    return this._id;
  }

  /** So sánh theo IDENTITY, không phải theo giá trị thuộc tính */
  public equals(other?: Entity): boolean {
    if (other === null || other === undefined) return false;
    if (this === other) return true;
    return this._id === other._id;
  }
}
