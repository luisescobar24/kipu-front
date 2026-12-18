import { dateTime, escapeHtml as e, money, number } from '../format';
import { completionPercent, recentHeartbeat } from '../domain/coverage';
import type { CollectorStatus, CommercialOverview, IntelligenceStatus } from '../types';

const families: Record<string, string> = {
  jeringa_hipodermica: 'Jeringas hipodérmicas', equipo_infusion: 'Equipos de infusión', resina_fotocurado: 'Resinas de fotocurado', jeringa_perfusora: 'Jeringas perfusoras',
};
const kinds: Record<string, string> = { bid: 'Ofertas', award: 'Adjudicaciones', contract: 'Contratos' };
const empty = (text: string) => `<p class="empty-inline">${e(text)}</p>`;
export function sourceIssue(code: string): string {
  const messages: Record<string, string> = {
    source_limit: 'SEACE limitó temporalmente las consultas. El servicio conserva la información leída y reintentará respetando la espera del portal.',
    source_blocked: 'SEACE rechazó temporalmente la consulta. El servicio conserva la última lectura y volverá a intentar el acceso.',
    seace_validacion_requerida: 'SEACE está rechazando la validación del buscador. Las consultas se han pausado y los últimos datos guardados se conservan.',
    not_found: 'El expediente no pudo localizarse en SEACE. Confirma su nomenclatura en la fuente; la tarea permanece pendiente de reintento.',
    entidad_no_encontrada: 'La entidad no pudo localizarse en el buscador de SEACE. Confirma la nomenclatura en la fuente; la consulta se reintentará.',
    PoolTimeout: 'La conexión con la base de datos tardó más de lo esperado. El servicio volverá a intentar la consulta.',
    TimeoutError: 'La fuente tardó más de lo esperado en responder. El servicio conserva la lectura anterior y volverá a intentarlo.',
    interrupted: 'La lectura se interrumpió. La tarea quedó pendiente para retomarse automáticamente.',
  };
  return messages[code] || 'La última consulta no se completó. El servicio conserva la información anterior y volverá a intentarlo; revisa la última lectura correcta.';
}
const recordButton = (recordId: string | null, label: string) => recordId
  ? `<button class="record-link" data-record="${e(recordId)}">${e(label)}</button>` : `<strong>${e(label)}</strong>`;

