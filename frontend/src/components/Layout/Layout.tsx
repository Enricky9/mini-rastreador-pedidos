import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '../Button/Button';
import { useAuth } from '../../hooks/useAuth';

export function Layout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/orders">
          Mini Rastreador de Pedidos
        </NavLink>
        <nav aria-label="Navegacao principal">
          <NavLink to="/orders">Pedidos</NavLink>
          <NavLink className="button button-secondary" to="/orders/new">
            Novo pedido
          </NavLink>
          <Button type="button" variant="ghost" onClick={handleLogout}>
            Sair
          </Button>
        </nav>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
