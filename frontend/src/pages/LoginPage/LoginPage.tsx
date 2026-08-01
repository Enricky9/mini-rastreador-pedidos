import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { useAuth } from '../../hooks/useAuth';
import { getApiErrorMessage } from '../../utils/apiError';
import type { LoginRequest } from '../../types/auth';
import { useState } from 'react';

interface LocationState {
  message?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState('');
  const successMessage = (location.state as LocationState | null)?.message;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>();

  async function onSubmit(data: LoginRequest) {
    setApiError('');
    try {
      await login(data);
      navigate('/orders', { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error, 'Nao foi possivel realizar o login.'));
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="login-title">
        <h1 id="login-title">Entrar</h1>
        <p className="muted">Acesse o rastreador para acompanhar os pedidos.</p>
        {successMessage ? <div className="alert success">{successMessage}</div> : null}
        {apiError ? <div className="alert error">{apiError}</div> : null}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            error={errors.email}
            {...register('email', {
              required: 'Informe o e-mail.',
              pattern: { value: /\S+@\S+\.\S+/, message: 'Informe um e-mail valido.' },
            })}
          />
          <Input
            label="Senha"
            type="password"
            autoComplete="current-password"
            error={errors.password}
            {...register('password', { required: 'Informe a senha.' })}
          />
          <Button type="submit" isLoading={isSubmitting}>
            Entrar
          </Button>
        </form>
        <p className="auth-link">
          Ainda nao tem conta? <Link to="/register">Cadastre-se</Link>
        </p>
      </section>
    </main>
  );
}
