/**
 * VALUE OBJECT — building block của DDD.
 *
 * Đặc điểm:
 *  1. Không có identity: hai VO bằng nhau khi MỌI thuộc tính bằng nhau.
 *  2. Bất biến (immutable): props được freeze, muốn "đổi" thì tạo VO mới.
 *  3. Tự validate khi khởi tạo (làm trong factory method của class con)
 *     → không bao giờ tồn tại một VO không hợp lệ trong hệ thống.
 */
export abstract class ValueObject<TProps extends Record<string, unknown>> {
  protected readonly props: Readonly<TProps>;

  protected constructor(props: TProps) {
    this.props = Object.freeze({ ...props });
  }

  /** So sánh theo GIÁ TRỊ (structural equality), không phải theo reference */
  public equals(other?: ValueObject<TProps>): boolean {
    if (other === null || other === undefined) return false;
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}
