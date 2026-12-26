import { dateTime, escapeHtml as e, safeSource } from '../format';

export function continuityMarkup(input: unknown): string {
  const { captured_at, items } = (input ?? {}) as Record<string, unknown>;
  if (typeof captured_at !== 'string' || !Number.isFinite(Date.parse(captured_at)) ||
      Date.parse(captured_at) > Date.now() + 60000 || !Array.isArray(items) || !items.length || items.length > 20) {
    throw Error('Copia inválida');
  }
  const rows = items.map(row => {
    if (!row || row.medical !== true || !['recientes','historico'].includes(row.dataset) ||
        ![row.entity,row.nomenclature,row.description,row.source_url,row.published_at]
          .every(v => typeof v === 'string' && v.trim() && v.length <= 5000) ||
        !Number.isFinite(Date.parse(row.published_at))) throw Error('Registro inválido');
    return `<li><strong>${e(row.nomenclature)}</strong> · ${e(row.entity)}
      <p>${e(row.description)}</p><span>${row.dataset === 'recientes' ? 'SEACE' : 'Histórico'} · ${e(dateTime(row.published_at))}</span>
      <a target="_blank" rel="noopener noreferrer" href="${e(safeSource(row.source_url))}">Consultar fuente oficial</a></li>`;
  });
  return `<h3>Última lista médica guardada</h3>
    <p>Copia del ${e(dateTime(captured_at))} (Lima). Selección parcial sin los filtros de tu búsqueda.
    Confirma vigencia y plazos en SEACE.</p><ul>${rows.join('')}</ul>`;
}

export async function showContinuity(root: HTMLElement, signal: AbortSignal) {
  let markup: string;
  try {
    const result = await fetch(`${import.meta.env.BASE_URL}continuidad.json`, {
      credentials: 'omit', redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]), cache: 'no-cache',
    });
    if (!result.ok) throw Error();
    markup = continuityMarkup(await result.json());
  } catch {
    markup = `<p>La lista guardada no está disponible. <a href="${safeSource('')}" target="_blank" rel="noopener noreferrer">Buscar directamente en SEACE</a></p>`;
  }
  if (signal.aborted) return;
  root.innerHTML = markup;
  root.hidden = false;
}
