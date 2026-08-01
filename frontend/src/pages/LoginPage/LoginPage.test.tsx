import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { Layout } from '../../components/Layout/Layout';
import { ProtectedRoute } from '../../components/ProtectedRoute/ProtectedRoute';
import { renderWithProviders } from '../../test/testUtils';
import { TOKEN_STORAGE_KEY } from '../../utils/authStorage';

const loginMock = vi.fn();

vi.mock('../../api/authApi', () => ({
  loginRequest: (payload: unknown) => loginMock(payload),
  registerRequest: vi.fn(),
}));

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/orders" element={<h1>Pedidos</h1>} />
        </Route>
      </Route>
    </Routes>,
    ['/login'],
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    loginMock.mockReset();
  });

  it('renderiza o formulario de login', () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
  });

  it('valida campos obrigatorios', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Informe o e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe a senha.')).toBeInTheDocument();
  });

  it('faz login com sucesso e salva o token', async () => {
    loginMock.mockResolvedValue({ token: 'jwt-gerado', tokenType: 'Bearer', expiresIn: 3600 });
    renderLogin();

    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'joao@email.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha123' } });
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-gerado'));
    expect(await screen.findByRole('heading', { name: 'Pedidos' })).toBeInTheDocument();
  });

  it('exibe erro de login', async () => {
    loginMock.mockRejectedValue({ response: { data: { message: 'Credenciais invalidas' } } });
    renderLogin();

    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'joao@email.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'errada' } });
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Credenciais invalidas')).toBeInTheDocument();
  });

  it('logout remove o token', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token');
    renderWithProviders(
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/orders" element={<h1>Pedidos</h1>} />
          </Route>
        </Route>
        <Route path="/login" element={<h1>Entrar</h1>} />
      </Routes>,
      ['/orders'],
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('rota protegida redireciona sem autenticacao', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<h1>Entrar</h1>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/orders" element={<h1>Pedidos</h1>} />
        </Route>
      </Routes>,
      ['/orders'],
    );

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });
});
