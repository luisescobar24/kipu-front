import { expect, test, type Page } from '@playwright/test';
import { bidReport } from './fixtures/bid-brief';

const record = { id: 'bid-record', dataset: 'recientes', entity: 'HOSPITAL EXCLUSIVO DE PRUEBA', nomenclature: 'OFERTA-PRUEBA', description: 'Compra de equipo médico con mantenimiento.',
  year: 2026, published_at: '2026-12-01T10:00:00-05:00', object: 'Bien', amount: null, currency: 'PEN', medical_mask: 1, review_mask: 0, evidence: [],
  source_url: 'https://prod2.seace.gob.pe/', source_id: null, version: '3', first_seen: null };
const documentId = 'a'.repeat(64);

import { openRecordView as section } from './record-navigation';

async function fixtures(page: Page, report: (document: string) => ReturnType<typeof bidReport>) {
  await page.route('**/api/v1/**', route => {
    const url = new URL(route.request().url());
    let json: unknown;
    if (url.pathname.endsWith('/metadata')) json = { dictionary: { version: 'test', categorias: [], nota: '' }, years: [2026], objects: ['Bien'], coverage: {}, notes: [] };
    else if (url.pathname.endsWith('/collector/status')) json = { worker_online: false, runtime: {}, objects: {}, interval_seconds: 60, mode: 'consulta_periodica', note: '' };
    else if (url.pathname.endsWith('/summary')) json = { total: 1, entities: 1, medical: 1, review: 0, first_publication: record.published_at, last_publication: record.published_at, amounts: [], top_entities: [], series: [], dataset: 'all', unit: 'procesos' };
    else if (url.pathname.endsWith('/records/bid-record')) json = record;
    else if (url.pathname.endsWith('/bases/brief')) json = report(url.searchParams.get('document_id')!);
    else if (url.pathname.endsWith('/bases')) json = { status: 'available', chat_online: false, documents: [{ id: documentId, name: 'Bases médicas.pdf', kind: 'pdf', page_count: 4, unreadable: [],
      summary: { claims: [{ text: 'Extracto anterior', quote: 'Texto anterior con referencia para revisión.', document_id: documentId, name: 'Bases médicas.pdf', kind: 'pdf', page: 2 }], requires_review: true }, summary_error: null, original_available: false }] };
    else if (url.pathname.includes('/pages/')) json = { position: Number(url.pathname.split('/').at(-1)), kind: 'pdf', name: 'Bases médicas.pdf', text: 'ANEXO N° 1: formato de declaración jurada de datos del postor. Texto del formato y datos a completar conforme a las bases.' };
    else json = { items: [record], total: 1, page: 1, page_size: 20, unit: 'procesos' };
    return route.fulfill({ json });
  });
}

test('un resumen tardío respeta el foco y la cita que el usuario ya abrió',async({page})=>{
  await fixtures(page,doc=>bidReport(record.id,doc));
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/bases/brief?*',async route=>{
    await gate;
    await route.fulfill({json:bidReport(record.id,documentId)});
  });
  await page.goto('/#/convocatoria/bid-record/resumen');
  const extracts=page.locator('[data-bases-extracts]');
  const citation=extracts.getByRole('button',{name:/Ver página PDF 2/});
  try{
    await expect(page.locator('[data-bid-brief]')).toContainText('Leyendo condiciones');
    await extracts.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(citation).toBeVisible();
    await citation.focus();
  }finally{release();}
  await expect(page.getByRole('region',{name:'Resumen para preparar tu oferta',exact:true})).toBeVisible();
  await expect(citation).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#bases-page-number')).toHaveValue('2');
  await expect(page.locator('[data-bases-text]')).toContainText('ANEXO');
});

test('advierte importes distintos con sus fuentes sin elegir un monto ni crear trabajos',async({page},testInfo)=>{
  const writes:string[]=[];page.on('request',r=>{if(r.method()!=='GET')writes.push(r.url());});
  const literal='Experiencia del postor: S/ 20,000.00 (Noventa mil con 00/100 soles).';
  await fixtures(page,document=>{
    const value=bidReport(record.id,document),field=value.fields.find(f=>f.id==='experience_amount')!;
    field.status='review';field.evidence[0]!.quote=literal;
    value.source_issues=[{id:'source-discrepancy',kind:'amount_words_disagree',field_ids:['experience_amount'],
      numeric_text:'S/ 20,000.00',written_text:'Noventa mil con 00/100 soles',evidence:[field.evidence[0]!]}];
    return value;
  });
  await page.route('**/api/v1/records/bid-record/bases/*/pages/*',route=>route.fulfill({json:{
    text:literal,position:Number(new URL(route.request().url()).pathname.split('/').at(-1)),kind:'pdf',name:'Bases médicas.pdf'}}));
  await page.goto('/#/convocatoria/bid-record/resumen');
  const panel=page.getByRole('region',{name:'Importes por verificar',exact:true});
  await expect(panel).toContainText('S/ 20,000.00');await expect(panel).toContainText('Noventa mil');
  const fact=page.locator('.bid-fact').filter({has:page.locator('.bid-fact-label',{hasText:'Monto y acreditación de la experiencia'})});
  await expect(fact).toContainText('Condición por revisar en las fuentes');
  await panel.locator('summary').first().click();
  await panel.scrollIntoViewIfNeeded();await page.screenshot({path:testInfo.outputPath('source-amount-issue.png'),fullPage:true});
  await panel.locator('[data-brief-document]').first().click();
  await expect(page.locator('[data-bases-text]')).toContainText(literal);
  expect(writes).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
});

