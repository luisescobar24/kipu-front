import { expect, test, type Page } from '@playwright/test';
import { intelligence } from './fixtures/intelligence';
import { commercialOverview, intelligenceStatus } from './fixtures/dashboard';
import { marketReport } from './fixtures/market';

const record = {
  id: 'test-record', dataset: 'recientes', entity: 'HOSPITAL DE PRUEBA',
  nomenclature: 'LP-1-2026-TEST', description: 'Adquisición de jeringas descartables para uso médico <img src=x onerror=alert(1)>',
  year: 2026, published_at: '2026-11-17T10:00:00-05:00', object: 'Bien', amount: '4500.50', currency: 'PEN',
  medical_mask: 1, review_mask: 0, evidence: ['Jeringa hipodérmica: jeringa descartable'],
  source_url: 'https://prod2.seace.gob.pe/seacebus-uiwd-pub/buscadorPublico/buscadorPublico.xhtml',
  source_id: null, version: '3', first_seen: null,
};
test.beforeEach(async ({ page }) => {
  // Fixtures exclusivamente en tests. La aplicación publicada nunca inserta datos simulados.
  await page.route('**/api/v1/**', route => {
    const url = new URL(route.request().url());
    let body: unknown;
    if (url.pathname.endsWith('/metadata')) body = { dictionary: { version: 'test', categorias: [{ id: 'jeringas', nombre: 'Jeringas', grupo: 'insumos', revision: false }], nota: 'Coincidencias textuales' }, years: [2026], objects: ['Bien'], coverage: {}, notes: [] };
    else if (url.pathname.endsWith('/collector/status')) body = { worker_online: false, runtime: {}, objects: {}, interval_seconds: 300, mode: 'consulta_periodica', note: '' };
    else if (url.pathname.endsWith('/intelligence/overview')) body = commercialOverview;
    else if (url.pathname.endsWith('/intelligence/status')) body = intelligenceStatus;
    else if (url.pathname.endsWith('/summary')) body = { total: url.searchParams.get('q') === 'no-existe' ? 0 : 1, entities: 1, medical: 1, review: 0, first_publication: record.published_at, last_publication: record.published_at, amounts: [], top_entities: [{ entity: record.entity, total: 1 }], series: [{ label: '2026-11', total: 1 }], dataset: 'recientes', unit: 'publicaciones' };
    else if (url.pathname.endsWith('/records/test-record')) body = record;
    else if (url.pathname.endsWith('/records/test-record/intelligence')) body = { status: 'not_enriched', process: null };
    else if (url.pathname.endsWith('/bases')) body = { status: 'pending', documents: [], chat_online: false };
    else body = { items: url.searchParams.get('q') === 'no-existe' ? [] : [record], total: url.searchParams.get('q') === 'no-existe' ? 0 : 1, page: 1, page_size: 20, unit: 'publicaciones' };
    return route.fulfill({ json: body });
  });
});

test('mantiene la navegación accesible al volver de un estado sin actividad', async ({page},testInfo) => {
  await page.goto('/#/dashboard');
  await page.getByRole('button',{name:'Cómo funciona',exact:true}).click();
  await page.getByRole('dialog').getByRole('link',{name:'Estado del sistema',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading',{name:'Cola de enriquecimiento',exact:true})).toBeVisible();
  await expect(page.locator('#operations-view')).toContainText('Sin señal reciente del recolector');
  await page.screenshot({path:testInfo.outputPath('operations-standard.png')});
  // System text scaling must not make the fixed navigation untouchable.
  if(testInfo.project.name==='mobile')await page.addStyleTag({content:'html { font-size:32px; }'});
  await expect(page.getByRole('heading',{name:'Captura de publicaciones',exact:true}).locator('..').locator('.badge')).toHaveText('Sin actividad reciente');
  const overflow=await page.evaluate(()=>({
    viewport:document.documentElement.clientWidth,
    width:document.documentElement.scrollWidth,
    elements:[...document.querySelectorAll('body *')].flatMap(element=>{
      const box=element.getBoundingClientRect();
      return box.right>document.documentElement.clientWidth+1 ? [{tag:element.tagName,className:element.className,right:box.right}] : [];
    }),
  }));
  expect(overflow.width,JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport);
  const link=page.getByRole('navigation',{name:'Principal',exact:true}).getByRole('link',{name:'Oportunidades',exact:true});
  await expect.poll(()=>link.evaluate(element=>{
    const box=element.getBoundingClientRect();
    const target=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    return !!target&&element.contains(target);
  })).toBe(true);
  await page.screenshot({path:testInfo.outputPath('operations-accessible-navigation.png')});
  await link.click();
  await expect(page.getByRole('heading',{name:'Convocatorias médicas',exact:true})).toBeVisible();
});

test('perfil comercial muestra compradores y precios, conserva borradores y aplica presupuesto localmente', async ({ page }, testInfo) => {
  await page.clock.install();
  const requests: URL[] = [];
  await page.route('**/api/v1/intelligence/market?**', route => {
    requests.push(new URL(route.request().url()));
    return route.fulfill({ json: marketReport });
  });
  await page.goto('/#/dashboard');
  await expect(page.getByText('Perfil de ejemplo', { exact: true })).toBeVisible();
  await expect(page.locator('.market-opportunity')).toHaveCount(2);
  await expect(page.locator('.market-buyers')).toContainText('ENTIDAD EXCLUSIVA DE PRUEBA');
  await expect(page.locator('[data-market-results]')).toContainText('Actualización pendiente');
  await page.getByText('Editar productos y presupuesto', { exact: true }).click();
  await page.locator('#profile-maximum').fill('500');
  await page.getByRole('button', { name: 'Aplicar perfil', exact: true }).click();
  await expect(page.locator('.market-opportunity')).toHaveCount(1);
  await expect(page.locator('.market-opportunity')).toContainText('Presupuesto no comparable');
  expect(requests.every(url => [...url.searchParams.keys()].every(key => ['family', 'months'].includes(key)))).toBe(true);
  await page.getByText('Editar productos y presupuesto', { exact: true }).click();
  await page.locator('#profile-name').fill('Borrador comercial sin guardar');
  await page.clock.fastForward(60001);
  await expect(page.locator('#profile-name')).toHaveValue('Borrador comercial sin guardar');
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Oportunidades', exact: true }).click();
  const previous = requests.length;
  await page.clock.fastForward(60001);
  expect(requests).toHaveLength(previous);
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Análisis comercial', exact: true }).click();
  await page.getByRole('button', { name: 'Usar ejemplo dental', exact: true }).click();
  await expect(page.locator('.market-opportunity')).toHaveCount(2);
  await page.getByText('Ver inventario mensual', { exact: true }).click();
  await expect(page.locator('.market-inventory')).toContainText('cobertura desconocida');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#profile-title').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('market-profile.png') });
  await page.locator('[data-market-results] > section').first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('market-results.png') });
});