export function renderCommercial(data: CommercialOverview): string {
  const recent = data.recent_processes.map(item => `<li class="commercial-process">
    <div>${recordButton(item.record_id, item.nomenclature)}<span class="process-entity">${e(item.entity)}</span>
    <p>${e(item.description)}</p></div><div class="process-signals">${item.analysis_ready ? `<span>${number(item.suppliers_ranked)} empresas con antecedentes</span>
    <span>${item.price_references == null ? 'Referencias de precio: información no disponible' : `${number(item.price_references)} referencias de precio`}</span>${item.suppliers_to_review ? `<span>${number(item.suppliers_to_review)} empresas por verificar</span>` : ''}` : '<span>Antecedentes en preparación</span>'}<time>${e(dateTime(item.observed_at))}</time></div></li>`).join('');
  const suppliers = data.suppliers.map(item => `<li><div><strong>${e(item.name)}</strong><span>${item.ruc ? `RUC ${e(item.ruc)}` : item.consortium ? 'Consorcio' : 'RUC no publicado'}</span></div>
    <p>${number(item.bid_processes)} procesos con ofertas · ${number(item.award_processes)} con adjudicación · ${number(item.contract_processes)} con contrato</p></li>`).join('');
  const prices = data.price_references.slice(0, 6).map(item => `<li class="commercial-price"><div class="price-heading"><span class="badge neutral">${e(kinds[item.price.kind] || item.price.kind)}</span>${recordButton(item.record_id, item.nomenclature)}</div>
    <h3>${e(item.description)}</h3><dl><div><dt>Promedio por ${e(item.price.unit)}</dt><dd>${e(money(item.price.mean_unit_price ?? null, item.price.currency))}</dd></div>
    <div><dt>Total para su cantidad</dt><dd>${e(money(item.price.mean_reference_total ?? null, item.price.currency))}</dd></div></dl>
    <p>${number(item.price.process_count)} procesos · mediana ${e(money(item.price.median_unit_price, item.price.currency))} por ${e(item.price.unit)}.</p>
    ${item.price.status === 'limited_sample' ? '<p class="sample-note">Muestra limitada: menos de tres procesos.</p>' : ''}</li>`).join('');
  return `<dl class="dashboard-metrics" aria-label="Cobertura comercial"><div><dt>Procesos analizados</dt><dd>${number(data.counts.processes)}</dd></div><div><dt>Proveedores observados</dt><dd>${number(data.counts.suppliers)}</dd></div><div><dt>Referencias de precio</dt><dd>${number(data.counts.price_references)}</dd></div></dl>
    <p class="scope-note">Familias piloto · procesos publicados en los últimos tres años. Los importes se comparan por producto, unidad y moneda.</p>
    <div class="commercial-grid"><section class="data-panel"><div class="panel-title"><h2>Expedientes con antecedentes</h2><a href="#/oportunidades">Buscar convocatorias</a></div>
    ${recent ? `<ul class="commercial-processes">${recent}</ul>` : empty('Los expedientes aparecerán aquí a medida que termine su enriquecimiento.')}</section>
    <aside class="data-panel"><h2>Familias del análisis</h2><ul class="family-list">${data.families.map(f => `<li><strong>${e(families[f.family] || f.family)}</strong><span>${number(f.processes)} procesos · ${number(f.complete_bidder_lists)} listas completas de postores</span></li>`).join('')}</ul>
    <p class="quiet">Una convocatoria nueva incorpora sus antecedentes al terminar la lectura del expediente. La ficha informa cuando esa lectura sigue pendiente.</p></aside></div>
    <section class="data-panel section-gap"><div class="panel-title"><h2>Referencias históricas de precio</h2><span>Por ítem y tipo de importe</span></div>
    ${prices ? `<ul class="commercial-prices">${prices}</ul>` : empty('Todavía no hay productos con especificaciones e importes compatibles para calcular referencias.')}<p class="quiet">Son valores nominales observados. Revisa tus costos, margen y condiciones antes de definir una oferta.</p></section>
    <section class="data-panel section-gap"><h2>Proveedores con actividad observada</h2>${suppliers ? `<ul class="observed-suppliers">${suppliers}</ul>` : empty('Los proveedores aparecerán cuando la fuente publique ofertas, adjudicaciones o contratos vinculados a los ítems piloto.')}
    <p class="quiet">Actividad documentada en el corpus disponible. Las probabilidades de participación requieren un modelo validado.</p></section>`;
}

