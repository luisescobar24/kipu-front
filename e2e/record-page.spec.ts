import { expect, test, type Page } from '@playwright/test';
import { intelligence } from './fixtures/intelligence';
import { type RecordSection } from '../src/application/navigation';

const record = { id: 'test-record', dataset: 'recientes', entity: 'HOSPITAL DE PRUEBA',
  nomenclature: 'LP-1-2026-TEST', description: 'Adquisición de jeringas descartables para uso médico.',
  year: 2026, published_at: '2026-12-03T10:00:00-05:00', object: 'Bien', amount: null, currency: 'PEN',
  medical_mask: 1, review_mask: 0, evidence: ['Jeringas'], source_url: 'https://prod2.seace.gob.pe/seacebus-uiwd-pub/buscadorPublico/buscadorPublico.xhtml', source_id: null, version: '3', first_seen: null };
const primary = 'a'.repeat(64), annex = 'b'.repeat(64);
const longQuote = 'Texto documental de prueba para comprobar la expansión de una cita extensa. '.repeat(15);
const answer = { requires_review: true, claims: [
  { text: 'Plazos', quote: 'La entrega se realiza en diez días calendario.', document_id: annex, name: 'Anexo de entrega.pdf', kind: 'pdf', page: 2 },
  { text: 'Detalle documental de prueba', quote: longQuote, document_id: primary, name: 'Bases administrativas.pdf', kind: 'pdf', page: 1 },
] };
const overview = { status: 'available', chat_online: true, documents: [
  { id: primary, name: 'Bases administrativas.pdf', kind: 'pdf', page_count: 3, unreadable: [], summary: answer, summary_error: null, original_available: false },
  { id: annex, name: 'Anexo de entrega.pdf', kind: 'pdf', page_count: 2, unreadable: [], summary: null, summary_error: null, original_available: false },
] };

import { openRecordView as section } from './record-navigation';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/**', route => {
    const url = new URL(route.request().url());
    let body: unknown;
    if (url.pathname.endsWith('/metadata')) body = { dictionary: { version: 'test', categorias: [], nota: '' }, years: [2026], objects: ['Bien'], coverage: {}, notes: [] };
    else if (url.pathname.endsWith('/collector/status')) body = { worker_online: false, runtime: {}, objects: {}, interval_seconds: 60, mode: 'consulta_periodica', note: '' };
    else if (url.pathname.endsWith('/summary')) body = { total: 1, entities: 1, medical: 1, review: 0, first_publication: record.published_at, last_publication: record.published_at, amounts: [], top_entities: [], series: [], dataset: 'recientes', unit: 'publicaciones' };
    else if (url.pathname.endsWith('/records/test-record')) body = record;
    else if (url.pathname.endsWith('/intelligence')) body = intelligence;
    else if (url.pathname.endsWith('/bases')) body = overview;
    else if (url.pathname.includes('/pages/')) body = { text: `Texto ${url.pathname.includes(annex) ? 'del anexo' : 'de las bases'} en la página ${url.pathname.split('/').at(-1)}.` };
    else body = { items: [record], total: 1, page: 1, page_size: 20, unit: 'publicaciones' };
    return route.fulfill({ json: body });
  });
});

test('el enlace directo conserva el cierre observado cuando no hay bases legibles', async ({page}) => {
  await page.route('**/api/v1/records/test-record', route => route.fulfill({json:{...record,
    schedule_observed_at:'2026-12-17T16:00:00Z', submission_deadline:'2026-12-25T03:45:00Z'}}));
  await page.route('**/api/v1/records/test-record/bases', route => route.fulfill({json:{status:'pending', documents:[], chat_online:false}}));
  await page.goto('/#/convocatoria/test-record/general');
  await expect(page.locator('[data-bases-summary-pane] .bases-empty')).toBeVisible();
  const deadline=page.locator('[data-decision-deadline]');
  await expect(deadline).toContainText(/24.*22:45.*observado el 17/);
  await expect(page.locator('.record-navigation [aria-current]')).toHaveText('Resumen');
  await page.getByRole('link',{name:'Bases y chat',exact:true}).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-record-panel=documentos]')).toBeVisible();
  await page.getByRole('link',{name:'Mi oferta',exact:true}).click();
  await expect(page.locator('#offer-files')).toBeVisible();
});

