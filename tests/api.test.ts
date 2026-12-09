import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
  vi.stubGlobal('location', { protocol: 'https:' });
  vi.resetModules();
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

describe('contrato y recuperación del cliente HTTP', () => {
  it('rechaza un JSON exitoso con una estructura incompatible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ text: 42 })));
    const { api } = await import('../src/api');
    await expect(api('page', '/page')).rejects.toMatchObject({ status: 200, kind: 'contract' });
  });
  it.each([
    new Response('<html>gateway</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
    new Response('{broken', { status: 200, headers: { 'Content-Type': 'application/json' } }),
  ])('normaliza HTML o JSON inválido sin mostrar su cuerpo', async response => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const { api } = await import('../src/api');
    await expect(api('page', '/page')).rejects.toMatchObject({ kind: 'contract' });
  });
  it('mantiene null como desconocido y acepta una respuesta válida', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ text: 'Texto completo', name: null })));
    const { api } = await import('../src/api');
    expect(await api('page', '/page')).toEqual({ text: 'Texto completo', name: null });
  });
  it('conserva el estado 503 aunque la respuesta sea HTML', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private gateway error', { status: 503 })));
    const { api } = await import('../src/api');
    await expect(api('page', '/page')).rejects.toMatchObject({ status: 503, kind: 'http', message: 'No se pudo completar la consulta (503).' });
  });
  it('respeta 429 y Retry-After sin duplicar la pregunta', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ detail: 'Cola ocupada' }, { status: 429, headers: { 'Retry-After': '120' } }));
    vi.stubGlobal('fetch', fetch);
    const { postQuestion } = await import('../src/api');
    await expect(postQuestion('/chat', { document_id: 'a'.repeat(64), question: '¿Plazo?', history: [] }, new AbortController().signal))
      .rejects.toMatchObject({ status: 429, retryAfterSeconds: 120 });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('rechaza una pregunta que supera el contrato antes de enviarla', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    const { postQuestion } = await import('../src/api');
    await expect(postQuestion('/chat', { document_id: 'a'.repeat(64), question: 'x'.repeat(1201), history: [] }, new AbortController().signal))
      .rejects.toMatchObject({ kind: 'contract' });
    expect(fetch).not.toHaveBeenCalled();
  });
  it('distingue una cancelación del usuario de un error de red', async () => {
    const controller = new AbortController();
    controller.abort();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(controller.signal.reason));
    const { api } = await import('../src/api');
    await expect(api('page', '/page', controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  });
  it('distingue el tiempo de espera sin reenviar un POST', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort(new DOMException('timeout', 'TimeoutError')));
    const fetch = vi.fn().mockRejectedValue(new DOMException('timeout', 'TimeoutError'));
    vi.stubGlobal('fetch', fetch);
    const { postQuestion } = await import('../src/api');
    await expect(postQuestion('/chat', { document_id: 'a'.repeat(64), question: '¿Plazo?', history: [] }, new AbortController().signal))
      .rejects.toMatchObject({ kind: 'timeout' });
    expect(fetch).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });
  it('también reconoce un timeout mientras recibe el cuerpo JSON', async () => {
    const controller = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    const response = Response.json({ text: 'incompleto' });
    response.json = async () => { controller.abort(new DOMException('timeout', 'TimeoutError')); throw controller.signal.reason; };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const { api } = await import('../src/api');
    await expect(api('page', '/page')).rejects.toMatchObject({ kind: 'timeout' });
  });
  it('distingue el timeout al leer el cuerpo de un error HTTP', async () => {
    const controller = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    const response = Response.json({ detail: 'sin completar' }, { status: 503 });
    response.json = async () => { controller.abort(new DOMException('timeout', 'TimeoutError')); throw controller.signal.reason; };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const { api } = await import('../src/api');
    await expect(api('page', '/page')).rejects.toMatchObject({ status: 503, kind: 'timeout' });
  });
  it('rechaza HTML en una descarga CSV sin iniciar una descarga inválida', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>gateway</html>', { headers: { 'Content-Type': 'text/html' } })));
    const { downloadCsv } = await import('../src/api');
    const { DEFAULT_FILTERS } = await import('../src/format');
    await expect(downloadCsv(DEFAULT_FILTERS)).rejects.toMatchObject({ status: 200, kind: 'contract' });
  });
});