test('perfil comercial conserva la selección ante un fallo y recupera los datos al actualizar', async ({ page }) => {
  let count = 0;
  await page.route('**/api/v1/intelligence/market?**', route => ++count === 1
    ? route.fulfill({ status: 503, json: { detail: 'Consulta pendiente de prueba' } })
    : route.fulfill({ json: marketReport }));
  await page.goto('/#/dashboard');
  await expect(page.getByRole('heading', { name: 'Resultados pendientes de conexión', exact: true })).toBeVisible();
  await page.getByText('Editar productos y presupuesto', { exact: true }).click();
  await page.locator('#profile-name').fill('Mi borrador');
  await page.getByRole('button', { name: 'Actualizar análisis', exact: true }).click();
  await expect(page.locator('.market-opportunity')).toHaveCount(2);
  await expect(page.locator('#profile-name')).toHaveValue('Mi borrador');
});

test('perfil comercial rechaza datos de otra familia y recupera el informe correcto', async ({ page }) => {
  let count = 0;
  await page.route('**/api/v1/intelligence/market?**', route => route.fulfill({ json: ++count === 1
    ? { ...marketReport, family: 'jeringa_hipodermica' } : marketReport }));
  await page.goto('/#/dashboard');
  await expect(page.locator('[data-market-feedback]')).toContainText('no corresponde a la familia');
  await expect(page.locator('.market-buyers')).toHaveCount(0);
  await page.getByRole('button', { name: 'Actualizar análisis', exact: true }).click();
  await expect(page.locator('.market-buyers')).toContainText('ENTIDAD EXCLUSIVA DE PRUEBA');
});

test('Mis búsquedas desde la ficha vuelve a consultar la selección una sola vez', async ({page})=>{
  const queries:string[]=[];
  page.on('request', request=>{
    const url = new URL(request.url());
    if (url.pathname.endsWith('/records') && url.searchParams.get('q') === 'jeringas')
      queries.push(url.searchParams.get('medical') || '');
  });
  await page.goto('/');
  await page.locator('#q').fill('jeringas');
  await page.getByRole('button',{name:'Guardar búsqueda', exact:true}).click();
  await page.locator('#records .record-link').first().click();
  await expect(page.locator('#record-view')).toBeVisible();
  await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Mis búsquedas'}).click();
  await page.locator('.saved-search').first().click();
  await expect(page.locator('#q')).toHaveValue('jeringas');
  await expect.poll(()=>queries).toEqual(['match']);
  await expect(page.locator('#records .record-link').first()).toBeVisible();
  expect(queries).toEqual(['match']);
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
});

test('la búsqueda general conserva el filtro médico y presenta el cierre observado en Lima', async ({page})=>{
  let query = '';
  await page.route('**/api/v1/records?**',route=>{
    const params=new URL(route.request().url()).searchParams;
    query=params.get('q')||'';
    expect(params.get('medical')).toBe('match');
    const info={state:'pending',suppliers:0,suppliers_to_review:0,price_references:0,related_processes:0,
      updating:false,observed_at:'2026-12-15T12:00:00Z',submission_deadline:'2026-12-24T20:00:00Z',
      last_change:{kind:'deadline_changed',observed_at:'2026-12-15T12:00:00Z'}};
    return route.fulfill({json:{items:[record],total:1,page:1,page_size:20,unit:'procesos',antecedents:{[record.id]:info}}});
  });
  await page.goto('/');
  await page.locator('#q').fill('Hospital de prueba');
  await page.locator('#q').press('Enter');
  await expect.poll(()=>query).toBe('Hospital de prueba');
  await expect(page.locator('#records time')).toHaveText(/24.*15:00/);
  await expect(page.locator('.listing-change')).toContainText('Cambio de cierre');
  await expect(page.locator('#records [data-record-action="open"]')).toHaveCount(1);
  await expect(page.locator('#records [data-record-action="detail"]')).toHaveCount(0);
  await page.route('**/api/v1/records/test-record', route=>route.fulfill({json:record}));
  await page.locator('#records .record-link').first().click();
  await expect(page.locator('[data-decision-deadline]')).toContainText(/24.*15:00.*observado el 15/);
  await page.route('**/api/v1/records/test-record', route=>route.fulfill({json:{...record,submission_deadline:null,schedule_observed_at:null}}));
  await page.getByRole('link',{name:'Volver a resultados'}).click();
  await page.reload();
  await page.locator('#records .record-link').first().click();
  await expect(page.locator('[data-decision-deadline]')).toHaveText('Por confirmar');
});

for (const action of ['open', 'analysis']) {
  test(`conserva el foco de ${action} al actualizar y reordenar los resultados`, async ({ page }) => {
    await page.clock.install();
    let reads = 0;
    await page.route('**/api/v1/records?**', route => {
      const items = ++reads === 1 ? [record] : [{ ...record, id: 'new-record', nomenclature: 'LP-NUEVA' }, record];
      return route.fulfill({ json: { items, total: items.length, page: 1, page_size: 20, unit: 'publicaciones' } });
    });
    await page.goto('/');
    const link = page.locator(`[data-record="test-record"][data-record-action="${action}"]`);
    if(action!=='open')await page.locator('[data-row-options="test-record"] > summary').click();
    await expect(link).toBeVisible();
    await expect(page.locator('#loading')).toBeHidden();
    await link.focus();
    await page.clock.fastForward(15001);
    await expect(page.locator('#records tr')).toHaveCount(2);
    await expect(link).toBeFocused();
  });
}

