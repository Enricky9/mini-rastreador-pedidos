import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { NewOrderPage } from './NewOrderPage';
import { renderWithProviders } from '../../test/testUtils';
import { TOKEN_STORAGE_KEY } from '../../utils/authStorage';

const createOrderMock = vi.fn();

vi.mock('../../api/ordersApi', () => ({
  createOrder: (payload: unknown) => createOrderMock(payload),
}));

function renderNewOrder() {
  localStorage.setItem(TOKEN_STORAGE_KEY, 'token');
  return renderWithProviders(
    <Routes>
      <Route path="/orders/new" element={<NewOrderPage />} />
      <Route path="/orders" element={<h1>Pedidos</h1>} />
    </Routes>,
    ['/orders/new'],
  );
}

describe('NewOrderPage', () => {
  beforeEach(() => {
    localStorage.clear();
    createOrderMock.mockReset();
  });

  it('adiciona e remove item', async () => {
    renderNewOrder();

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar item' }));
    expect(screen.getByLabelText('Item 2')).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole('button', { name: 'Remover' })[1]);
    expect(screen.queryByLabelText('Item 2')).not.toBeInTheDocument();
  });

  it('valida quantidade', async () => {
    renderNewOrder();

    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: 'Maria Oliveira' } });
    fireEvent.change(screen.getByLabelText('Endereco de entrega'), { target: { value: 'Rua das Flores, 100' } });
    fireEvent.change(screen.getByLabelText('Item 1'), { target: { value: 'Hamburguer' } });
    fireEvent.change(screen.getByLabelText('Quantidade'), { target: { value: '0' } });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar pedido' }));

    expect(await screen.findByText('A quantidade deve ser maior que zero.')).toBeInTheDocument();
  });

  it('mantem pelo menos um item', async () => {
    renderNewOrder();

    expect(screen.getByRole('button', { name: 'Remover' })).toBeDisabled();
    expect(screen.getByLabelText('Item 1')).toBeInTheDocument();
  });

  it('envia dados corretos e redireciona apos criacao', async () => {
    createOrderMock.mockResolvedValue({ id: 1 });
    renderNewOrder();

    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: 'Maria Oliveira' } });
    fireEvent.change(screen.getByLabelText('Endereco de entrega'), { target: { value: 'Rua das Flores, 100' } });
    fireEvent.change(screen.getByLabelText('Item 1'), { target: { value: 'Hamburguer' } });
    fireEvent.change(screen.getByLabelText('Quantidade'), { target: { value: '2' } });
    await userEvent.click(screen.getByRole('button', { name: 'Salvar pedido' }));

    expect(await screen.findByRole('heading', { name: 'Pedidos' })).toBeInTheDocument();
    expect(createOrderMock).toHaveBeenCalledWith({
      customer: 'Maria Oliveira',
      deliveryAddress: 'Rua das Flores, 100',
      items: [{ name: 'Hamburguer', quantity: 2 }],
    });
  });
});
