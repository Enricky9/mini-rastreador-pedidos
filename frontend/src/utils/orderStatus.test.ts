import { describe, expect, it } from 'vitest';
import { getAllowedNextStatuses } from './orderStatus';

describe('orderStatus', () => {
  it('mapeia as proximas transicoes permitidas', () => {
    expect(getAllowedNextStatuses('RECEBIDO')).toEqual(['EM_PREPARO', 'CANCELADO']);
    expect(getAllowedNextStatuses('EM_PREPARO')).toEqual(['SAIU_PARA_ENTREGA', 'CANCELADO']);
    expect(getAllowedNextStatuses('SAIU_PARA_ENTREGA')).toEqual(['ENTREGUE', 'CANCELADO']);
    expect(getAllowedNextStatuses('ENTREGUE')).toEqual([]);
    expect(getAllowedNextStatuses('CANCELADO')).toEqual([]);
  });
});
