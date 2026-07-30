/**
 * Trạng thái đơn hàng — một phần của Ubiquitous Language.
 *
 * Vòng đời: DRAFT ──place()──► PLACED ──cancel()──► CANCELLED
 *                └──cancel()──► CANCELLED
 *
 * Lưu ý: quy tắc CHUYỂN trạng thái không nằm ở đây mà nằm trong
 * Order aggregate (order.place(), order.cancel()) — enum chỉ liệt kê
 * các trạng thái hợp lệ.
 */
export enum OrderStatus {
  DRAFT = 'DRAFT',
  PLACED = 'PLACED',
  CANCELLED = 'CANCELLED',
}
