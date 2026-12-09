import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api';
import { basesSession, pendingExchange, submitQuestion, watchQuestion } from '../src/application/bases-session';

afterEach(() => { vi.useRealTimers(); });
const documentId = 'a'.repeat(64);
const answer = { claims: [], requires_review: true };
const session = () => basesSession(crypto.randomUUID());

describe('sesión del asistente independiente de la vista', () => {
  it('no descarta un borrador al revisar más convocatorias que el historial en memoria', () => {
    const id = crypto.randomUUID();
    basesSession(id).draft = 'Borrador que debe conservarse';
    for (let index = 0; index < 25; index++) basesSession(crypto.randomUUID());
    expect(basesSession(id).draft).toBe('Borrador que debe conservarse');
  });
  it('retoma la aceptación demorada después de salir, sin enviar otra pregunta ni borrar el nuevo borrador', async () => {
    vi.useFakeTimers();
    const state = session(); state.draft = 'Primera pregunta';
    let accept!: (value: { id: string; status: 'pending' }) => void;
    const post = vi.fn(() => new Promise<{ id: string; status: 'pending' }>(resolve => { accept = resolve; }));
    const sending = submitQuestion(state, '/bases', documentId, post);
    const firstView = new AbortController();
    const firstRead = vi.fn();
    watchQuestion({ session: state, base: '/bases', signal: firstView.signal, visible: () => true, read: firstRead });
    firstView.abort(); state.draft = 'Mi siguiente consulta';
    accept({ id: '11111111-1111-4111-8111-111111111111', status: 'pending' }); await sending;
    expect(state.draft).toBe('Mi siguiente consulta'); expect(firstRead).not.toHaveBeenCalled();
    const nextView = new AbortController();
    const read = vi.fn(async (id: string) => ({ id, status: 'complete' as const, answer }));
    watchQuestion({ session: state, base: '/bases', signal: nextView.signal, visible: () => true, read });
    await vi.advanceTimersByTimeAsync(0);
    expect(read.mock.calls[0][0]).toBe('11111111-1111-4111-8111-111111111111');
    expect(state.exchanges[0].state).toBe('complete'); expect(post).toHaveBeenCalledTimes(1);
    nextView.abort();
  });
  it('cancela una lectura al ocultar la vista y reanuda el mismo trabajo', async () => {
    vi.useFakeTimers();
    const state = session(); state.draft = 'Pregunta';
    await submitQuestion(state, '/bases', documentId, async () => ({ id: crypto.randomUUID(), status: 'pending' }));
    const id = pendingExchange(state)!.jobId;
    let visible = true;
    const view = new AbortController();
    const read = vi.fn().mockImplementationOnce((_id, signal: AbortSignal) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason));
    })).mockImplementation(async (id: string) => ({ id, status: 'complete', answer }));
    const watcher = watchQuestion({ session: state, base: '/bases', signal: view.signal, visible: () => visible, read });
    await vi.advanceTimersByTimeAsync(0);
    visible = false; watcher.wake(); await vi.advanceTimersByTimeAsync(30000);
    expect(read).toHaveBeenCalledTimes(1); expect(pendingExchange(state)!.jobId).toBe(id);
    visible = true; watcher.wake(); await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(2); expect(state.exchanges[0].state).toBe('complete');
    view.abort();
  });
  it('recupera un envío ambiguo por su identidad sin repetir el POST', async () => {
    vi.useFakeTimers();
    const state = session(); state.draft = '¿Plazo?';
    const post = vi.fn(async () => { throw new ApiError('timeout', 0, 'timeout'); });
    await submitQuestion(state, '/bases', documentId, post);
    const entry = pendingExchange(state)!;
    const view = new AbortController();
    const read = vi.fn(async (id: string) => ({ id, status: 'complete' as const, answer }));
    watchQuestion({ session: state, base: '/bases', signal: view.signal, visible: () => true, read });
    await vi.advanceTimersByTimeAsync(0);
    expect(read.mock.calls[0][0]).toBe(entry.key); expect(post).toHaveBeenCalledTimes(1);
    expect(state.exchanges[0].state).toBe('complete'); view.abort();
  });
  it('conserva el trabajo ante errores de lectura y no declara lista una respuesta ausente', async () => {
    vi.useFakeTimers();
    const state = session(); state.draft = 'Pregunta';
    await submitQuestion(state, '/bases', documentId, async () => ({ id: crypto.randomUUID(), status: 'pending' }));
    const id = pendingExchange(state)!.jobId;
    const view = new AbortController();
    const read = vi.fn().mockRejectedValueOnce(new ApiError('offline', 503))
      .mockResolvedValueOnce({ id, status: 'complete', answer: null });
    watchQuestion({ session: state, base: '/bases', signal: view.signal, visible: () => true, read });
    await vi.advanceTimersByTimeAsync(0);
    expect(pendingExchange(state)!.jobId).toBe(id);
    await vi.advanceTimersByTimeAsync(15000);
    expect(state.exchanges[0].state).toBe('failed'); expect(state.draft).toBe('Pregunta');
    view.abort();
  });
});
