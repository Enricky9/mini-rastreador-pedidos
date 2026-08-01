import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { OrdersPage } from './OrdersPage';
import { renderWithProviders } from '../../test/testUtils';
import { TOKEN_STORAGE_KEY } from '../../utils/authStorage';
import type { Order } from '../../types/order';

const listOrdersMock = vi.fn();
const updateStatusMock = vi.fn();

vi.mock('../../api/ordersApi', () => ({
  listOrders: () => listOrdersMock(),
  updateOrderStatus: (id: number, status: string) => updateStatusMock(id, status),
}));

const baseOrder: Order = {
  id: 1,
  customer: 'Maria Oliveira',
  deliveryAddress: 'Rua das Flores, 100',
  status: 'RECEBIDO',
  createdAt: '2026-07-30T16:00:00',
  updatedAt: '2026-07-30T16:00:00',
  items: [
    { id: 1, name: 'Hamburguer', quantity: 2 },
    { id: 2, name: 'Refrigerante', quantity: 1 },
  ],
};

function renderOrders() {
  localStorage.setItem(TOKEN_STORAGE_KEY, 'token');
  return renderWithProviders(
    <Routes>
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/orders/new" element={<h1>Novo pedido</h1>} />
      <Route path="/orders/:id" element={<h1>Detalhes</h1>} />
    </Routes>,
    ['/orders'],
  );
}

describe('OrdersPage', () => {
  beforeEach(() => {
    localStorage.clear();
    listOrdersMock.mockReset();
    updateStatusMock.mockReset();
  });

  it('renderiza estado de carregamento e a lista', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    renderOrders();

    expect(screen.getByText('Carregando pedidos...')).toBeInTheDocument();
    expect(await screen.findByText('Maria Oliveira')).toBeInTheDocument();
    expect(screen.getByText('Recebido')).toBeInTheDocument();
    expect(screen.getByText('2x Hamburguer, 1x Refrigerante.')).toBeInTheDocument();
  });

  it('renderiza estado vazio', async () => {
    listOrdersMock.mockResolvedValue([]);
    renderOrders();

    expect(await screen.findByText('Nenhum pedido encontrado')).toBeInTheDocument();
  });

  it('renderiza erro ao carregar', async () => {
    listOrdersMock.mockRejectedValue({ response: { data: { message: 'Falha ao carregar' } } });
    renderOrders();

    expect(await screen.findByText('Falha ao carregar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument();
  });

  it('atualiza status', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    updateStatusMock.mockResolvedValue({ ...baseOrder, status: 'EM_PREPARO' });
    renderOrders();

    await userEvent.click(await screen.findByRole('button', { name: 'Em preparo' }));

    await waitFor(() => expect(updateStatusMock).toHaveBeenCalledWith(1, 'EM_PREPARO'));
    expect(await screen.findByText('Em preparo')).toBeInTheDocument();
  });

  it('nao mostra acoes em pedido entregue ou cancelado', async () => {
    listOrdersMock.mockResolvedValue([
      { ...baseOrder, id: 2, status: 'ENTREGUE' },
      { ...baseOrder, id: 3, status: 'CANCELADO' },
    ]);
    renderOrders();

    expect(await screen.findByText('Entregue')).toBeInTheDocument();
    expect(screen.getByText('Cancelado')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Em preparo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saiu para entrega' })).not.toBeInTheDocument();
  });
});
