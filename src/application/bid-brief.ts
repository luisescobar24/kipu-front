import { api } from '../api';
import { basesSession,versionQuery } from './bases-session';
import { escapeHtml as e } from '../format';
import { readOfferReview, saveOfferReview } from '../domain/offer-review';
import { finalChecks, renderBidBrief } from '../views/bid-brief';
import type { BidBrief } from '../views/bid-brief';

export function bidBrief(root: HTMLElement, recordId: string, signal: AbortSignal,
  openCitation: (documentId: string, page: number) => void, ready: (structured: boolean) => void) {
  let selected = '', loaded = '', request: AbortController | null = null;
  let report: BidBrief | null = null;
  let checked = new Set<string>();
  const visible = () => !document.hidden && !root.closest('[hidden]');
  const load = async (force = false) => {
    if (signal.aborted || !selected || !visible() || !force && (request || loaded === selected)) return;
    request?.abort();
    const active = new AbortController(); request = active;
    loaded = '';
    const documentId = selected;
    root.innerHTML = '<p class="quiet" role="status">Leyendo condiciones, documentos y factores de evaluación…</p>';
    try {
      const value = await api('bid_brief', `/api/v1/records/${encodeURIComponent(recordId)}/bases/brief?document_id=${encodeURIComponent(documentId)}${versionQuery(basesSession(recordId),true)}`, AbortSignal.any([signal, active.signal]));
      if (signal.aborted || active.signal.aborted || selected !== documentId) return;
      if (value.record_id !== recordId || value.document_id !== documentId) throw Error('El análisis no corresponde a la versión seleccionada. Vuelve a actualizar.');
      const version = basesSession(recordId).versionId;
      if (version && value.source_version_id && value.source_version_id !== version)
        throw Error('La versión del análisis ha cambiado. Actualiza la lectura.');
      report = value; loaded = documentId;
      const ids = [...value.requirements.map(item => item.id), ...finalChecks.map(item => item.id)];
      let saved = { checked: new Set<string>(), changed: false };
      try { saved = readOfferReview(localStorage, recordId, documentId, value.fingerprint, ids); } catch { /* Reading remains available without local persistence. */ }
      checked = saved.checked;
      root.innerHTML = renderBidBrief(value, checked, saved.changed);
      ready(value.fields.some(item => item.status === 'observed'));
    } catch (error) {
      if (signal.aborted || active.signal.aborted) return;
      loaded = ''; report = null;
      root.innerHTML = `<div class="bid-brief-error" role="status"><h3>Análisis para la oferta pendiente</h3><p>${e(error instanceof Error ? error.message : 'No se pudo leer el análisis. Conservamos los extractos disponibles.')}</p><button class="button outline" type="button" data-brief-refresh>Reintentar análisis</button></div>`;
      ready(false);
    } finally { if (request === active) request = null; }
  };
  root.addEventListener('click', event => {
    const target = event.target as Element;
    if (target.closest('[data-brief-refresh]')) void load(true);
    const citation = target.closest<HTMLButtonElement>('[data-brief-document]');
    if (citation) {
      const page = Number(citation.dataset.briefPage);
      if (Number.isInteger(page) && page > 0) openCitation(citation.dataset.briefDocument!, page);
    }
  }, { signal });
  root.addEventListener('change', event => {
    const input = (event.target as Element).closest<HTMLInputElement>('[data-brief-check]');
    if (!input || !report) return;
    const id = input.dataset.briefCheck!;
    if (input.checked) checked.add(id); else checked.delete(id);
    const allowed = [...report.requirements.map(item => item.id), ...finalChecks.map(item => item.id)];
    const reviewed = allowed.filter(item => checked.has(item)).length;
    root.querySelector('[data-brief-progress]')!.textContent = `Revisados por ti: ${reviewed} de ${allowed.length}.`;
    let saved = false;
    try { saved = saveOfferReview(localStorage, recordId, selected, report.fingerprint, checked); } catch { /* Keep current-session checks. */ }
    root.querySelector('[data-brief-save]')!.textContent = saved ? 'Revisión personal guardada en este navegador para esta versión.' : 'La revisión se conserva en esta pantalla; el navegador no permitió guardarla.';
  }, { signal });
  const wake = () => {
    if (document.hidden) { request?.abort(); request = null; }
    else void load();
  };
  document.addEventListener('kipu:visibility', wake, { signal });
  document.addEventListener('visibilitychange', wake, { signal });
  signal.addEventListener('abort', () => request?.abort(), { once: true });
  return {
    select(documentId: string) {
      if (documentId !== selected) { request?.abort(); request = null; selected = documentId; loaded = ''; report = null; }
      void load();
    },
    refresh() { void load(true); },
  };
}
