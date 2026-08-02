import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { OrdersPage } from './OrdersPage';
import { renderWithProviders } from '../../test/testUtils';
import { TOKEN_STORAGE_KEY } from '../../utils/authStorage';
import type { Order } from '../../types/order';

const listOrdersMock = vi.fn();
const getOrderMock = vi.fn();
const updateStatusMock = vi.fn();

vi.mock('../../api/ordersApi', () => ({
  getOrder: (id: number) => getOrderMock(id),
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
    getOrderMock.mockReset();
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

  it('pesquisa um ID valido', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    getOrderMock.mockResolvedValue(baseOrder);
    renderOrders();

    await screen.findByText('Maria Oliveira');
    await userEvent.type(screen.getByLabelText('Buscar pedido por ID'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    await waitFor(() => expect(getOrderMock).toHaveBeenCalledWith(1));
  });

  it('nao pesquisa ID invalido', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    renderOrders();

    await screen.findByText('Maria Oliveira');
    await userEvent.type(screen.getByLabelText('Buscar pedido por ID'), '0');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByText('Informe um ID inteiro positivo.')).toBeInTheDocument();
    expect(getOrderMock).not.toHaveBeenCalled();
  });

  it('mostra pedido encontrado sem remover a listagem', async () => {
    const searchedOrder = { ...baseOrder, id: 2, customer: 'Joao Santos' };
    listOrdersMock.mockResolvedValue([baseOrder]);
    getOrderMock.mockResolvedValue(searchedOrder);
    renderOrders();

    await screen.findByText('Maria Oliveira');
    await userEvent.type(screen.getByLabelText('Buscar pedido por ID'), '2');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByText('Resultado da busca')).toBeInTheDocument();
    expect(screen.getByText('Joao Santos')).toBeInTheDocument();
    expect(screen.getByText('Maria Oliveira')).toBeInTheDocument();
  });

  it('exibe mensagem amigavel quando pedido nao e encontrado', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    getOrderMock.mockRejectedValue({ response: { status: 404, data: { message: 'Not found' } } });
    renderOrders();

    await screen.findByText('Maria Oliveira');
    await userEvent.type(screen.getByLabelText('Buscar pedido por ID'), '99');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByText('Nao encontramos nenhum pedido com esse ID.')).toBeInTheDocument();
  });

  it('limpa a pesquisa', async () => {
    const searchedOrder = { ...baseOrder, id: 2, customer: 'Joao Santos' };
    listOrdersMock.mockResolvedValue([baseOrder]);
    getOrderMock.mockResolvedValue(searchedOrder);
    renderOrders();

    const input = await screen.findByLabelText('Buscar pedido por ID');
    await userEvent.type(input, '2');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(await screen.findByText('Joao Santos')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));

    expect(input).toHaveValue('');
    expect(screen.queryByText('Joao Santos')).not.toBeInTheDocument();
    expect(screen.getByText('Maria Oliveira')).toBeInTheDocument();
  });

  it('exibe erro de conexao ao falhar na API', async () => {
    listOrdersMock.mockResolvedValue([baseOrder]);
    getOrderMock.mockRejectedValue(new Error('Network Error'));
    renderOrders();

    await screen.findByText('Maria Oliveira');
    await userEvent.type(screen.getByLabelText('Buscar pedido por ID'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByText('Nao foi possivel conectar com a API. Tente novamente.')).toBeInTheDocument();
  });
});
