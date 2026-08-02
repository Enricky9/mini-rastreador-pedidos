import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import MuiButton from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import { getOrder, listOrders, updateOrderStatus } from '../../api/ordersApi';
import { Button } from '../../components/Button/Button';
import { ConfirmStatusDialog } from '../../components/ConfirmStatusDialog/ConfirmStatusDialog';
import { Loading } from '../../components/Loading/Loading';
import { OrderCard } from '../../components/OrderCard/OrderCard';
import type { Order, OrderStatus } from '../../types/order';
import { getApiErrorMessage } from '../../utils/apiError';

interface UpdatingState {
  orderId: number;
  status: OrderStatus;
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<UpdatingState | null>(null);
  const [pendingCancellation, setPendingCancellation] = useState<Order | null>(null);
  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState<Order | null>(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders],
  );

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setOrders(await listOrders());
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, 'Nao foi possivel carregar os pedidos.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  async function updateStatus(order: Order, status: OrderStatus) {
    setUpdating({ orderId: order.id, status });
    setError('');
    try {
      const updatedOrder = await updateOrderStatus(order.id, status);
      setOrders((current) => current.map((item) => (item.id === order.id ? updatedOrder : item)));
      setSearchResult((current) => (current?.id === order.id ? updatedOrder : current));
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, 'Nao foi possivel atualizar o status.'));
    } finally {
      setUpdating(null);
      setPendingCancellation(null);
    }
  }

  function handleStatusChange(order: Order, status: OrderStatus) {
    if (status === 'CANCELADO') {
      setPendingCancellation(order);
      return;
    }

    void updateStatus(order, status);
  }

  async function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedSearchId = searchId.trim();

    if (!/^[1-9]\d*$/.test(trimmedSearchId)) {
      setSearchError('Informe um ID inteiro positivo.');
      setSearchResult(null);
      return;
    }

    setIsSearching(true);
    setSearchError('');
    setSearchResult(null);
    try {
      setSearchResult(await getOrder(Number(trimmedSearchId)));
    } catch (searchRequestError) {
      const status = getErrorStatus(searchRequestError);

      setSearchError(
        status === 404
          ? 'Nao encontramos nenhum pedido com esse ID.'
          : getApiErrorMessage(searchRequestError, 'Nao foi possivel conectar com a API. Tente novamente.'),
      );
    } finally {
      setIsSearching(false);
    }
  }

  function handleClearSearch() {
    setSearchId('');
    setSearchResult(null);
    setSearchError('');
  }

  if (isLoading) {
    return <Loading label="Carregando pedidos..." />;
  }

  return (
    <Box component="section" aria-labelledby="orders-title">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, mb: 3 }}
      >
        <Box>
          <Typography id="orders-title" variant="h1" component="h1">
            Pedidos
          </Typography>
          <Typography color="text.secondary">Acompanhe os pedidos do mais recente para o mais antigo.</Typography>
        </Box>
        <MuiButton component={Link} to="/orders/new" variant="contained">
          Criar pedido
        </MuiButton>
      </Stack>
      <Box
        component="form"
        onSubmit={(event) => void handleSearchSubmit(event)}
        noValidate
        sx={{ mb: 3 }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'flex-start' } }}>
          <TextField
            id="order-id-search"
            label="Buscar pedido por ID"
            value={searchId}
            onChange={(event) => {
              setSearchId(event.target.value);
              if (searchError) {
                setSearchError('');
              }
            }}
            error={Boolean(searchError)}
            helperText={searchError || 'Digite um ID inteiro positivo.'}
            slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*' } }}
            sx={{ width: { xs: '100%', sm: 320 } }}
          />
          <MuiButton
            type="submit"
            variant="contained"
            disabled={isSearching}
            startIcon={isSearching ? <CircularProgress color="inherit" size={18} /> : null}
          >
            {isSearching ? 'Buscando' : 'Buscar'}
          </MuiButton>
          <MuiButton type="button" color="inherit" variant="outlined" onClick={handleClearSearch} disabled={isSearching}>
            Limpar
          </MuiButton>
        </Stack>
      </Box>
      {searchResult ? (
        <Box component="section" aria-labelledby="order-search-result-title" sx={{ mb: 3 }}>
          <Typography id="order-search-result-title" variant="h2" component="h2" sx={{ mb: 1.5 }}>
            Resultado da busca
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
              <OrderCard
                order={searchResult}
                updatingStatus={updating?.orderId === searchResult.id ? updating.status : null}
                onStatusChange={handleStatusChange}
              />
            </Grid>
          </Grid>
        </Box>
      ) : null}
      {error ? (
        <Alert
          severity="error"
          action={
            <Button type="button" variant="secondary" onClick={loadOrders}>
              Tentar novamente
            </Button>
          }
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      ) : null}
      {sortedOrders.length === 0 ? (
        <Stack
          spacing={1.5}
          sx={{ minHeight: 280, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}
        >
          <Typography variant="h2" component="h2">
            Nenhum pedido encontrado
          </Typography>
          <Typography color="text.secondary">Crie o primeiro pedido para iniciar o acompanhamento.</Typography>
          <MuiButton component={Link} to="/orders/new" variant="contained">
            Criar pedido
          </MuiButton>
        </Stack>
      ) : (
        <Grid container spacing={2}>
          {sortedOrders.map((order) => (
            <Grid key={order.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <OrderCard
                order={order}
                updatingStatus={updating?.orderId === order.id ? updating.status : null}
                onStatusChange={handleStatusChange}
              />
            </Grid>
          ))}
        </Grid>
      )}
      <ConfirmStatusDialog
        open={Boolean(pendingCancellation)}
        isLoading={Boolean(
          updating && pendingCancellation && updating.orderId === pendingCancellation.id && updating.status === 'CANCELADO',
        )}
        onClose={() => setPendingCancellation(null)}
        onConfirm={() => {
          if (pendingCancellation) {
            void updateStatus(pendingCancellation, 'CANCELADO');
          }
        }}
      />
    </Box>
  );
}

function getErrorStatus(error: unknown) {
  if (!error || typeof error !== 'object' || !('response' in error)) {
    return undefined;
  }

  const response = error.response;

  if (!response || typeof response !== 'object' || !('status' in response)) {
    return undefined;
  }

  return response.status;
}
