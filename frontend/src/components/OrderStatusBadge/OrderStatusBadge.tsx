import type { OrderStatus } from '../../types/order';
import { orderStatusLabels } from '../../utils/orderStatus';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{orderStatusLabels[status]}</span>;
}
