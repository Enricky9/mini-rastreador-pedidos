import { Navigate, Outlet } from 'react-router-dom';
import { Loading } from '../Loading/Loading';
import { useAuth } from '../../hooks/useAuth';

export function PublicOnlyRoute() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <Loading label="Verificando sessao..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/orders" replace />;
  }

  return <Outlet />;
}
