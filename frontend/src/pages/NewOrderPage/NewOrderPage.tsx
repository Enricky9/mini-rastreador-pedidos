import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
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
    <section className="form-page" aria-labelledby="new-order-title">
      <div className="page-header">
        <div>
          <h1 id="new-order-title">Novo pedido</h1>
          <p className="muted">Informe cliente, entrega e itens do pedido.</p>
        </div>
        <Link className="button button-secondary" to="/orders">
          Voltar
        </Link>
      </div>
      {apiError ? <div className="alert error">{apiError}</div> : null}
      <form className="wide-form" onSubmit={handleSubmit(onSubmit)} noValidate>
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

        <fieldset className="items-fieldset">
          <legend>Itens</legend>
          {fields.map((field, index) => (
            <div className="item-row" key={field.id}>
              <Input
                label={`Item ${index + 1}`}
                error={errors.items?.[index]?.name}
                {...register(`items.${index}.name`, { required: 'Informe o nome do item.' })}
              />
              <Input
                label="Quantidade"
                type="number"
                min={1}
                step={1}
                error={errors.items?.[index]?.quantity}
                {...register(`items.${index}.quantity`, {
                  required: 'Informe a quantidade.',
                  valueAsNumber: true,
                  min: { value: 1, message: 'A quantidade deve ser maior que zero.' },
                  validate: (value) => Number.isInteger(value) || 'Informe uma quantidade inteira.',
                })}
              />
              <Button
                type="button"
                variant="danger"
                onClick={() => handleRemoveItem(index)}
                disabled={fields.length === 1}
              >
                Remover
              </Button>
            </div>
          ))}
          {errors.items?.root?.message ? <span className="field-error">{errors.items.root.message}</span> : null}
          <Button type="button" variant="secondary" onClick={() => append({ name: '', quantity: 1 })}>
            Adicionar item
          </Button>
        </fieldset>

        <div className="actions">
          <Button type="submit" isLoading={isSubmitting}>
            Salvar pedido
          </Button>
        </div>
      </form>
    </section>
  );
}
