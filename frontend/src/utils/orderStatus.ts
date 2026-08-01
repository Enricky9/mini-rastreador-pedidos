import type { OrderStatus } from '../types/order';

export const orderStatusLabels: Record<OrderStatus, string> = {
  RECEBIDO: 'Recebido',
  EM_PREPARO: 'Em preparo',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
};

export const orderStatusOptions: OrderStatus[] = [
  'RECEBIDO',
  'EM_PREPARO',
  'SAIU_PARA_ENTREGA',
  'ENTREGUE',
  'CANCELADO',
];

export function getAllowedNextStatuses(status: OrderStatus): OrderStatus[] {
  const transitions: Record<OrderStatus, OrderStatus[]> = {
    RECEBIDO: ['EM_PREPARO', 'CANCELADO'],
    EM_PREPARO: ['SAIU_PARA_ENTREGA', 'CANCELADO'],
    SAIU_PARA_ENTREGA: ['ENTREGUE', 'CANCELADO'],
    ENTREGUE: [],
    CANCELADO: [],
  };

  return transitions[status];
}

export function isFinalStatus(status: OrderStatus) {
  return getAllowedNextStatuses(status).length === 0;
}
