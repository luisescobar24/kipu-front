import { queryParams } from './format';
import type { Filters } from './types';
import { ContractError, parseContract, type ApiContract } from './contracts';

const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim() || '';
export const API_BASE = configuredUrl.replace(/\/+$/, '');
// El primer acceso a una instancia gratuita puede requerir que el servidor arranque.
const REQUEST_TIMEOUT_MS = 90000;
export class ApiError extends Error {
  constructor(message: string, public status = 0,
    public kind: 'http' | 'network' | 'timeout' | 'contract' | 'configuration' = 'http',
    public retryAfterSeconds: number | null = null) { super(message); }
}
export function configurationError(): string | null {
  if (!API_BASE) return 'La conexión con las convocatorias está en preparación. Las búsquedas estarán disponibles al completar la conexión con el servidor.';
  try {
    const url = new URL(API_BASE);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error();
    if (location.protocol === 'https:' && url.protocol !== 'https:') return 'La conexión con los datos debe usar HTTPS.';
    return null;
  } catch { return 'La configuración de conexión no es válida.'; }
}
function retryAfter(value: string | null): number | null {
  if (!value) return null;
  const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(seconds) ? Math.min(86400, Math.max(0, Math.ceil(seconds))) : null;
}

export const validChatReference = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value);

async function responseFor(path: string, signal?: AbortSignal, body?: unknown, accept = 'application/json', reference?: string): Promise<{ response: Response; timeout: AbortSignal }> {
  const error = configurationError();
  if (error) throw new ApiError(error, 0, 'configuration');
  const timeout = AbortSignal.timeout(body === undefined ? REQUEST_TIMEOUT_MS : 30000);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'omit', redirect: 'error',
      method: body === undefined ? 'GET' : 'POST',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: accept, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(reference ? { Authorization: 'Bearer ' + reference } : {}) },
      ...(reference ? { cache: 'no-store' } : {}),
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) throw new ApiError('La consulta tardó más de lo esperado. Vuelve a intentar.', 0, 'timeout');
    throw new ApiError('No pudimos conectar con los datos. Comprueba tu conexión y vuelve a intentar.', 0, 'network');
  }
  if (!response.ok) {
    const value: unknown = await response.json().catch(() => null);
    if (signal?.aborted) throw signal.reason;
    if (timeout.aborted) throw new ApiError('La consulta tardó más de lo esperado. Vuelve a intentar.', response.status, 'timeout', retryAfter(response.headers.get('Retry-After')));
    const detail = value && typeof value === 'object' && 'detail' in value ? value.detail : null;
    const message = typeof detail === 'string' ? detail.slice(0, 1200)
      : response.status === 422 ? 'Revisa los filtros o los datos enviados.' : `No se pudo completar la consulta (${response.status}).`;
    throw new ApiError(message, response.status, 'http', retryAfter(response.headers.get('Retry-After')));
  }
  return { response, timeout };
}

async function requestJson<K extends keyof ApiContract>(kind: K, path: string, signal?: AbortSignal, body?: unknown, reference?: string): Promise<ApiContract[K]> {
  const { response, timeout } = await responseFor(path, signal, body, undefined, reference);
  try {
    if (!/application\/(?:[\w.+-]+\+)?json\b/i.test(response.headers.get('Content-Type') || '')) throw new ContractError();
    const value: unknown = await response.json();
    if (signal?.aborted) throw signal.reason;
    return parseContract(kind, value);
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) throw new ApiError('La consulta tardó más de lo esperado. Vuelve a intentar.', 0, 'timeout');
    throw new ApiError(error instanceof ContractError ? error.message : 'La API devolvió una respuesta que no pudimos leer.', response.status, 'contract');
  }
}

export function api<K extends keyof ApiContract>(kind: K, path: string, signal?: AbortSignal): Promise<ApiContract[K]> {
  return requestJson(kind, path, signal);
}

// These two references grant access to anonymous chat data. Never append them
// to a URL, including when a proxy refuses or drops the Authorization header.
export function readChat<K extends 'conversation' | 'answer'>(kind: K, path: string, reference: string, signal: AbortSignal): Promise<ApiContract[K]> {
  const validPath = kind === 'answer'
    ? /^\/api\/v1\/records\/[^/?#]+\/bases\/chat\/result$/
    : /^\/api\/v1\/records\/[^/?#]+\/bases\/conversations\/current\?document_id=[a-f0-9]{64}(?:&version_id=[a-f0-9]{64})?$/;
  if (!validPath.test(path) || !validChatReference(reference)) {
    return Promise.reject(new ApiError('La referencia de consulta no es válida.', 0, 'contract'));
  }
  return requestJson(kind, path, signal, undefined, reference);
}

export async function listingRevision(signal: AbortSignal): Promise<string | null> {
  const response = await fetch(`${API_BASE}/api/v1/records`, {
    credentials: 'omit', redirect: 'error', method: 'HEAD', cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  });
  if ([404, 405, 501].includes(response.status)) return null;
  if (!response.ok) throw new ApiError('No pudimos comprobar las novedades.', response.status,
    'http', retryAfter(response.headers.get('Retry-After')));
  const token = response.headers.get('X-Listing-Revision');
  return token && /^[a-f0-9]{32}$/.test(token) ? token : null;
}

export function postQuestion(path: string, body: ApiContract['question_request'], signal: AbortSignal): Promise<ApiContract['question']> {
  try { parseContract('question_request', body); }
  catch { return Promise.reject(new ApiError('Revisa la pregunta y los datos enviados.', 0, 'contract')); }
  // A question is sent once. A timeout or 429 never triggers an automatic POST retry.
  return requestJson('question', path, signal, body);
}
export async function downloadCsv(filters: Filters): Promise<void> {
  const { response, timeout } = await responseFor(`/api/v1/records/export.csv?${queryParams(filters)}`, undefined, undefined, 'text/csv');
  if (!/^text\/csv\b/i.test(response.headers.get('Content-Type') || '')) throw new ApiError('La API no devolvió un archivo CSV válido.', response.status, 'contract');
  let file: Blob;
  try { file = await response.blob(); }
  catch { throw new ApiError(timeout.aborted ? 'La descarga tardó más de lo esperado. Vuelve a intentar.' : 'No pudimos completar la descarga. Vuelve a intentar.', 0, timeout.aborted ? 'timeout' : 'network'); }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url; link.download = `kipu-${filters.dataset}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
