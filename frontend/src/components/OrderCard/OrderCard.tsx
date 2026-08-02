import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import MuiButton from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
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
    <Card component="article">
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Pedido #{order.id}
            </Typography>
            <Typography variant="h2" component="h2">
              {order.customer}
            </Typography>
          </Box>
          <Box>
            <OrderStatusBadge status={order.status} />
          </Box>
        </Stack>
        <Typography>{order.deliveryAddress}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {itemSummary || 'Sem itens'}.
        </Typography>
        <Grid container spacing={2} component="dl" sx={{ my: 2 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Total de itens
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 700, m: 0 }}>
              {totalItems}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography component="dt" variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              Criado em
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 700, m: 0 }}>
              {formatDate(order.createdAt)}
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
      <CardActions sx={{ flexWrap: 'wrap', gap: 1, px: 2, pb: 2, pt: 0 }}>
        <MuiButton component={Link} to={`/orders/${order.id}`} color="inherit" variant="outlined">
          Ver detalhes
        </MuiButton>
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
      </CardActions>
    </Card>
  );
}
