import { Link, useNavigate } from 'react-router-dom';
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
import type { RegisterRequest } from '../../types/auth';
import { useState } from 'react';

interface RegisterForm extends RegisterRequest {
  confirmPassword: string;
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>();

  async function onSubmit(data: RegisterForm) {
    setApiError('');
    const payload: RegisterRequest = {
      name: data.name,
      email: data.email,
      password: data.password,
    };

    try {
      await registerUser(payload);
      navigate('/login', {
        replace: true,
        state: { message: 'Cadastro realizado com sucesso. Entre com seus dados.' },
      });
    } catch (error) {
      setApiError(getApiErrorMessage(error, 'Nao foi possivel concluir o cadastro.'));
    }
  }

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3 }}>
      <Paper
        component="section"
        aria-labelledby="register-title"
        variant="outlined"
        sx={{ width: 'min(100%, 430px)', p: { xs: 3, sm: 4 }, boxShadow: '0 16px 40px rgba(23, 32, 42, 0.08)' }}
      >
        <Typography id="register-title" variant="h1" component="h1" sx={{ mb: 1 }}>
          Cadastro
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Crie seu acesso para gerenciar pedidos.
        </Typography>
        {apiError ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {apiError}
          </Alert>
        ) : null}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input label="Nome" error={errors.name} {...register('name', { required: 'Informe o nome.' })} />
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
            autoComplete="new-password"
            error={errors.password}
            {...register('password', {
              required: 'Informe a senha.',
              minLength: { value: 6, message: 'Use pelo menos 6 caracteres.' },
            })}
          />
          <Input
            label="Confirmacao de senha"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword}
            {...register('confirmPassword', {
              required: 'Confirme a senha.',
              validate: (value) => value === watch('password') || 'As senhas devem ser iguais.',
            })}
          />
          <Button type="submit" isLoading={isSubmitting}>
            Cadastrar
          </Button>
        </form>
        <Typography sx={{ mt: 2 }}>
          Ja tem conta?{' '}
          <MuiLink component={Link} to="/login">
            Entrar
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