test('abre una página propia y vuelve a la búsqueda conservando filtros y orden', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Producto o palabra clave').fill('jeringas');
  await page.getByRole('button', { name: 'Buscar oportunidades' }).click();
  await page.locator('#sort').selectOption('oldest');
  const entry = page.getByRole('link', { name: record.nomenclature, exact: true });
  await expect(entry).toHaveAttribute('href', '#/convocatoria/test-record');
  await entry.click();
  await expect(page).toHaveURL(/#\/convocatoria\/test-record$/);
  await expect(page.getByRole('heading', { name: record.nomenclature, exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await expect(page.getByLabel('Producto o palabra clave')).toHaveValue('jeringas');
  await expect(page.locator('#sort')).toHaveValue('oldest');
  await expect(entry).toBeFocused();
  await entry.click(); await page.goBack();
  await expect(page.getByLabel('Producto o palabra clave')).toHaveValue('jeringas');
});

test('acepta los enlaces anteriores y permite recargar una sección independiente', async ({ page }) => {
  await page.goto('/?registro=test-record');
  await expect(page).toHaveURL(/#\/convocatoria\/test-record$/);
  await section(page, 'resumen');
  await expect(page.getByText(answer.claims[0]!.quote, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Resumen ejecutivo', exact: true })).toBeVisible();
  await expect(page.getByText(answer.claims[0]!.quote, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumen ejecutivo', exact: true })).toBeFocused();
  const fullQuote = page.locator('.bases-summary .bases-quote > details > blockquote');
  await expect(fullQuote).toBeHidden();
  await page.getByText('Leer cita completa', { exact: true }).click();
  await expect(fullQuote).toHaveText(longQuote.trim());
  await expect(fullQuote).toBeVisible();
  await page.getByText('Contraer cita', { exact: true }).click();
  await expect(fullQuote).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ver página PDF 1 de Bases administrativas.pdf', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('una cita abre su anexo y conserva el chat al cambiar de sección o cerrar ayuda', async ({ page }) => {
  test.setTimeout(60000);
  await page.clock.install();
  const posts: unknown[] = [];
  let acceptPost!: () => void;
  const postGate = new Promise<void>(resolve => { acceptPost = resolve; });
  await page.route('**/api/v1/records/test-record/bases/chat', async route => {
    posts.push(route.request().postDataJSON());
    await postGate;
    return route.fulfill({ status: 202, json: { id: '11111111-1111-4111-8111-111111111111', status: 'pending' } });
  });
  await page.route('**/api/v1/records/test-record/bases/chat/*', route => route.fulfill({ json: { id: '11111111-1111-4111-8111-111111111111', status: 'complete', answer } }));
  await page.goto('/#/convocatoria/test-record/resumen');
  await page.getByRole('button', { name: 'Ver página PDF 2 de Anexo de entrega.pdf', exact: true }).click();
  await expect(page.locator('[data-bases-text]')).toHaveText('Texto del anexo en la página 2.');
  await expect(page.locator('#bases-document-reader')).toHaveValue(annex);
  await expect(page.locator('#bases-page-number')).toHaveValue('2');
  await expect(page.getByRole('button', { name: 'Siguiente', exact: true })).toBeDisabled();
  expect(posts).toHaveLength(0);
  await section(page, 'asistente');
  await expect(page.locator('#bases-document-chat')).toHaveValue(primary);
  await page.getByLabel('Tu pregunta', { exact: true }).fill('¿Cuál es el plazo?');
  await section(page, 'general'); await section(page, 'asistente');
  await expect(page.getByLabel('Tu pregunta', { exact: true })).toHaveValue('¿Cuál es el plazo?');
  await page.getByRole('button', { name: 'Consultar las bases', exact: true }).click();
  await expect.poll(() => posts.length).toBe(1);
  await page.getByLabel('Tu pregunta', { exact: true }).fill('Mi siguiente consulta');
  acceptPost();
  await expect(page.locator('[data-bases-request-status]')).toHaveText('Consulta en cola…');
  await expect(page.getByLabel('Tu pregunta', { exact: true })).toHaveValue('Mi siguiente consulta');
  await page.getByRole('button', { name: 'Cómo funciona', exact: true }).click();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.clock.fastForward(3100);
  await expect(page.locator('[data-bases-messages]')).toContainText(answer.claims[0]!.quote);
  expect(posts).toMatchObject([{ document_id: primary, question: '¿Cuál es el plazo?', history: [] }]);
  expect((posts[0] as { request_id: string }).request_id).toMatch(/^[a-f0-9-]{36}$/);
  await section(page, 'documentos'); await expect(page.locator('#bases-page-number')).toHaveValue('2');
  await section(page, 'asistente');
  await expect(page.getByLabel('Tu pregunta', { exact: true })).toHaveValue('Mi siguiente consulta');
  await expect(page.locator('[data-bases-messages]')).toContainText('¿Cuál es el plazo?');
});

test('avanzar desde el pie de una página larga muestra el inicio de la siguiente', async ({ page }) => {
  await page.route('**/api/v1/records/test-record/bases/*/pages/*', route => {
    const number = new URL(route.request().url()).pathname.split('/').at(-1);
    return route.fulfill({ json: { text: `Inicio de la página ${number}.\n${'Texto documental de prueba.\n'.repeat(100)}` } });
  });
  await page.goto('/#/convocatoria/test-record/documentos');
  const text = page.locator('[data-bases-text]');
  await expect(text).toContainText('Inicio de la página 1.');
  await expect(page.getByRole('heading', { name: 'Bases y documentos', exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Página siguiente', exact: true }).click();
  await expect(text).toContainText('Inicio de la página 2.');
  await expect(text).toBeFocused();
  const y = await text.evaluate(node => node.getBoundingClientRect().top);
  expect(y).toBeGreaterThanOrEqual(20);
  expect(y).toBeLessThan(200);
  await expect(page.locator('#bases-page-number')).toHaveValue('2');
});

test('sin primera lectura muestra un solo aviso y comprobar estado solo hace consultas', async ({page})=>{
  const methods:string[]=[];
  let checks=0;
  await page.route('**/api/v1/records/test-record/bases**',route=>{
    methods.push(route.request().method());
    const path=new URL(route.request().url()).pathname;
    const json=path.endsWith('/bases')?
      {status:'pending',documents:[],chat_online:false,...(++checks>1?{processing:{status:'pending',worker_online:false}}:{})}:
      {record_id:record.id,status:'pending',...(path.endsWith('/attachments')?{files:[]}:{versions:[]})};
    return route.fulfill({json});
  });
  await page.goto('/#/convocatoria/test-record/documentos');
  await expect(page.getByRole('heading',{name:'Bases pendientes de lectura'})).toBeVisible();
  await expect(page.getByText(/Para saber si ya se publicaron/).filter({visible:true})).toHaveCount(1);
  await expect(page.getByText(/Se muestran las lecturas conservadas|Seguimiento documental pendiente/)).toHaveCount(0);
  await page.getByRole('button',{name:'Comprobar estado'}).click();
  await expect(page.getByRole('heading',{name:'Lectura en espera'})).toBeVisible();
  expect(checks).toBe(2);
  expect([...new Set(methods)]).toEqual(['GET']);
});

test('distingue la espera de la primera lectura de un intento fallido y respeta la hora de Lima',async({page})=>{
  let processing={status:'retry',attempts:0,worker_online:true,next_attempt_at:'2099-05-12T02:30:00Z'};
  await page.route('**/api/v1/records/test-record/bases',route=>route.fulfill({json:{
    status:'pending',documents:[],chat_online:false,processing
  }}));
  await page.goto('/#/convocatoria/test-record/documentos');
  const notice=page.locator('.bases-reader .bases-empty');
  await expect(notice).toContainText('En cola de lectura');
  await expect(notice).toContainText(/11.*2099.*9:30.*hora de Lima/);
  processing={...processing,attempts:1,next_attempt_at:'2020-01-01T00:00:00Z'};
  await notice.getByRole('button',{name:'Comprobar estado'}).click();
  await expect(notice).toContainText('Lectura pendiente de reintento');
  await expect(notice).toContainText('cuando llegue su turno');
  await expect(notice).not.toContainText('2020');
});

test('recupera una lectura pendiente y explica la desconexión sin borrar lo consultado', async ({ page }) => {
  let ready = false, online = false;
  let processing = { status: 'pending', worker_online: true };
  await page.route('**/api/v1/records/test-record/bases', route => route.fulfill({ json: ready ? { ...overview, chat_online: online } : { status: 'pending', documents: [], chat_online: false, processing } }));
  await page.goto('/#/convocatoria/test-record/resumen');
  await expect(page.getByRole('heading', { name: 'En cola de lectura', exact: true })).toBeVisible();
  for (const [status, worker_online, title] of [['running', true, 'Lectura en proceso'], ['retry', true, 'Lectura pendiente de reintento'], ['pending', false, 'Lectura en espera'], ['unavailable', true, 'No se pudo completar la lectura']] as const) {
    processing = { status, worker_online };
    await page.getByRole('button', { name: 'Comprobar estado', exact: true }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  ready = true;
  await page.getByRole('button', { name: 'Comprobar estado', exact: true }).click();
  await expect(page.getByText(answer.claims[0]!.quote, { exact: true })).toBeVisible();
  await section(page, 'asistente');
  await expect(page.getByRole('button', { name: 'Consultar las bases', exact: true })).toBeDisabled();
  await expect(page.getByText('Asistente desconectado.', { exact: false })).toBeVisible();
  await page.getByLabel('Tu pregunta', { exact: true }).fill('¿Qué experiencia necesito?');
  online = true;
  await page.getByRole('button', { name: 'Actualizar disponibilidad', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Consultar las bases', exact: true })).toBeEnabled();
  await page.route('**/api/v1/records/test-record/bases/chat', route => route.fulfill({ status: 503, json: { detail: 'El asistente se ha desconectado.' } }));
  await page.getByRole('button', { name: 'Consultar las bases', exact: true }).click();
  await expect(page.locator('[data-bases-messages]')).toContainText('El asistente se ha desconectado.');
  await expect(page.getByRole('button', { name: 'Consultar las bases', exact: true })).toBeDisabled();
  await expect(page.getByLabel('Tu pregunta', { exact: true })).toHaveValue('¿Qué experiencia necesito?');
});

test('abrir y recorrer la convocatoria solo lee datos públicos', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', request => { if (request.method() === 'POST') writes.push(request.url()); });
  await page.goto('/#/convocatoria/test-record');
  const nav = page.getByRole('navigation',{name:'Secciones de la convocatoria'});
  await expect(nav.getByRole('link')).toHaveText(['Resumen','Bases y chat','Mi oferta']);
  await expect(page.locator('[data-bases-summary-pane]')).toBeVisible();
  await expect(page.locator('[data-record-panel=analisis]')).toBeHidden();
  for (const link of await nav.getByRole('link').all()) {
    expect(await link.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  for (const id of ['resumen', 'documentos', 'asistente', 'oferta', 'analisis', 'general'] as RecordSection[]) await section(page, id);
  expect(writes).toEqual([]);
  await expect(page.getByRole('heading', { name: 'Información general', exact: true })).toBeVisible();
});

test('retoma una aceptación demorada tras revisar otra convocatoria y conserva el siguiente borrador', async ({ page }, testInfo) => {
  test.setTimeout(60000); await page.clock.install();
  const other = { ...record, id: 'other-record', nomenclature: 'OTRA-CONVOCATORIA-DE-PRUEBA' };
  await page.route('**/api/v1/records/other-record', route => route.fulfill({ json: other }));
  await page.route('**/api/v1/records?**', route => route.fulfill({ json: { items: [record, other], total: 2, page: 1, page_size: 20, unit: 'publicaciones' } }));
  let accept!: () => void;
  const gate = new Promise<void>(resolve => { accept = resolve; });
  const posts: string[] = [], reads: string[] = [];
  await page.route('**/api/v1/records/test-record/bases/chat', async route => {
    const id = route.request().postDataJSON().request_id; posts.push(id); await gate;
    await route.fulfill({ status: 202, json: { id, status: 'pending' } });
  });
  await page.route('**/api/v1/records/test-record/bases/chat/result', async route => {
    const id = (await route.request().headerValue('authorization'))?.slice(7) || '';
    reads.push(id);
    return route.fulfill({ json: { id, status: 'complete', answer } });
  });
  await page.goto('/#/convocatoria/test-record/asistente');
  await page.getByLabel('Tu pregunta', { exact: true }).fill('¿Cuál es el plazo?');
  await page.getByRole('button', { name: 'Consultar las bases', exact: true }).click();
  await expect.poll(() => posts.length).toBe(1);
  await page.getByLabel('Tu pregunta', { exact: true }).fill('Mi siguiente consulta');
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await page.getByRole('link', { name: other.nomenclature, exact: true }).click();
  await expect(page.getByRole('heading', { name: other.nomenclature, exact: true })).toBeVisible();
  accept(); await page.clock.fastForward(20000); expect(reads).toEqual([]);
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await page.getByRole('link', { name: record.nomenclature, exact: true }).click();
  await section(page, 'asistente');
  await expect(page.getByLabel('Tu pregunta', { exact: true })).toHaveValue('Mi siguiente consulta');
  await page.clock.fastForward(1);
  await expect(page.locator('[data-bases-request-status]')).toHaveText('Respuesta lista');
  expect(reads).toEqual([posts[0]]); expect(posts).toHaveLength(1);
  await page.screenshot({ path: testInfo.outputPath('resumed-question.png'), fullPage: true });
});

test('pausa el seguimiento al salir de la sección u ocultar la pestaña y retoma el mismo trabajo', async ({ page }) => {
  await page.clock.install();
  let reads = 0, posts = 0, ready = false;
  const id = '11111111-1111-4111-8111-111111111111';
  await page.route('**/api/v1/records/test-record/bases/chat', route => { posts++; return route.fulfill({ status: 202, json: { id, status: 'pending' } }); });
  await page.route('**/api/v1/records/test-record/bases/chat/*', route => {
    reads++; return route.fulfill({ json: ready ? { id, status: 'complete', answer } : { id, status: 'pending' } });
  });
  await page.goto('/#/convocatoria/test-record/asistente');
  await page.getByLabel('Tu pregunta', { exact: true }).fill('Pregunta de prueba');
  await page.getByRole('button', { name: 'Consultar las bases', exact: true }).click();
  await expect(page.locator('[data-bases-request-status]')).toHaveText('Consulta en cola…');
  await page.clock.fastForward(3100); await expect.poll(() => reads).toBe(1);
  await section(page, 'documentos'); const pausedReads = reads;
  await page.clock.fastForward(20000); expect(reads).toBe(pausedReads);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await section(page, 'asistente'); await page.clock.fastForward(20000); expect(reads).toBe(pausedReads);
  ready = true;
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.fastForward(1);
  await expect(page.locator('[data-bases-request-status]')).toHaveText('Respuesta lista');
  expect(posts).toBe(1); expect(reads).toBe(pausedReads + 1);
});
