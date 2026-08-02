import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import MuiLink from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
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
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3 }}>
      <Paper
        component="section"
        aria-labelledby="login-title"
        variant="outlined"
        sx={{ width: 'min(100%, 430px)', p: { xs: 3, sm: 4 }, boxShadow: '0 16px 40px rgba(23, 32, 42, 0.08)' }}
      >
        <Typography id="login-title" variant="h1" component="h1" sx={{ mb: 1 }}>
          Entrar
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Acesse o rastreador para acompanhar os pedidos.
        </Typography>
        {successMessage ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            {successMessage}
          </Alert>
        ) : null}
        {apiError ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {apiError}
          </Alert>
        ) : null}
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
        <Typography sx={{ mt: 2 }}>
          Ainda nao tem conta?{' '}
          <MuiLink component={Link} to="/register">
            Cadastre-se
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
