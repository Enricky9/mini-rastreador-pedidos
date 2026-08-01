import { Link } from 'react-router-dom';
import type { Order, OrderStatus } from '../../types/order';
import { formatDate } from '../../utils/formatDate';
import { getAllowedNextStatuses, orderStatusLabels } from '../../utils/orderStatus';
import { Button } from '../Button/Button';
import { OrderStatusBadge } from '../OrderStatusBadge/OrderStatusBadge';

interface OrderCardProps {
  order: Order;
  updatingStatus?: OrderStatus | null;
  onStatusChange: (order: Order, status: OrderStatus) => void;
}

export function OrderCard({ order, updatingStatus, onStatusChange }: OrderCardProps) {
  const totalItems = order.items.reduce((total, item) => total + item.quantity, 0);
  const itemSummary = order.items.map((item) => `${item.quantity}x ${item.name}`).join(', ');
  const nextStatuses = getAllowedNextStatuses(order.status);

  return (
    <article className="order-card">
      <div className="order-card-header">
        <div>
          <span className="muted">Pedido #{order.id}</span>
          <h2>{order.customer}</h2>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <p>{order.deliveryAddress}</p>
      <p className="muted">{itemSummary || 'Sem itens'}.</p>
      <dl className="meta-grid">
        <div>
          <dt>Total de itens</dt>
          <dd>{totalItems}</dd>
        </div>
        <div>
          <dt>Criado em</dt>
          <dd>{formatDate(order.createdAt)}</dd>
        </div>
      </dl>
      <div className="actions">
        <Link className="button button-secondary" to={`/orders/${order.id}`}>
          Ver detalhes
        </Link>
        {nextStatuses.map((status) => (
          <Button
            key={status}
            variant={status === 'CANCELADO' ? 'danger' : 'primary'}
            isLoading={updatingStatus === status}
            onClick={() => onStatusChange(order, status)}
          >
            {orderStatusLabels[status]}
          </Button>
        ))}
      </div>
    </article>
  );
}
