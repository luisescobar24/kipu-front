import { dateTime, escapeHtml as e, money, safeSource } from '../format';
import { recordHref, recordSections, routePaths } from '../application/navigation';
import type { BrowseRoute, RecordSection } from '../application/navigation';
import type { Procurement } from '../types';
import { icon } from '../ui/icons';

const browseLabels: Record<BrowseRoute, string> = {
  opportunities: 'Volver a resultados', commercial: 'Volver al análisis', operations: 'Volver al estado del sistema',
};

export function recordReturnLink(origin: BrowseRoute): string {
  return `<a class="record-back" href="${routePaths[origin]}" data-record-return>${icon('arrow')} ${browseLabels[origin]}</a>`;
}

export function renderRecordPage(record: Procurement, origin: BrowseRoute): string {
  const classification = record.medical_mask ? 'Coincidencia médica' : record.review_mask ? 'Por revisar' : 'Sin coincidencia médica';
  return `${recordReturnLink(origin)}
    <header class="record-header">
      <div class="record-identity"><span class="badge ${record.medical_mask ? 'match' : record.review_mask ? 'review' : 'neutral'}">${classification}</span>
        <h1 tabindex="-1">${e(record.nomenclature)}</h1><p class="record-entity">${e(record.entity)}</p>
      </div>
      <div class="record-actions"><a class="record-official-link" href="${e(safeSource(record.source_url))}" target="_blank" rel="noopener noreferrer">Consultar en SEACE ${icon('external')}</a><details class="record-tools"><summary>Compartir</summary><button class="text-button" data-record-copy>Copiar enlace</button></details></div>
    </header>
    <div class="record-layout">
      <aside class="record-sidebar"><nav class="record-navigation" aria-label="Secciones de la convocatoria">
        ${recordSections.map(s => `<a href="${recordHref(record.id, s.id)}" data-record-section="${s.id}">${s.label}</a>`).join('')}
      </nav><label class="record-mobile-navigation" for="record-section">Sección de la convocatoria<select id="record-section">${recordSections.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}</select></label>
      <p class="record-source-hint">Información de SEACE.<br>Comprueba las condiciones y el cronograma en la fuente oficial.</p></aside>
      <div class="record-content">
        <div data-source-versions></div>
        <section class="record-panel" data-record-panel="general" aria-labelledby="record-general-title">
          <div class="record-panel-heading"><h2 id="record-general-title" tabindex="-1">Información general</h2><p>Los datos principales de esta publicación.</p></div>
          <h3>Objeto de la contratación</h3><p class="record-description">${e(record.description)}</p>
          <dl class="record-facts"><div><dt>Publicado en SEACE</dt><dd>${e(dateTime(record.published_at))}</dd></div><div><dt>Monto informado</dt><dd>${e(money(record.amount, record.currency))}${record.amount ? `<span>${e(record.currency)}</span>` : ''}</dd></div><div><dt>Tipo de contratación</dt><dd>${e(record.object)} · ${record.year || 'Año no informado'}</dd></div><div><dt>Conjunto de datos</dt><dd>${record.dataset === 'historico' ? 'Proceso consolidado histórico' : 'Publicación reciente'}</dd></div></dl>
          <div class="record-general-next"><div><h3>Revisa las condiciones de participación</h3><p>Consulta el resumen y ubica cada referencia en las bases del procedimiento.</p></div><a class="button outline" href="${recordHref(record.id, 'resumen')}" data-record-section="resumen">Ver resumen ejecutivo ${icon('arrow')}</a></div>
          <details class="record-classification"><summary>Palabras y categorías identificadas</summary><div class="keywords">${record.evidence.length ? record.evidence.map(item => `<span>${e(item)}</span>`).join('') : '<p class="quiet">Sin coincidencias en el diccionario.</p>'}</div><p class="quiet">Las coincidencias del diccionario ayudan a encontrar publicaciones; no confirman su adecuación a tu empresa.</p></details>
          <details class="record-source-help"><summary>Cómo ubicar esta convocatoria en SEACE</summary><p>Si el enlace abre el buscador, utiliza la nomenclatura <strong>${e(record.nomenclature)}</strong>.</p><button type="button" class="text-button" data-record-name>Copiar nomenclatura</button></details>
          <section class="procedure-overview" data-procedure-scope="all"></section>
        </section>
        <section class="record-panel" data-record-panel="resumen" aria-label="Resumen ejecutivo" hidden><div data-bases-summary-pane></div><section class="procedure-overview" data-procedure-scope="review"></section></section>
        <section class="record-panel" data-record-panel="documentos" aria-label="Bases y documentos" hidden><div data-bases-reader-pane></div><section class="procedure-overview" data-procedure-scope="documents"></section></section>
        <section class="record-panel" data-record-panel="asistente" aria-label="Consultar las bases" hidden><div data-bases-chat-pane></div></section>
        <section class="record-panel" data-record-panel="oferta" aria-label="Revisar mi oferta" hidden><div data-offer-review></div></section>
        <section class="record-panel" data-record-panel="analisis" aria-label="Análisis comercial de esta convocatoria" hidden><div class="record-panel-heading"><h2 tabindex="-1">Análisis comercial</h2><p>Antecedentes, proveedores y precios observados para investigar esta oportunidad.</p></div><div data-record-intelligence class="intelligence-view"><p class="quiet" role="status">Consultando el expediente almacenado…</p></div></section>
      </div>
    </div>`;
}

export function selectRecordSection(root: HTMLElement, section: RecordSection): void {
  root.querySelectorAll<HTMLElement>('[data-record-panel]').forEach(panel => { panel.hidden = panel.dataset.recordPanel !== section; });
  root.querySelectorAll<HTMLAnchorElement>('[data-record-section]').forEach(link => {
    if (link.dataset.recordSection === section) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  root.querySelector<HTMLSelectElement>('#record-section')!.value = section;
}
