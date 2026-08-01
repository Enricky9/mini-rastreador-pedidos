import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { OrderDetailsPage } from './OrderDetailsPage';
import { renderWithProviders } from '../../test/testUtils';
import { TOKEN_STORAGE_KEY } from '../../utils/authStorage';
import type { Order } from '../../types/order';

const getOrderMock = vi.fn();
const updateStatusMock = vi.fn();

vi.mock('../../api/ordersApi', () => ({
  getOrder: (id: number) => getOrderMock(id),
  updateOrderStatus: (id: number, status: string) => updateStatusMock(id, status),
}));

const order: Order = {
  id: 1,
  customer: 'Maria Oliveira',
  deliveryAddress: 'Rua das Flores, 100',
  status: 'SAIU_PARA_ENTREGA',
  createdAt: '2026-07-30T16:00:00',
  updatedAt: '2026-07-30T16:30:00',
  items: [{ id: 1, name: 'Hamburguer', quantity: 2 }],
};

function renderDetails(path = '/orders/1') {
  localStorage.setItem(TOKEN_STORAGE_KEY, 'token');
  return renderWithProviders(
    <Routes>
      <Route path="/orders/:id" element={<OrderDetailsPage />} />
      <Route path="/orders" element={<h1>Pedidos</h1>} />
    </Routes>,
    [path],
  );
}

describe('OrderDetailsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    getOrderMock.mockReset();
    updateStatusMock.mockReset();
  });

  it('renderiza detalhes do pedido', async () => {
    getOrderMock.mockResolvedValue(order);
    renderDetails();

    expect(await screen.findByRole('heading', { name: 'Maria Oliveira' })).toBeInTheDocument();
    expect(screen.getByText('Saiu para entrega')).toBeInTheDocument();
    expect(screen.getByText('Hamburguer')).toBeInTheDocument();
    expect(screen.getByText('Rua das Flores, 100')).toBeInTheDocument();
  });

  it('trata id invalido', async () => {
    renderDetails('/orders/abc');

    expect(await screen.findByText('Pedido invalido.')).toBeInTheDocument();
  });

  it('trata pedido inexistente', async () => {
    getOrderMock.mockRejectedValue({ response: { status: 404, data: { message: 'Pedido nao encontrado.' } } });
    renderDetails();

    expect(await screen.findByText('Pedido nao encontrado.')).toBeInTheDocument();
  });

  it('atualiza a tela apos mudanca de status', async () => {
    getOrderMock.mockResolvedValue(order);
    updateStatusMock.mockResolvedValue({ ...order, status: 'ENTREGUE' });
    renderDetails();

    await userEvent.click(await screen.findByRole('button', { name: 'Entregue' }));

    await waitFor(() => expect(updateStatusMock).toHaveBeenCalledWith(1, 'ENTREGUE'));
    expect(await screen.findByText('Entregue')).toBeInTheDocument();
  });
});