export function renderOperations(data: { collector: CollectorStatus; intelligence: IntelligenceStatus }): string {
  const { collector, intelligence: intel } = data;
  const online = !!intel.runtime.enabled && recentHeartbeat(intel.runtime.heartbeat);
  const paused=collector.source_access;
  const collectionIssue=collector.runtime.last_cycle_ok===false || Object.values(collector.objects).some(s=>!!s.ultimo_error);
  const collectionLabel=!collector.worker_online ? 'Sin actividad reciente' : paused ? 'Consultas pausadas' : collectionIssue ? 'Con incidencias' : 'Activo';
  const intelligenceLabel=!online ? 'Sin actividad reciente' : paused ? 'Consultas pausadas' : intel.runtime.last_error ? 'Con incidencias' : 'Activo';
  const progress = completionPercent(intel.enriched, intel.processes);
  const jobs: Record<string, string> = { pending: 'Pendientes', running: 'En lectura', retry: 'En reintento', complete: 'Completados' };
  const rows = Object.entries(collector.objects).map(([object, state]) => `<tr><th scope="row">${e(object)}</th><td>${e(dateTime(state.ultima_exitosa))}</td><td>${e(state.desde_revisado || 'Sin fecha')}<span>al ${e(state.hasta_revisado || 'Sin fecha')}</span></td><td>${state.ultimo_error ? `<span class="badge review">Con incidencia</span><p>${e(sourceIssue(state.ultimo_error))}</p>` : state.ultima_exitosa ? '<span class="badge match">Lectura registrada</span>' : '<span class="badge neutral">Sin lectura registrada</span>'}</td></tr>`).join('');
  return `<div class="service-grid"><section class="data-panel service-panel"><div class="panel-title"><h2>Captura de publicaciones</h2><span class="badge ${collector.worker_online && !paused && !collectionIssue ? 'match' : 'review'}">${collectionLabel}</span></div>
    ${!collector.worker_online ? '<p class="field-error" role="status">Sin señal reciente del recolector. Si el equipo está apagado, no se capturan novedades. Revisa la última lectura por objeto y confirma los plazos en SEACE.</p>' : ''}
    <p>Intervalo objetivo de ${number(collector.interval_seconds)} segundos.</p><dl class="service-facts"><div><dt>Último latido</dt><dd>${e(dateTime(collector.runtime.heartbeat))}</dd></div><div><dt>Duración del último ciclo</dt><dd>${collector.runtime.last_cycle_seconds != null ? `${number(collector.runtime.last_cycle_seconds)} segundos` : 'Sin registro'}</dd></div></dl>
    ${paused ? `<p class="field-error" role="status">${e(sourceIssue(paused.code))} Próximo intento: <time datetime="${e(paused.until)}">${e(dateTime(paused.until))}</time>.</p>` : ''}<p class="quiet">${e(collector.note)}</p></section><section class="data-panel service-panel"><div class="panel-title"><h2>Enriquecimiento de expedientes</h2><span class="badge ${online && !paused && !intel.runtime.last_error ? 'match' : 'review'}">${intelligenceLabel}</span></div>
    <p>${number(intel.enriched)} de ${number(intel.processes)} expedientes con lectura almacenada.</p>${progress !== null ? `<progress max="100" value="${progress}" aria-label="Expedientes enriquecidos">${progress}%</progress>` : ''}
    <dl class="service-facts"><div><dt>Listas completas de postores</dt><dd>${number(intel.complete_bidder_lists)}</dd></div><div><dt>Último latido</dt><dd>${e(dateTime(intel.runtime.heartbeat))}</dd></div></dl>
    ${intel.runtime.last_error ? `<p class="field-error">${e(sourceIssue(intel.runtime.last_error))}</p>` : ''}</section></div>
    <section class="data-panel section-gap"><h2>Cola de enriquecimiento</h2><dl class="queue-counts">${Object.entries(jobs).map(([key, label]) => `<div><dt>${label}</dt><dd>${number(intel.jobs[key] ?? 0)}</dd></div>`).join('')}</dl><p class="quiet">Las publicaciones nuevas tienen prioridad frente a la carga histórica. Los reintentos conservan su espera y la evidencia ya leída.</p></section>
    <section class="data-panel section-gap"><h2>Últimas lecturas por objeto</h2><div class="table-scroll"><table class="operations-table"><thead><tr><th>Objeto</th><th>Última lectura correcta</th><th>Período revisado</th><th>Estado</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section class="data-panel section-gap"><h2>Datos y alcance del análisis</h2><dl class="service-facts"><div><dt>Tamaño de la base</dt><dd>${number(intel.database_bytes / 1048576)} MB${intel.database_limit_bytes ? ` de ${number(intel.database_limit_bytes / 1048576)} MB configurados` : ''}</dd></div><div><dt>Probabilidades de participación</dt><dd>${intel.probabilities.status === 'calibrated' || intel.probabilities.status === 'validated' ? 'Modelo validado disponible' : 'Validación pendiente'}</dd></div></dl>${intel.database_size_observed_at ? `<p class="quiet">Tamaño medido: ${e(dateTime(intel.database_size_observed_at))}.</p>` : ''}<p class="quiet">${e(intel.probabilities.reason || 'El alcance de las probabilidades depende de la validación y de la vigencia del modelo.')}</p></section>`;
}
