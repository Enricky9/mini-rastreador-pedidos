export type OrderStatus =
  | 'RECEBIDO'
  | 'EM_PREPARO'
  | 'SAIU_PARA_ENTREGA'
  | 'ENTREGUE'
  | 'CANCELADO';

export interface OrderItem {
  id?: number;
  name: string;
  quantity: number;
}

export interface Order {
  id: number;
  customer: string;
  items: OrderItem[];
  deliveryAddress: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  customer: string;
  deliveryAddress: string;
  items: Array<{
    name: string;
    quantity: number;
  }>;
}
