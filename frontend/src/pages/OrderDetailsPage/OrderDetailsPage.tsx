import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrder, updateOrderStatus } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { Loading } from '../../components/Loading/Loading';
import { OrderStatusBadge } from '../../components/OrderStatusBadge/OrderStatusBadge';
import type { Order, OrderStatus } from '../../types/order';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatDate } from '../../utils/formatDate';
import { getAllowedNextStatuses, orderStatusLabels } from '../../utils/orderStatus';

export function OrderDetailsPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(null);

  const loadOrder = useCallback(async () => {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      setError('Pedido invalido.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      setOrder(await getOrder(orderId));
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, 'Pedido nao encontrado.'));
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  async function handleStatusChange(status: OrderStatus) {
    if (!order) {
      return;
    }

    if (status === 'CANCELADO' && !window.confirm('Deseja cancelar este pedido?')) {
      return;
    }

    setUpdatingStatus(status);
    setError('');
    try {
      setOrder(await updateOrderStatus(order.id, status));
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, 'Nao foi possivel atualizar o status.'));
    } finally {
      setUpdatingStatus(null);
    }
  }

  if (isLoading) {
    return <Loading label="Carregando detalhes..." />;
  }

  if (error && !order) {
    return (
      <section className="empty-state">
        <h1>{error}</h1>
        <Link className="button button-secondary" to="/orders">
          Voltar para pedidos
        </Link>
      </section>
    );
  }

  if (!order) {
    return null;
  }

  const nextStatuses = getAllowedNextStatuses(order.status);

  return (
    <section aria-labelledby="order-details-title">
      <div className="page-header">
        <div>
          <span className="muted">Pedido #{order.id}</span>
          <h1 id="order-details-title">{order.customer}</h1>
        </div>
        <Link className="button button-secondary" to="/orders">
          Voltar
        </Link>
      </div>
      {error ? <div className="alert error">{error}</div> : null}
      <div className="details-panel">
        <div className="details-header">
          <OrderStatusBadge status={order.status} />
          <div className="actions">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                type="button"
                variant={status === 'CANCELADO' ? 'danger' : 'primary'}
                isLoading={updatingStatus === status}
                onClick={() => void handleStatusChange(status)}
              >
                {orderStatusLabels[status]}
              </Button>
            ))}
          </div>
        </div>
        <dl className="details-grid">
          <div>
            <dt>Endereco</dt>
            <dd>{order.deliveryAddress}</dd>
          </div>
          <div>
            <dt>Criado em</dt>
            <dd>{formatDate(order.createdAt)}</dd>
          </div>
          <div>
            <dt>Atualizado em</dt>
            <dd>{formatDate(order.updatedAt)}</dd>
          </div>
        </dl>
        <h2>Itens</h2>
        <ul className="items-list">
          {order.items.map((item, index) => (
            <li key={item.id ?? `${item.name}-${index}`}>
              <span>{item.name}</span>
              <strong>{item.quantity}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
