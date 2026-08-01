import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listOrders, updateOrderStatus } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { Loading } from '../../components/Loading/Loading';
import { OrderCard } from '../../components/OrderCard/OrderCard';
import type { Order, OrderStatus } from '../../types/order';
import { getApiErrorMessage } from '../../utils/apiError';

interface UpdatingState {
  orderId: number;
  status: OrderStatus;
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<UpdatingState | null>(null);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders],
  );

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setOrders(await listOrders());
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, 'Nao foi possivel carregar os pedidos.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(order: Order, status: OrderStatus) {
    if (status === 'CANCELADO' && !window.confirm('Deseja cancelar este pedido?')) {
      return;
    }

    setUpdating({ orderId: order.id, status });
    setError('');
    try {
      const updatedOrder = await updateOrderStatus(order.id, status);
      setOrders((current) => current.map((item) => (item.id === order.id ? updatedOrder : item)));
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, 'Nao foi possivel atualizar o status.'));
    } finally {
      setUpdating(null);
    }
  }

  if (isLoading) {
    return <Loading label="Carregando pedidos..." />;
  }

  return (
    <section aria-labelledby="orders-title">
      <div className="page-header">
        <div>
          <h1 id="orders-title">Pedidos</h1>
          <p className="muted">Acompanhe os pedidos do mais recente para o mais antigo.</p>
        </div>
        <Link className="button button-primary" to="/orders/new">
          Criar pedido
        </Link>
      </div>
      {error ? (
        <div className="alert error" role="alert">
          {error}
          <Button type="button" variant="secondary" onClick={loadOrders}>
            Tentar novamente
          </Button>
        </div>
      ) : null}
      {sortedOrders.length === 0 ? (
        <div className="empty-state">
          <h2>Nenhum pedido encontrado</h2>
          <p className="muted">Crie o primeiro pedido para iniciar o acompanhamento.</p>
          <Link className="button button-primary" to="/orders/new">
            Criar pedido
          </Link>
        </div>
      ) : (
        <div className="orders-grid">
          {sortedOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              updatingStatus={updating?.orderId === order.id ? updating.status : null}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </section>
  );
}
