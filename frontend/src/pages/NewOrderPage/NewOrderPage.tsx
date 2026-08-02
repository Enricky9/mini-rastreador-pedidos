import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import MuiButton from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { createOrder } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import type { CreateOrderRequest } from '../../types/order';
import { getApiErrorMessage } from '../../utils/apiError';

interface OrderForm {
  customer: string;
  deliveryAddress: string;
  items: Array<{
    name: string;
    quantity: number;
  }>;
}

export function NewOrderPage() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrderForm>({
    defaultValues: {
      customer: '',
      deliveryAddress: '',
      items: [{ name: '', quantity: 1 }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  function handleRemoveItem(index: number) {
    if (fields.length === 1) {
      return;
    }

    remove(index);
  }

  async function onSubmit(data: OrderForm) {
    setApiError('');
    const payload: CreateOrderRequest = {
      customer: data.customer,
      deliveryAddress: data.deliveryAddress,
      items: data.items.map((item) => ({
        name: item.name,
        quantity: Number(item.quantity),
      })),
    };

    try {
      await createOrder(payload);
      navigate('/orders', { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error, 'Nao foi possivel criar o pedido.'));
    }
  }

  return (
    <Box component="section" sx={{ maxWidth: 880 }} aria-labelledby="new-order-title">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, mb: 3 }}
      >
        <Box>
          <Typography id="new-order-title" variant="h1" component="h1">
            Novo pedido
          </Typography>
          <Typography color="text.secondary">Informe cliente, entrega e itens do pedido.</Typography>
        </Box>
        <MuiButton component={Link} to="/orders" color="inherit" variant="outlined">
          Voltar
        </MuiButton>
      </Stack>
      {apiError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {apiError}
        </Alert>
      ) : null}
      <Paper component="form" variant="outlined" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ p: { xs: 2, sm: 3 } }}>
        <Input
          label="Cliente"
          error={errors.customer}
          {...register('customer', { required: 'Informe o cliente.' })}
        />
        <Input
          label="Endereco de entrega"
          error={errors.deliveryAddress}
          {...register('deliveryAddress', { required: 'Informe o endereco.' })}
        />

        <Box
          component="fieldset"
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            display: 'grid',
            gap: 2,
            m: '16px 0',
            p: 2,
          }}
        >
          <Typography component="legend" sx={{ fontWeight: 800, px: 0.5 }}>
            Itens
          </Typography>
          {fields.map((field, index) => (
            <Grid container spacing={2} sx={{ alignItems: 'flex-start' }} key={field.id}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Input
                  label={`Item ${index + 1}`}
                  error={errors.items?.[index]?.name}
                  {...register(`items.${index}.name`, { required: 'Informe o nome do item.' })}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Input
                  label="Quantidade"
                  type="number"
                  slotProps={{ htmlInput: { min: 1, step: 1 } }}
                  error={errors.items?.[index]?.quantity}
                  {...register(`items.${index}.quantity`, {
                    required: 'Informe a quantidade.',
                    valueAsNumber: true,
                    min: { value: 1, message: 'A quantidade deve ser maior que zero.' },
                    validate: (value) => Number.isInteger(value) || 'Informe uma quantidade inteira.',
                  })}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', pt: { md: 2 } }}>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => handleRemoveItem(index)}
                  disabled={fields.length === 1}
                  fullWidth
                >
                  Remover
                </Button>
              </Grid>
            </Grid>
          ))}
          {errors.items?.root?.message ? (
            <Typography color="error" role="alert">
              {errors.items.root.message}
            </Typography>
          ) : null}
          <Button type="button" variant="secondary" onClick={() => append({ name: '', quantity: 1 })}>
            Adicionar item
          </Button>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button type="submit" isLoading={isSubmitting}>
            Salvar pedido
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