test('lista ambas fuentes solo con coincidencia médica incluso después de limpiar los filtros', async ({ page }, testInfo) => {
  const historical = { ...record, id: 'historical-record', dataset: 'historico', nomenclature: 'HISTORICO-PRUEBA', year: 2024, published_at: '2024-06-01T10:00:00-05:00' };
  const steel = { ...record, id: 'steel-record', nomenclature: 'ACERO-PRUEBA', description: 'Compra de acero de prueba', medical_mask: 0, evidence: [] };
  const requests: URL[] = [];
  const selected = (url: URL) => [steel, record, historical].filter(item =>
    (url.searchParams.get('dataset') === 'all' || item.dataset === url.searchParams.get('dataset')) &&
    (url.searchParams.get('medical') !== 'match' || item.medical_mask > 0));
  await page.route('**/api/v1/records?**', route => {
    const url = new URL(route.request().url());
    requests.push(url);
    const items = selected(url);
    return route.fulfill({ json: { items, total: items.length, page: 1, page_size: 20, unit: 'procesos' } });
  });
  await page.route('**/api/v1/summary?**', route => {
    const url = new URL(route.request().url());
    const items = selected(url);
    return route.fulfill({ json: { total: items.length, entities: 1,
      medical: items.filter(item => item.medical_mask > 0).length, review: 0,
      first_publication: items.at(-1)?.published_at ?? null, last_publication: items[0]?.published_at ?? null,
      amounts: [], top_entities: [{ entity: record.entity, total: items.length }],
      series: [], dataset: url.searchParams.get('dataset'), unit: 'procesos' } });
  });
  await page.goto('/');
  await expect(page.locator('#records tr')).toHaveCount(2);
  expect(requests[0].searchParams.get('dataset')).toBe('all');
  expect(requests[0].searchParams.get('medical')).toBe('match');
  await expect(page.getByRole('button', { name: 'Explorar histórico', exact: true })).toHaveCount(0);
  await expect(page.locator('#records')).not.toContainText('Compra de acero de prueba');
  await expect(page.locator('#records')).toContainText('Histórico · proceso consolidado');
  await expect(page.getByRole('combobox', { name: 'Tipo de coincidencia', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /Más filtros/ }).click();
  await page.getByLabel('Procedencia', { exact: true }).selectOption('historico');
  await page.getByRole('button', { name: 'Buscar oportunidades', exact: true }).click();
  await expect(page.locator('#records tr')).toHaveCount(1);
  await expect(page.locator('#dataset-title')).toHaveText('Archivo histórico');
  await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  await expect(page.locator('#records tr')).toHaveCount(2);
  await expect(page.locator('#dataset-title')).toHaveText('Convocatorias médicas');
  await expect(page.locator('#medical')).toHaveValue('match');
  await expect(page.locator('#metrics .metric').first()).toContainText('2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('unified-list.png'), fullPage: true });
});

test('conserva el listado médico si una actualización devuelve registros de otro rubro', async ({ page }) => {
  await page.clock.install();
  let reads = 0;
  await page.route('**/api/v1/records?**', route => route.fulfill({ json: {
    items: ++reads === 1 ? [record] : [{ ...record, id: 'steel', description: 'Compra de acero', medical_mask: 0 }],
    total: 1, page: 1, page_size: 20, unit: 'procesos',
  } }));
  await page.goto('/');
  await expect(page.locator('#records .record-link')).toBeVisible();
  await page.clock.fastForward(15001);
  await expect(page.locator('#data-sync')).toContainText('Conservamos los resultados');
  await expect(page.locator('#records')).not.toContainText('Compra de acero');
  await expect(page.locator('#records')).toContainText(record.nomenclature);
});

test('dirige el foco al título de resultados si la convocatoria desaparece al actualizar', async ({ page }) => {
  await page.clock.install();
  let reads = 0;
  await page.route('**/api/v1/records?**', route => {
    const items = ++reads === 1 ? [record] : [];
    return route.fulfill({ json: { items, total: items.length, page: 1, page_size: 20, unit: 'publicaciones' } });
  });
  await page.goto('/');
  const link = page.locator('[data-record-action="analysis"]');
  await page.locator('[data-row-options="test-record"] > summary').click();
  await expect(link).toBeVisible();
  await expect(page.locator('#loading')).toBeHidden();
  await link.focus();
  await page.clock.fastForward(15001);
  await expect(page.locator('#empty')).toBeVisible();
  await expect(page.locator('#results-title')).toBeFocused();
});

test('combina producto y entidad y conserva la frase exacta en listado y resumen', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#loading')).toBeHidden();
  const search = page.getByLabel('Producto o palabra clave');
  for (const [typed, expected, mode] of [
    ['venoclisis INEN', 'venoclisis INEN', 'terms'],
    ['“equipo de venoclisis”', 'equipo de venoclisis', null],
  ] as const) {
    await search.fill(typed);
    const requests = ['records', 'summary'].map(path => page.waitForRequest(request => {
      const url = new URL(request.url());
      return url.pathname === '/api/v1/' + path && url.searchParams.get('q') === expected;
    }));
    await search.press('Enter');
    for (const request of await Promise.all(requests)) {
      const params = new URL(request.url()).searchParams;
      expect(params.get('q_mode')).toBe(mode);
      expect(params.get('medical')).toBe('match');
    }
    await expect(page.locator('#results-count')).toContainText(typed);
    await expect(search).toHaveValue(typed);
  }
});

test('actualizar resultados no toma el foco de los filtros', async ({ page }) => {
  await page.clock.install();
  let reads = 0;
  await page.route('**/api/v1/records?**', route => {
    reads++;
    return route.fulfill({ json: { items: [record], total: 1, page: 1, page_size: 20, unit: 'publicaciones' } });
  });
  await page.goto('/');
  await expect(page.locator('#loading')).toBeHidden();
  const search = page.getByLabel('Producto o palabra clave');
  await search.focus();
  await page.clock.fastForward(15001);
  await expect.poll(() => reads).toBe(2);
  await expect(search).toBeFocused();
});

test('informa un fallo de metadatos y recupera los filtros sin perder la búsqueda', async ({ page }, testInfo) => {
  await page.clock.install();
  let reads = 0;
  await page.route('**/api/v1/metadata', route => {
    if (++reads === 1) return route.fulfill({ status: 503, json: { detail: 'Metadatos temporalmente no disponibles' } });
    return route.fulfill({ json: {
      dictionary: { version: 'test', categorias: [{ id: 'jeringas', nombre: 'Jeringas', grupo: 'insumos', revision: false }], nota: '' },
      years: [2026], objects: ['Bien'], coverage: {}, notes: [],
    } });
  });
  await page.goto('/');
  await expect(page.locator('#metadata-status')).toContainText('No pudimos cargar los años y categorías');
  await expect(page.locator('.record-link')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('metadata-unavailable.png'), fullPage: true });
  await page.getByLabel('Producto o palabra clave').fill('jeringa');
  await page.getByRole('button', { name: 'Reintentar años y categorías' }).click();
  await expect(page.locator('#metadata-status')).toBeHidden();
  await expect(page.locator('#metadata-retry')).toBeHidden();
  await expect(page.getByLabel('Producto o palabra clave')).toHaveValue('jeringa');
  await expect(page.locator('.record-link')).toBeVisible();
  await expect(page.locator('#filters-toggle')).toBeFocused();
  await page.getByRole('button', { name: 'Más filtros', exact: false }).click();
  await expect(page.locator('#year option')).toHaveText(['Todos los años', '2026']);
  await expect(page.locator('#category option')).toHaveText(['Todas las categorías', 'Jeringas']);
  expect(reads).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('separa las tres vistas, permite recargar su ruta y conserva los filtros', async ({ page }) => {
  await page.goto('/#/dashboard');
  await expect(page.getByRole('heading', { name: 'Análisis comercial', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Expedientes con antecedentes', exact: true })).toBeVisible();
  await expect(page.getByText('IMPORT MEDICA M&T S.A.C.', { exact: true })).toBeVisible();
  await page.getByRole('button',{name:'Cómo funciona',exact:true}).click();
  await page.getByRole('dialog').getByRole('link',{name:'Estado del sistema',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Cola de enriquecimiento', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Estado del sistema', exact: true })).toBeVisible();
  await expect(page.getByText('Validación pendiente', { exact: true })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await page.getByLabel('Producto o palabra clave').fill('jeringa');
  await page.getByRole('button', { name: 'Buscar oportunidades' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Análisis comercial', exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Oportunidades', exact: true }).click();
  await expect(page.getByLabel('Producto o palabra clave')).toHaveValue('jeringa');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('permite revisar por qué una empresa tiene antecedentes del producto', async ({ page }) => {
  await page.route('**/api/v1/records/test-record/intelligence', route => route.fulfill({json:intelligence}));
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.getByRole('heading',{name:'Empresas con antecedentes del producto'})).toBeVisible();
  await page.locator('.supplier-proof summary').click();
  await expect(page.locator('.supplier-proofs')).toContainText('Coincide en: código CUBSO, gramaje, contenido del kit, unidad.');
  await expect(page.locator('.supplier-proofs a')).toHaveAttribute('href',/registro=old-record/);
});

test('permite revisar antecedentes por descripción con el expediente de SEACE pendiente',async({page})=>{
  const sample=structuredClone(intelligence);
  sample.status='pending';sample.process!.dossier=null;
  sample.process!.publication_history={status:'related',checked_at:'2026-12-02T10:00:00Z',scanned_processes:20,
    related_processes:[{process_id:'old',record_id:'old-record',nomenclature:'LP-ANTERIOR-DESFIBRILADOR',
      entity:'Hospital anterior',description:'Adquisición de desfibrilador con monitor',source_url:record.source_url,
      basis:'description_only',published_at:'2026-11-01T12:00:00Z',matched_terms:['desfibrilador']}]};
  await page.route('**/api/v1/records/test-record/intelligence',route=>route.fulfill({json:sample}));
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.getByRole('heading',{name:'Primer cruce con el histórico'})).toBeVisible();
  await expect(page.getByRole('link',{name:'LP-ANTERIOR-DESFIBRILADOR',exact:true})).toHaveAttribute('href',/registro=old-record/);
  await expect(page.getByText('Expediente pendiente de lectura en SEACE.',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('muestra el estado de antecedentes en recientes y permite abrirlos directamente',async({page})=>{
  await page.clock.install();
  let ready=false,detailReads=0;
  await page.route('**/api/v1/records?**',route=>route.fulfill({json:{items:[record],total:1,page:1,page_size:20,unit:'publicaciones',
    antecedents:{'test-record':{state:ready ? 'available':'pending',suppliers:ready ? 1:0,suppliers_to_review:0,
      price_references:0,related_processes:0,updating:!ready,observed_at:null}}}}));
  await page.route('**/api/v1/records/test-record/intelligence',route=>{detailReads++;return route.fulfill({json:intelligence});});
  await page.goto('/');
  await expect(page.locator('.antecedent-status')).toHaveText('Antecedentes en cola');
  expect(detailReads).toBe(0);
  ready=true;
  await expect(page.locator('#loading')).toBeHidden();
  await page.clock.fastForward(15001);
  await expect(page.locator('.antecedent-status')).toHaveText('1 empresa con antecedentes');
  const button=page.getByRole('link',{name:`Revisar antecedentes de ${record.nomenclature}`,exact:true});
  await page.locator('[data-row-options="test-record"] > summary').click();
  const tapHeight=await button.evaluate(el=>el.getBoundingClientRect().height);
  await button.focus(); await button.press('Enter');
  await expect(page.locator('[data-record-panel=analisis] h2')).toBeInViewport();
  expect(await page.locator('[data-record-panel=analisis] h2').evaluate(el=>el===document.activeElement)).toBe(true);
  expect(detailReads).toBe(1);
  expect(tapHeight).toBeGreaterThanOrEqual(44);
});

test('muestra un extracto técnico verificable sin interpretar su contenido como HTML', async ({ page }) => {
  const sample=structuredClone(intelligence);
  const item=sample.process!.dossier!.items[0];
  item.description='JERINGA PERFUSORA 200 CC PARA TOMOGRAFÍA';
  item.cubso='4214260900046128'; item.family='jeringa_perfusora'; item.specification={compatibility:['stellant']};
  item.technical_evidence=[{document_name:'Bases integradas.docx',observed_at:'2026-11-28T20:00:00Z',excerpt:'Jeringa de 200 cc compatible con STELLANT. <img src=x onerror=alert(1)>'}];
  await page.route('**/api/v1/records/test-record/intelligence', route => route.fulfill({json:sample}));
  await page.goto('/#/convocatoria/test-record/analisis');
  await page.getByText('Ítems, ofertas y resultado de compra',{exact:true}).click();
  const summary=page.getByText('Ver extracto de las bases',{exact:true});
  await summary.focus(); await summary.press('Enter');
  await expect(page.getByText('Bases integradas.docx',{exact:true})).toBeVisible();
  await expect(page.getByText('Código CUBSO: 4214260900046128',{exact:true})).toBeVisible();
  await expect(page.locator('.intelligence-view img')).toHaveCount(0);
  expect(await summary.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
});

test('incorpora los antecedentes que terminan después de abrir una convocatoria nueva', async ({ page }) => {
  await page.clock.install();
  let reads = 0;
  await page.route('**/api/v1/records/test-record/intelligence', route => {
    reads++;
    return route.fulfill({ json: reads === 1 ? { status: 'pending', process: { ...intelligence.process, dossier: null, analysis: null, enrichment_status: 'pending' } } : intelligence });
  });
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.getByText('Expediente pendiente de lectura en SEACE.', { exact: false })).toBeVisible();
  await page.clock.fastForward(15000);
  await expect(page.getByText('IMPORT MEDICA M&T S.A.C.', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await page.clock.fastForward(45000);
  expect(reads).toBe(2);
});

test('conserva costos privados y secciones abiertas al actualizar el análisis', async ({ page }) => {
  await page.clock.install();
  let reads = 0;
  const writes: string[] = [];
  page.on('request', request => { if (request.method() !== 'GET') writes.push(request.url()); });
  await page.route('**/api/v1/records/test-record/intelligence', route => {
    reads++;
    const result = structuredClone(intelligence);
    result.process!.analysis_stale = reads === 1;
    return route.fulfill({ json: result });
  });
  await page.goto('/#/convocatoria/test-record/analisis');
  await page.getByText('Simular mi precio mínimo', { exact: true }).click();
  await page.getByLabel('Costo total de mi oferta', { exact: true }).fill('800');
  await page.getByLabel('Margen sobre ventas (%)', { exact: true }).fill('20');
  await page.getByLabel('Uso la misma moneda y tratamiento de impuestos para costos y precio.').check();
  await page.getByRole('button', { name: 'Calcular precio mínimo' }).click();
  await page.clock.fastForward(15000);
  await expect.poll(() => reads).toBe(2);
  await expect(page.getByLabel('Costo total de mi oferta', { exact: true })).toHaveValue('800');
  await expect(page.locator('#offer-output')).toContainText('1000.00');
  expect(writes).toEqual([]);
});

test('actualiza los nuevos históricos sin perder la comparación inicial ni los costos locales', async ({ page }) => {
  await page.clock.install();
  let reads=0;
  await page.route('**/api/v1/records/test-record/intelligence', route => {
    const result=structuredClone(intelligence);
    reads++;
    result.process!.history_search={status:reads===1 ? 'reading':'ready',processes_found:2,dossiers_pending:reads===1 ? 1:0,completed_at:null};
    return route.fulfill({json:result});
  });
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.locator('.history-search-status')).toContainText('queda 1 expediente por leer');
  await expect(page.getByRole('heading',{name:'Empresas con antecedentes del producto'})).toBeVisible();
  await page.getByText('Simular mi precio mínimo',{exact:true}).click();
  await page.getByLabel('Costo total de mi oferta',{exact:true}).fill('800');
  await page.clock.fastForward(15000);
  await expect(page.locator('.history-search-status')).toContainText('Se completó una búsqueda acotada');
  await expect(page.getByLabel('Costo total de mi oferta',{exact:true})).toHaveValue('800');
  await page.getByRole('link',{name:'Volver a resultados',exact:true}).click();
  await page.clock.fastForward(60000);
  expect(reads).toBe(2);
});

test('búsqueda, detalle, contenido externo seguro y guardado', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('link', { name: record.nomenclature, exact: true })).toBeVisible();
  await expect(page.locator('#records img')).toHaveCount(0);
  await page.getByRole('link', { name: record.nomenclature, exact: true }).click();
  await expect(page.locator('#record-view')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Consultar en SEACE' })).toHaveAttribute('href', /seace.gob.pe/);
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await page.getByLabel('Producto o palabra clave').fill('jeringas');
  await page.getByRole('button', { name: 'Guardar búsqueda', exact: true }).click();
  await page.getByRole('button', { name: 'Mis búsquedas', exact: true }).click();
  await expect(page.locator('.saved-search strong')).toHaveText('jeringas');
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.getByLabel('Producto o palabra clave').fill('no-existe');
  await page.getByRole('button', { name: 'Buscar oportunidades', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No encontramos coincidencias' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('informa errores de conexión y fechas invertidas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  if (await page.locator('#filters-toggle').isVisible()) await page.locator('#filters-toggle').click();
  await page.getByLabel('Desde', { exact: true }).fill('2026-12-01');
  await page.getByLabel('Hasta', { exact: true }).fill('2026-11-01');
  await page.getByRole('button', { name: 'Buscar oportunidades' }).click();
  await expect(page.locator('#filter-error')).toContainText('fecha inicial');
  await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  await page.route('**/api/v1/records?**', route => route.abort());
  await page.getByRole('button', { name: 'Actualizar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No pudimos cargar la información' })).toBeVisible();
});

test('abre el enlace que llegaría por correo', async ({ page }) => {
  await page.goto('/?registro=test-record');
  await expect(page.locator('#record-view')).toBeVisible();
  await expect(page.getByRole('heading', { name: record.nomenclature })).toBeVisible();
});

test('muestra antecedentes comprobables y calcula costos solo en el navegador', async ({ page }, testInfo) => {
  const writes: string[] = [];
  page.on('request', request => { if (request.method() !== 'GET') writes.push(request.url()); });
  await page.route('**/api/v1/records/test-record/intelligence', route => route.fulfill({ json: intelligence }));
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.getByRole('heading', { name: 'Expediente y antecedentes' })).toBeVisible();
  await expect(page.getByText('IMPORT MEDICA M&T S.A.C.', { exact: true })).toBeVisible();
  await expect(page.getByText('Muestra limitada: menos de tres procesos.')).toBeVisible();
  await expect(page.locator('.price-reference')).toContainText('Promedio unitario:');
  await expect(page.locator('.price-reference')).toContainText('Referencia para la cantidad actual según el promedio:');
  await expect(page.locator('.price-reference')).toContainText('Mediana unitaria:');
  await page.getByText('Datos e información disponible', { exact: true }).click();
  await expect(page.getByText('Sin enlace público', { exact: true })).toBeVisible();
  await page.getByText('Ítems, ofertas y resultado de compra', { exact: true }).click();
  await expect(page.locator('.intelligence-view img')).toHaveCount(0);
  await expect(page.getByText('La cobertura del listado de postores es incompleta o no está disponible.')).toBeVisible();
  await page.getByText('Simular mi precio mínimo', { exact: true }).click();
  await page.getByLabel('Costo total de mi oferta', { exact: true }).fill('800');
  await page.getByLabel('Margen sobre ventas (%)', { exact: true }).fill('20');
  await page.getByLabel('Uso la misma moneda y tratamiento de impuestos para costos y precio.').check();
  await page.getByRole('button', { name: 'Calcular precio mínimo' }).click();
  await expect(page.locator('#offer-output')).toContainText('1000.00');
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('#record-view').evaluate(d => d.scrollWidth <= d.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('intelligence.png'), fullPage: true });
});

test('conserva el detalle cuando el análisis falla y descarta respuestas tras cerrar', async ({ page }) => {
  await page.route('**/api/v1/records/test-record/intelligence', route => route.fulfill({ status: 503, json: { detail: 'No disponible' } }));
  await page.goto('/#/convocatoria/test-record/analisis');
  await expect(page.getByRole('heading', { name: record.nomenclature })).toBeVisible();
  await expect(page.getByText('El análisis histórico no está disponible en este momento.', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Volver a resultados', exact: true }).click();
  await expect(page.locator('#record-view')).not.toBeVisible();
});

test('renueva los resultados con los filtros y retoma al volver a la pestaña', async ({ page }) => {
  await page.clock.install();
  let name = record.nomenclature;
  let query = '';
  let requests = 0;
  await page.route('**/api/v1/records?**', route => {
    requests++;
    query = new URL(route.request().url()).searchParams.get('q') || '';
    return route.fulfill({ json: { items: [{ ...record, nomenclature: name }], total: 1, page: 1, page_size: 20, unit: 'publicaciones' } });
  });
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  await page.getByLabel('Producto o palabra clave').fill('jeringas');
  await page.getByRole('button', { name: 'Buscar oportunidades', exact: true }).click();
  await expect.poll(() => query).toBe('jeringas');
  // The request observer runs before both responses have rendered. Finish the manual
  // refresh before advancing virtual time; otherwise the background guard skips it.
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#search-results')).toBeVisible();
  await expect(page.locator('#results-count')).toContainText('jeringas');
  name = 'LP-NUEVA-LECTURA';
  await page.clock.fastForward(61000);
  await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(page.getByLabel('Producto o palabra clave')).toHaveValue('jeringas');
  await expect(page.locator('#data-sync')).toContainText('Actualización automática cada 15 segundos');
  await expect(page.locator('#loading')).toBeHidden();
  const before = requests;
  await page.evaluate(() => Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }));
  name = 'LP-AL-VOLVER';
  await page.clock.fastForward(61000);
  expect(requests).toBe(before);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  expect(query).toBe('jeringas');
});

async function setupPollingClock(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+5000));
  await page.addInitScript(()=>{
    let active=0;
    const original=window.fetch.bind(window);
    window.fetch=async (...args)=>{
      active++;
      try {
        const response=await original(...args);
        await response.clone().arrayBuffer();
        return response;
      } finally { active--; }
    };
    Object.defineProperty(window,'pendingKipuRequests',{get:()=>active});
  });
  return async () => {
    await page.clock.fastForward(15000);
    // A routed request may already be counted while its response is in flight.
    await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'pendingKipuRequests')),
      {intervals:[10,20,50],timeout:4000}).toBe(0);
  };
}

test('evita recargar un listado estable y detecta cambios de revisión', async ({ page }) => {
  const tick=await setupPollingClock(page);
  let revision = 'a'.repeat(32);
  let checks = 0;
  let reads = 0;
  await page.route('**/api/v1/records', route => {
    checks++;
    return route.fulfill({status:200,headers:{'X-Listing-Revision':revision,
      'Access-Control-Expose-Headers':'X-Listing-Revision','Access-Control-Allow-Origin':'*'}});
  });
  await page.route('**/api/v1/records?**', route => {
    reads++;
    return route.fulfill({json:{items:[{...record,nomenclature:revision}],total:1,page:1,page_size:20,unit:'procesos'}});
  });
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  await tick();
  expect(reads).toBe(2);
  await tick();
  expect(checks).toBe(2);
  expect(reads).toBe(2);
  revision='b'.repeat(32);
  await tick();
  expect(checks).toBe(3);
  await expect(page.locator('#records')).toContainText(revision);
  expect(reads).toBe(3);
});

test('un arranque lento muestra la copia y recibe la lista vigente sin duplicar lecturas', async ({page})=>{
  await page.clock.install();
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  let reads = 0, copies = 0;
  await page.route('**/api/v1/records?**', async route => {
    reads++;
    await ready;
    await route.fallback();
  });
  await page.route('**/continuidad.json', route => {
    copies++;
    return route.fulfill({json:{captured_at:'2026-01-12T18:00:00Z',
      items:[{...record,medical:true,nomenclature:'LP-SOLO-COPIA'}]}});
  });
  await page.goto('/');
  const copy = page.locator('#continuity');
  try {
    await expect.poll(()=>reads).toBe(1);
    expect(copies).toBe(0);
    await page.clock.fastForward(5100);
    await expect(copy).toContainText('LP-SOLO-COPIA');
    await expect(copy).toContainText('Confirma vigencia');
    await expect(page.locator('#loading')).toBeVisible();
    await expect(page.locator('#search-results')).toBeHidden();
    await expect(page.locator('#error-state')).toBeHidden();
    await page.clock.fastForward(16000);
  } finally { release(); }
  await expect(page.locator('#records')).toContainText(record.nomenclature);
  await expect(copy).toBeHidden();
  expect(reads).toBe(1);
  expect(copies).toBe(1);
});

test('una copia tardía no puede tapar una respuesta válida', async ({page})=>{
  await page.clock.install();
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/records?**', async route => {
    await ready;
    await route.fallback();
  });
  // Hold the copy until the live list wins. Capture cancellation in the browser.
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (!String(input).endsWith('continuidad.json')) return original(input,init);
      return new Promise<Response>((_,reject)=>{
        document.body.dataset.copyState='started';
        init?.signal?.addEventListener('abort',()=>{
          document.body.dataset.copyState='cancelled';
          reject(init.signal?.reason);
        },{once:true});
      });
    };
  });
  await page.goto('/');
  try {
    await expect(page.locator('#loading')).toBeVisible();
    await page.clock.fastForward(5100);
    await expect(page.locator('body')).toHaveAttribute('data-copy-state','started');
  } finally { release(); }
  await expect(page.locator('#search-results')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-copy-state','cancelled');
  await expect(page.locator('#continuity')).toBeHidden();
});

