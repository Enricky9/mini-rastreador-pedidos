import { useCallback, useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MuiButton from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link, useParams } from 'react-router-dom';
import { getOrder, updateOrderStatus } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { ConfirmStatusDialog } from '../../components/ConfirmStatusDialog/ConfirmStatusDialog';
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
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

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

    if (status === 'CANCELADO') {
      setIsCancelDialogOpen(true);
      return;
    }

    await updateStatus(status);
  }

  async function updateStatus(status: OrderStatus) {
    if (!order) {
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
      setIsCancelDialogOpen(false);
    }
  }

  if (isLoading) {
    return <Loading label="Carregando detalhes..." />;
  }

  if (error && !order) {
    return (
      <Stack
        component="section"
        spacing={2}
        sx={{ minHeight: 280, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
      >
        <Typography variant="h1" component="h1">
          {error}
        </Typography>
        <MuiButton component={Link} to="/orders" color="inherit" variant="outlined">
          Voltar para pedidos
        </MuiButton>
      </Stack>
    );
  }

  if (!order) {
    return null;
  }

  const nextStatuses = getAllowedNextStatuses(order.status);

  return (
    <Box component="section" aria-labelledby="order-details-title">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, mb: 3 }}
      >
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
            Pedido #{order.id}
          </Typography>
          <Typography id="order-details-title" variant="h1" component="h1">
            {order.customer}
          </Typography>
        </Box>
        <MuiButton component={Link} to="/orders" color="inherit" variant="outlined">
          Voltar
        </MuiButton>
      </Stack>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { md: 'center' }, mb: 2 }}
        >
          <OrderStatusBadge status={order.status} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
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
          </Box>
        </Stack>
        <Grid container spacing={2} component="dl" sx={{ my: 2 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Endereco
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 700, m: 0 }}>
              {order.deliveryAddress}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Criado em
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 700, m: 0 }}>
              {formatDate(order.createdAt)}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Atualizado em
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 700, m: 0 }}>
              {formatDate(order.updatedAt)}
            </Typography>
          </Grid>
        </Grid>
        <Typography variant="h2" component="h2" sx={{ mt: 3 }}>
          Itens
        </Typography>
        <List disablePadding>
          {order.items.map((item, index) => (
            <Box key={item.id ?? `${item.name}-${index}`}>
              {index > 0 ? <Divider component="li" /> : null}
              <ListItem disableGutters>
                <ListItemText primary={item.name} />
                <Typography component="strong" sx={{ fontWeight: 800 }}>
                  {item.quantity}
                </Typography>
              </ListItem>
            </Box>
          ))}
        </List>
      </Paper>
      <ConfirmStatusDialog
        open={isCancelDialogOpen}
        isLoading={updatingStatus === 'CANCELADO'}
        onClose={() => setIsCancelDialogOpen(false)}
        onConfirm={() => void updateStatus('CANCELADO')}
      />
    </Box>
  );
}