test('resumen distingue mínimos, puntos y anexos, conserva la pregunta y abre el formato citado', async ({ page }, testInfo) => {
  const calls: URL[] = []; const writes: string[] = [];
  await fixtures(page, document => { calls.push(new URL(`https://test.invalid/?document_id=${document}`)); return bidReport(record.id, document); });
  page.on('request', request => { if (request.method() === 'POST') writes.push(request.url()); });
  await page.goto('/#/convocatoria/bid-record/asistente');
  await page.locator('[data-bases-question]').fill('Mi pregunta conservada sobre el mantenimiento');
  expect(calls).toHaveLength(0);
  await section(page, 'resumen');
  const root = page.locator('[data-bid-brief]');
  await expect(root.getByRole('region', { name: 'Resumen para preparar tu oferta', exact: true })).toBeVisible();
  await expect(root).toContainText('dos años en mantenimiento');
  await expect(root).toContainText('precio 40 de 100 puntos');
  await expect(root).toContainText('otros factores 60 de 100');
  await expect(root.locator('.bid-factor-table tbody tr').filter({ hasText: 'B. PLAZO DE ENTREGA' })).toContainText('20 puntos');
  await root.locator('[data-brief-group="documents"] > summary').click();
  await root.locator('.bid-document-group').first().locator('summary').first().click();
  await root.locator('[data-brief-check="annex-one"]').check();
  await expect(root.locator('[data-brief-progress]')).toContainText('1 de 5');
  await root.locator('.bid-requirement-source').first().locator('summary').click();
  await root.getByRole('button', { name: /Ver formato del anexo/ }).click();
  await expect(page.locator('[data-bases-text]')).toContainText('formato de declaración jurada');
  await section(page, 'asistente');
  await expect(page.locator('[data-bases-question]')).toHaveValue('Mi pregunta conservada sobre el mantenimiento');
  expect(writes).toEqual([]);
  await section(page, 'resumen');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await root.locator('[data-brief-group="scoring"] > summary').click();
  await root.getByRole('heading', { name: 'Dónde se obtienen puntos', exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('bid-summary.png') });
});

test('revisión personal se recupera y se invalida al cambiar la lectura de las bases', async ({ page }) => {
  let fingerprint = 'first-reading';
  await fixtures(page, document => ({ ...bidReport(record.id, document), fingerprint }));
  await page.goto('/#/convocatoria/bid-record/resumen');
  const root = page.locator('[data-bid-brief]');
  await root.locator('[data-brief-group="documents"] > summary').click();
  await root.locator('.bid-document-group').first().locator('summary').first().click();
  await root.locator('[data-brief-check="annex-one"]').check();
  await page.reload();
  await root.locator('[data-brief-group="documents"] > summary').click();
  await root.locator('.bid-document-group').first().locator('summary').first().click();
  await expect(root.locator('[data-brief-check="annex-one"]')).toBeChecked();
  fingerprint = 'changed-reading';
  await page.getByRole('button', { name: 'Actualizar resumen', exact: true }).click();
  await expect(root).toContainText('La lectura de las bases cambió');
  await root.locator('[data-brief-group="documents"] > summary').click();
  await root.locator('.bid-document-group').first().locator('summary').first().click();
  await expect(root.locator('[data-brief-check="annex-one"]')).not.toBeChecked();
  await expect(root.locator('[data-brief-progress]')).toContainText('0 de 5');
});

test('rechaza análisis de otra convocatoria y recupera condiciones por verificar sin inventar puntos', async ({ page }) => {
  let invalid = true;
  await fixtures(page, document => {
    const report = bidReport(invalid ? 'another-record' : record.id, document);
    report.scoring = null; report.factors[1]!.maximum_points = null;
    report.fields[5]!.status = 'not_found'; report.fields[5]!.evidence = [];
    return report;
  });
  await page.goto('/#/convocatoria/bid-record/resumen');
  const root = page.locator('[data-bid-brief]');
  await expect(root).toContainText('El análisis no corresponde a la versión seleccionada');
  await expect(root.locator('[data-brief-check]')).toHaveCount(0);
  await expect(page.locator('[data-bases-summary]')).toContainText('Texto anterior con referencia');
  invalid = false;
  await root.getByRole('button', { name: 'Reintentar análisis', exact: true }).click();
  await expect(root.locator('.bid-factor-table tbody tr').filter({ hasText: 'B. PLAZO DE ENTREGA' })).toContainText('Por verificar');
  await expect(root.locator('.bid-factor-table tbody tr').filter({ hasText: 'B. PLAZO DE ENTREGA' }).locator('td').first()).toHaveText('Por verificar');
  await expect(root.locator('.bid-fact').filter({ hasText: 'Experiencia de quien realiza el mantenimiento' })).toContainText('Por verificar en las bases');
});