test('un visitante nuevo ve la copia médica ante 402 y recupera la búsqueda sin recargar la web', async ({page})=>{
  await page.clock.install();
  let calls=0;
  await page.route('**/continuidad.json',route=>route.fulfill({json:{
    captured_at:'2026-01-12T18:00:00Z',items:[{...record,medical:true}],
  }}));
  await page.route('**/api/v1/records?**',route=>{
    calls++;
    return calls===1?route.fulfill({status:402,json:{}}):route.fallback();
  });
  await page.goto('/');
  const copy=page.locator('#continuity');
  await expect(copy).toContainText('Confirma vigencia');
  await expect(copy).toContainText(record.nomenclature);
  await expect(copy.locator('img')).toHaveCount(0);
  await expect(page.locator('#search-results')).toBeHidden();
  await page.clock.fastForward(15000);
  expect(calls).toBe(1);
  await page.clock.fastForward(31000);
  await expect(page.locator('#search-results')).toBeVisible();
  await expect(copy).toBeHidden();
});

test('ante 503 y copia inválida ofrece SEACE sin presentar resultados vacíos',async({page})=>{
  await page.route('**/api/v1/records?**',route=>route.fulfill({status:503,json:{}}));
  await page.route('**/continuidad.json',route=>route.fulfill({json:{
    captured_at:'2026-01-12T18:00:00Z',items:[{...record,medical:false}],
  }}));
  await page.goto('/');
  const copy=page.locator('#continuity');
  await expect(copy.getByRole('link',{name:'Buscar directamente en SEACE'})).toHaveAttribute('href',/^https:\/\/([\w.-]+\.)?seace\.gob\.pe\//);
  await expect(copy).not.toContainText(record.nomenclature);
  await expect(page.locator('#search-results')).toBeHidden();
});

test('media hora sin cambios evita al menos el 90 % de lecturas completas',async({page})=>{
  test.setTimeout(90000);
  const tick=await setupPollingClock(page);
  let checks=0;
  let reads=0;
  let statuses=0;
  await page.route('**/api/v1/collector/status',route=>{statuses++;return route.fallback();});
  await page.route('**/api/v1/records',route=>{
    checks++;
    return route.fulfill({status:200,headers:{'X-Listing-Revision':'f'.repeat(32),
      'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'X-Listing-Revision'}});
  });
  await page.route('**/api/v1/records?**',route=>{reads++;return route.fallback();});
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  for(let i=0;i<120;i++) await tick();
  expect(checks).toBe(120);
  expect(statuses).toBe(31);
  expect(reads).toBeGreaterThanOrEqual(6);
  expect(reads).toBeLessThanOrEqual(12);
  await page.locator('#refresh').click();
  await expect.poll(()=>statuses).toBe(32);
});

test('conserva los resultados cuando falla una actualización automática', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  await page.route('**/api/v1/records?**', route => route.abort());
  await page.clock.fastForward(61000);
  await expect(page.locator('#data-sync')).toContainText('Conservamos los resultados');
  await expect(page.locator('#search-results')).toBeVisible();
  await expect(page.getByRole('link', { name: record.nomenclature, exact: true })).toBeVisible();
  await expect(page.locator('#error-state')).toBeHidden();
  await expect(page.locator('#loading')).toBeHidden();
});

test('una consulta lenta del estado no retrasa las nuevas oportunidades', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.locator('#search-results')).toBeVisible();
  let releaseStatus!: () => void;
  const statusGate = new Promise<void>(resolve => { releaseStatus = resolve; });
  let statusRequested = false;
  await page.route('**/api/v1/collector/status', async route => {
    statusRequested = true;
    await statusGate;
    await route.fulfill({ json: { worker_online: false, runtime: {}, objects: {}, interval_seconds: 60, mode: '', note: '' } });
  });
  await page.route('**/api/v1/records?**', route => route.fulfill({ json: {
    items: [{ ...record, nomenclature: 'LP-ACTUALIZADA-SIN-ESPERAR-ESTADO' }], total: 1, page: 1, page_size: 20, unit: 'publicaciones',
  } }));
  try {
    await page.clock.fastForward(60001);
    await expect.poll(() => statusRequested).toBe(true);
    await expect(page.getByRole('link', { name: 'LP-ACTUALIZADA-SIN-ESPERAR-ESTADO', exact: true })).toBeVisible();
    await page.route('**/api/v1/records?**', route => route.fulfill({ json: {
      items: [{ ...record, nomenclature: 'LP-SEGUNDA-ACTUALIZACION' }], total: 1, page: 1, page_size: 20, unit: 'publicaciones',
    } }));
    await page.clock.fastForward(15001);
    await expect(page.locator('#records')).toContainText('LP-SEGUNDA-ACTUALIZACION');
  } finally { releaseStatus(); }
});

test('distingue un Python activo de consultas pausadas por SEACE y refleja la recuperación',async({page})=>{
  await page.clock.install();
  let paused=true;
  await page.route('**/api/v1/collector/status',route=>route.fulfill({json:{worker_online:true,
    runtime:{last_cycle_ok:!paused},objects:{},interval_seconds:60,mode:'consulta_periodica',note:'',
    source_access:paused ? {code:'seace_validacion_requerida',message:'Source validation',seconds:900,until:'2026-12-02T03:45:00Z'}:null}}));
  await page.goto('/#/estado');
  const panel=page.locator('.service-panel').filter({has:page.getByRole('heading',{name:'Captura de publicaciones',exact:true})});
  await expect(panel.locator('.badge')).toHaveText('Consultas pausadas');
  await expect(panel).toContainText('Próximo intento:');
  await expect(panel.locator('.badge.match')).toHaveCount(0);
  await expect(page.locator('#operations-view [data-dashboard-body]')).toHaveAttribute('aria-busy','false');
  paused=false;
  await page.clock.fastForward(30001);
  await expect(panel.locator('.badge')).toHaveText('Activo');
  await expect(panel).not.toContainText('Próximo intento:');
});

test('bases: muestra citas por página y permite conversar sin perder el documento', async ({ page }) => {
  test.setTimeout(60000);
  const documentId = 'a'.repeat(64);
  const annexId = 'b'.repeat(64);
  const claim = { text: 'La entrega es de 10 días calendario.', quote: 'El plazo de entrega es de 10 días calendario.', document_id: annexId, name: '[PDF de Word] BASES+COMPARACION+DE+PRECIOS+2+SEGUNDA+CONVOCATORIA_20261202_221105_744.doc', kind: 'pdf', page: 22 };
  await page.route('**/api/v1/records/test-record/bases**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith('/pages/23')) return route.fulfill({ status: 503, json: { detail: 'Texto temporalmente no disponible.' } });
    if (pathname.endsWith('/pages/22')) return route.fulfill({ json: { position: 22, text: 'El plazo de entrega es de 10 días calendario. Se presenta una muestra.', name: claim.name, kind: 'pdf' } });
    if (pathname.endsWith('/chat') && route.request().method() === 'POST') {
      expect(route.request().postDataJSON().document_id).toBe(documentId);
      return route.fulfill({ status: 202, json: { id: '11111111-1111-4111-8111-111111111111', status: 'pending' } });
    }
    if (pathname.includes('/chat/')) return route.fulfill({ json: { id: '11111111-1111-4111-8111-111111111111', status: 'complete', answer: { claims: [claim], requires_review: true } } });
    return route.fulfill({ json: { status: 'available', chat_online: true, documents: [
      { id: documentId, name: 'Bases administrativas de prueba.pdf', kind: 'pdf', page_count: 72, unreadable: [], original_available: true, summary_error: null, summary: { claims: [claim], requires_review: true } },
      { id: annexId, name: claim.name, kind: 'pdf', page_count: 30, unreadable: [], original_available: true, summary_error: null, summary: null }
    ] } });
  });
  await page.goto('/#/convocatoria/test-record/resumen');
  await expect(page.getByRole('heading', { name: 'Resumen ejecutivo', exact: true })).toBeVisible();
  await page.locator('.bases-summary h2').scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('bases-summary.png'), scale: 'css' });
  await page.getByRole('button', { name: `Ver página PDF 22 de ${claim.name}`, exact: true }).click();
  await expect(page.locator('[data-bases-text]')).toContainText('Se presenta una muestra.');
  await expect(page.locator('[data-bases-number]')).toHaveValue('22');
  await expect(page.locator('#bases-document-reader')).toHaveValue(annexId);
  await expect(page.locator('[data-bases-page-label]')).toContainText('Página PDF 22 de 30');
  expect(await page.locator('#record-view').evaluate(d => d.scrollWidth <= d.clientWidth + 1)).toBe(true);
  await expect(page.getByRole('link', { name: 'Abrir PDF original' })).toHaveAttribute('href', /original\.pdf#page=22$/);
  await page.locator('.bases-reader').evaluate(element => element.scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: test.info().outputPath('bases-reader.png'), scale: 'css' });
  await page.locator('[data-bases-number]').fill('23');
  await page.getByRole('button', { name: 'Ver texto', exact: true }).click();
  await expect(page.locator('[data-bases-text]')).toContainText('Texto temporalmente no disponible.');
  await expect(page.getByRole('link', { name: 'Abrir PDF original' })).toHaveAttribute('href', new RegExp(annexId + '/original\\.pdf#page=23$'));
  await page.getByRole('navigation', {name:'Herramientas de las bases'}).getByRole('link', { name: 'Preguntar', exact:true }).click();
  await expect(page.locator('#bases-document-chat')).toHaveValue(documentId);
  await page.getByLabel('Tu pregunta').fill('¿Cuál es el plazo de entrega?');
  await page.getByRole('button', { name: 'Consultar las bases', exact: true }).click();
  await expect(page.locator('[data-bases-messages]')).toContainText('La entrega es de 10 días calendario.', { timeout: 20000 });
  await expect(page.locator('#bases-document-chat')).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.bases-chat').scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('bases-with-citations.png'), fullPage: true });
});
