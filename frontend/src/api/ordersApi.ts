import { apiClient } from './apiClient';
import type { CreateOrderRequest, Order, OrderStatus } from '../types/order';

export async function listOrders() {
  const { data } = await apiClient.get<Order[]>('/api/orders');
  return data;
}

export async function getOrder(id: number) {
  const { data } = await apiClient.get<Order>(`/api/orders/${id}`);
  return data;
}

export async function createOrder(payload: CreateOrderRequest) {
  const { data } = await apiClient.post<Order>('/api/orders', payload);
  return data;
}

export async function updateOrderStatus(id: number, status: OrderStatus) {
  const { data } = await apiClient.patch<Order>(`/api/orders/${id}/status`, { status });
  return data;
}
