import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { RegisterPage } from './RegisterPage';
import { renderWithProviders } from '../../test/testUtils';

const registerMock = vi.fn();

vi.mock('../../api/authApi', () => ({
  loginRequest: vi.fn(),
  registerRequest: (payload: unknown) => registerMock(payload),
}));

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<h1>Entrar</h1>} />
    </Routes>,
    ['/register'],
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    registerMock.mockReset();
  });

  it('valida confirmacao de senha', async () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha123' } });
    fireEvent.change(screen.getByLabelText('Confirmacao de senha'), { target: { value: 'senha456' } });
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByText('As senhas devem ser iguais.')).toBeInTheDocument();
  });

  it('envia os dados sem confirmPassword', async () => {
    registerMock.mockResolvedValue({ id: 1, name: 'Joao', email: 'joao@email.com' });
    renderRegister();

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Joao' } });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'joao@email.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha123' } });
    fireEvent.change(screen.getByLabelText('Confirmacao de senha'), { target: { value: 'senha123' } });
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(registerMock).toHaveBeenCalledWith({
      name: 'Joao',
      email: 'joao@email.com',
      password: 'senha123',
    });
  });

  it('exibe e-mail duplicado', async () => {
    registerMock.mockRejectedValue({ response: { data: { message: 'Este e-mail ja esta cadastrado.' } } });
    renderRegister();

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Joao' } });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'joao@email.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha123' } });
    fireEvent.change(screen.getByLabelText('Confirmacao de senha'), { target: { value: 'senha123' } });
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByText('Este e-mail ja esta cadastrado.')).toBeInTheDocument();
  });
});
