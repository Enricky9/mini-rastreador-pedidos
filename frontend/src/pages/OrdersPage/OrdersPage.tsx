import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import MuiButton from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import { listOrders, updateOrderStatus } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { ConfirmStatusDialog } from '../../components/ConfirmStatusDialog/ConfirmStatusDialog';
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
  const [pendingCancellation, setPendingCancellation] = useState<Order | null>(null);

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

  async function updateStatus(order: Order, status: OrderStatus) {
    setUpdating({ orderId: order.id, status });
    setError('');
    try {
      const updatedOrder = await updateOrderStatus(order.id, status);
      setOrders((current) => current.map((item) => (item.id === order.id ? updatedOrder : item)));
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, 'Nao foi possivel atualizar o status.'));
    } finally {
      setUpdating(null);
      setPendingCancellation(null);
    }
  }

  function handleStatusChange(order: Order, status: OrderStatus) {
    if (status === 'CANCELADO') {
      setPendingCancellation(order);
      return;
    }

    void updateStatus(order, status);
  }

  if (isLoading) {
    return <Loading label="Carregando pedidos..." />;
  }

  return (
    <Box component="section" aria-labelledby="orders-title">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, mb: 3 }}
      >
        <Box>
          <Typography id="orders-title" variant="h1" component="h1">
            Pedidos
          </Typography>
          <Typography color="text.secondary">Acompanhe os pedidos do mais recente para o mais antigo.</Typography>
        </Box>
        <MuiButton component={Link} to="/orders/new" variant="contained">
          Criar pedido
        </MuiButton>
      </Stack>
      {error ? (
        <Alert
          severity="error"
          action={
            <Button type="button" variant="secondary" onClick={loadOrders}>
              Tentar novamente
            </Button>
          }
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      ) : null}
      {sortedOrders.length === 0 ? (
        <Stack
          spacing={1.5}
          sx={{ minHeight: 280, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
        >
          <Typography variant="h2" component="h2">
            Nenhum pedido encontrado
          </Typography>
          <Typography color="text.secondary">Crie o primeiro pedido para iniciar o acompanhamento.</Typography>
          <MuiButton component={Link} to="/orders/new" variant="contained">
            Criar pedido
          </MuiButton>
        </Stack>
      ) : (
        <Grid container spacing={2}>
          {sortedOrders.map((order) => (
            <Grid key={order.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <OrderCard
                order={order}
                updatingStatus={updating?.orderId === order.id ? updating.status : null}
                onStatusChange={handleStatusChange}
              />
            </Grid>
          ))}
        </Grid>
      )}
      <ConfirmStatusDialog
        open={Boolean(pendingCancellation)}
        isLoading={Boolean(
          updating && pendingCancellation && updating.orderId === pendingCancellation.id && updating.status === 'CANCELADO',
        )}
        onClose={() => setPendingCancellation(null)}
        onConfirm={() => {
          if (pendingCancellation) {
            void updateStatus(pendingCancellation, 'CANCELADO');
          }
        }}
      />
    </Box>
  );
}
