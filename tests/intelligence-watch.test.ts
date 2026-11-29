import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchIntelligence } from '../src/application/intelligence-watch';
import { intelligence } from '../e2e/fixtures/intelligence';
import type { IntelligenceResponse } from '../src/intelligence';

describe('antecedentes de una ficha recién publicada', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renueva un expediente pendiente y deja de consultar cuando su análisis está listo', async () => {
    const controller = new AbortController();
    const load = vi.fn().mockResolvedValueOnce({ status: 'pending', process: null }).mockResolvedValue(intelligence);
    const onResult = vi.fn();
    watchIntelligence({ load, onResult, onError: vi.fn(), signal: controller.signal });
    await vi.advanceTimersByTimeAsync(0);
    expect(onResult).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(15000);
    expect(onResult).toHaveBeenCalledWith(intelligence);
    await vi.advanceTimersByTimeAsync(60000);
    expect(load).toHaveBeenCalledTimes(2);
    controller.abort();
  });

  it('descarta la respuesta y los temporizadores si la persona cierra la ficha', async () => {
    const controller = new AbortController();
    let resolve!: (value: IntelligenceResponse) => void;
    const load = vi.fn(() => new Promise<IntelligenceResponse>(done => { resolve = done; }));
    const onResult = vi.fn();
    watchIntelligence({ load, onResult, onError: vi.fn(), signal: controller.signal });
    controller.abort();
    resolve(intelligence);
    await vi.advanceTimersByTimeAsync(60000);
    expect(onResult).not.toHaveBeenCalled();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('aplaza las lecturas con la pestaña oculta y recupera una falla sin solapar consultas', async () => {
    const controller = new AbortController();
    let visible = false;
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(intelligence);
    const onError = vi.fn();
    watchIntelligence({ load, onResult: vi.fn(), onError, signal: controller.signal, visible: () => visible });
    await vi.advanceTimersByTimeAsync(15000);
    expect(load).not.toHaveBeenCalled();
    visible = true;
    await vi.advanceTimersByTimeAsync(15000);
    expect(onError).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(15000);
    expect(load).toHaveBeenCalledTimes(2);
    controller.abort();
  });
});
