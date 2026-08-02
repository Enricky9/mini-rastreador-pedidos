import Chip, { type ChipProps } from '@mui/material/Chip';
import type { OrderStatus } from '../../types/order';
import { orderStatusLabels } from '../../utils/orderStatus';

const statusColors: Record<OrderStatus, ChipProps['color']> = {
  RECEBIDO: 'info',
  EM_PREPARO: 'warning',
  SAIU_PARA_ENTREGA: 'secondary',
  ENTREGUE: 'success',
  CANCELADO: 'error',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Chip label={orderStatusLabels[status]} color={statusColors[status]} size="small" />;
}
