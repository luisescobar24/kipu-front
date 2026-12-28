import { expect,test,type Page } from '@playwright/test';
import { bidReport } from './fixtures/bid-brief';

const old='1'.repeat(64),latest='2'.repeat(64),base='a'.repeat(64),word='b'.repeat(64),portal='c'.repeat(64);
const record={id:'file-record',dataset:'recientes',entity:'HOSPITAL DE PRUEBA',nomenclature:'ARCHIVOS DE PRUEBA',description:'Compra de equipo médico.',year:2026,published_at:'2026-12-13T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
const sourceText='ACTUACIÓN OBSERVADA EN SEACE. Texto público conservado con su fecha.';

import { openRecordView as section } from './record-navigation';
async function fixtures(page:Page){
  await page.route('**/api/v1/**',async route=>{
    const url=new URL(route.request().url()),path=url.pathname,version=url.searchParams.get('version_id')||latest;
    let json:unknown;
    if(path.endsWith('/records/'+record.id))json=record;
    else if(path.endsWith('/bases/revisions'))json={record_id:record.id,status:'available',versions:[
      {id:latest,observed_at:'2026-12-16T12:00:00Z',inventory_complete:false,reading_complete:false,legacy:false,is_current:true,documents:3},
      {id:old,observed_at:'2026-12-13T12:00:00Z',inventory_complete:true,reading_complete:true,legacy:true,is_current:false,documents:2}],watch:{status:'complete',current_version_id:latest},changes:[],note:'Inventario de prueba, sin conexión con SEACE.'};
    else if(path.endsWith('/bases/attachments'))json={record_id:record.id,status:'available',version_id:version,inventory_complete:version===old,files:[
      {id:'d'.repeat(64),name:'Bases administrativas.pdf',extension:'pdf',source_section:'documents',reading_status:'read',reading_ids:[base]},
      ...(version===latest?[
        {id:'e'.repeat(64),name:'Respuestas.docx',extension:'docx',source_section:'clarifications',reading_status:'read',reading_ids:[word],published_text:'16/12/2026'},
        {id:'f'.repeat(64),name:'Cuadro de equipos.xlsx',extension:'xlsx',source_section:'documents',reading_status:'pending',reading_ids:[],published_text:'16/12/2026'},
      ]:[])]};
    else if(path.endsWith('/bases'))json={status:'available',chat_online:false,selected_version_id:version,current_version_id:latest,documents:[
      {id:base,name:'Bases administrativas.pdf',kind:'pdf',page_count:66,unreadable:[],summary:null,summary_error:null,original_available:false},
      {id:portal,name:'supervision_actions — 1',kind:'text',page_count:1,unreadable:[],summary:null,summary_error:null,original_available:false},
      ...(version===latest?[{id:word,name:'Respuestas.docx',kind:'docx',page_count:2,unreadable:[],summary:null,summary_error:null,original_available:false}]:[])]};
    else if(path.endsWith('/bases/brief')){
      const report=bidReport(record.id,url.searchParams.get('document_id')||base);
      report.source_version_id=version;report.fingerprint=version;
      report.fields[0]!.evidence=[{text:'Actividad observada',quote:sourceText,document_id:portal,name:'supervision_actions — 1',kind:'text',page:1}];
      json=report;
    }
    else if(path.includes('/pages/'))json={text:path.includes(portal)?sourceText:'Contenido del archivo '+(path.includes(word)?'Word':'PDF')+' en versión '+version,position:1};
    else if(path.endsWith('/bases/conversations/current'))json={id:(await route.request().headerValue('authorization'))?.slice(7),record_id:record.id,document_id:url.searchParams.get('document_id'),turns:[],version_id:version};
    else if(path.endsWith('/procedure'))json={record_id:record.id,status:'pending',resources:[],note:'Actividad de prueba.'};
    else if(path.endsWith('/metadata'))json={dictionary:{version:'test',categorias:[],nota:''},years:[2026],objects:['Bien'],coverage:{},notes:[]};
    else if(path.endsWith('/collector/status'))json={worker_online:false,runtime:{},objects:{},interval_seconds:60,mode:'consulta_periodica',note:''};
    else json={items:[],total:0,page:1,page_size:20,unit:'procesos'};
    return route.fulfill({json});
  });
}

test('muestra archivos añadidos después y conserva el inventario anterior sin incluir vistas del portal',async({page})=>{
  const writes:string[]=[];page.on('request',r=>{if(r.method()!=='GET')writes.push(r.url());});
  await fixtures(page);await page.goto('/#/convocatoria/'+record.id+'/documentos');
  const picker=page.locator('#bases-document-reader');await expect(picker.locator('option')).toHaveCount(2);
  await expect(picker).toContainText('Bases administrativas.pdf');await expect(picker).toContainText('Respuestas.docx');
  await expect(picker).not.toContainText('supervision_actions');
  const inventory=page.locator('.source-file-list');await expect(inventory).toContainText('Archivos publicados (3)');
  await expect(inventory).toContainText('Cuadro de equipos.xlsx');await expect(inventory).toContainText('Pendiente de lectura');
  await expect(page.locator('[data-record-panel="documentos"] [data-procedure-scope]')).toHaveCount(0);
  await picker.selectOption(word);await expect(page.locator('[data-bases-text]')).toContainText('Contenido del archivo Word');
  await page.locator('#source-version').selectOption(old);await expect(picker.locator('option')).toHaveCount(1);
  await expect(inventory).toContainText('Archivos publicados (1)');await expect(inventory).not.toContainText('Respuestas.docx');
  await page.locator('#source-version').selectOption(latest);await expect(picker.locator('option')).toHaveCount(2);
  expect(writes).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('conserva celdas y vacíos de una tabla OCR y limpia la tabla al cambiar de página',async({page},testInfo)=>{
  await fixtures(page);
  const cell=(row:number,column:number,text:string,row_span=1)=>({row,column,text,row_span,column_span:1,bbox:[.1,.1,.5,.5],complete:true});
  await page.route(/\/bases\/[a-f0-9]{64}\/pages\/\d+(?:\?.*)?$/,route=>{
    const second=new URL(route.request().url()).pathname.endsWith('/2');
    return route.fulfill({json:{position:second?2:1,text:second?'Segunda página sin tabla.':'Texto público de la tabla.',...(!second?{layout:{version:'grid-layout-1',limited:true,tables:[{
      id:'a'.repeat(20),bbox:[.1,.1,.9,.9],rows:3,columns:3,partial:true,cells:[
        cell(0,0,'CARGO'),cell(0,1,'PERFIL'),cell(0,2,'EXPERIENCIA'),cell(1,0,'Coordinador',2),
        cell(1,1,'Ingeniería electrónica'),cell(1,2,'Cuatro años'),{...cell(2,1,'<img src=x onerror=alert(1)>'),complete:false}]}]}}:{})}});
  });
  const writes:string[]=[];page.on('request',request=>{if(request.method()!=='GET')writes.push(request.url());});
  await page.goto('/#/convocatoria/'+record.id+'/documentos');
  const tables=page.getByRole('region',{name:'Tablas recuperadas de esta página',exact:true});
  await expect(tables).toBeVisible();await expect(tables).toContainText('Lectura parcial');
  await expect(tables).toContainText('Celda no recuperada');await expect(tables).toContainText('Revisar en el original');
  await expect(tables.getByRole('cell',{name:'Coordinador',exact:true})).toHaveAttribute('rowspan','2');
  await expect(tables.locator('img')).toHaveCount(0);
  const scroll=tables.getByRole('region',{name:'Tabla 1 de la página, desplazamiento horizontal',exact:true});
  await scroll.focus();await expect(scroll).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  if((page.viewportSize()?.width||1000)<700)expect(await scroll.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('table-layout.png'),fullPage:true});
  await page.locator('[data-bases-number]').fill('2');await page.getByRole('button',{name:'Ver texto',exact:true}).click();
  await expect(page.locator('[data-bases-text]')).toHaveText('Segunda página sin tabla.');
  await expect(tables).toHaveCount(0);expect(writes).toEqual([]);
});

test('las referencias a texto del portal abren actividad y mantienen separado el lector de archivos',async({page})=>{
  await fixtures(page);await page.goto('/#/convocatoria/'+record.id+'/resumen');
  const fact=page.locator('.bid-fact').filter({has:page.locator('[data-brief-document="'+portal+'"]')});
  await fact.locator('summary').click();await fact.locator('[data-brief-document]').click();
  await expect(page.locator('[data-procedure-text]')).toContainText(sourceText);
  await expect(page.locator('[data-record-panel="general"]')).toBeVisible();
  await section(page, 'documentos');
  await expect(page.locator('#bases-document-reader option')).toHaveCount(2);
  await expect(page.locator('#bases-document-reader')).toHaveValue(base);
  await expect(page.locator('[data-bases-text]')).toContainText('Contenido del archivo PDF');
});

test('busca solo al pedirlo, pagina resultados y descarta coincidencias de otro archivo o versión', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await fixtures(page);
  const queries: URL[] = [];
  await page.route('**/search?*', route => {
    const url = new URL(route.request().url());
    queries.push(url);
    const after = url.searchParams.get('after');
    if (url.searchParams.get('q') === 'falla') return route.fulfill({status:503,json:{}});
    return route.fulfill({json: {
      matches: url.pathname.includes(word) ? [] : [{position: after ? 15 : 4, excerpt:'PLAZO DE ENTREGA <entrega> según anexo'}],
      has_more: !after
    }});
  });
  await page.goto('/#/convocatoria/'+record.id+'/documentos');
  const search = page.locator('.reading-search');
  await search.locator('summary').click();
  const input = search.locator('input');
  await input.fill('plazo de entrega');
  expect(queries).toHaveLength(0);
  await input.press('Enter');
  const match = search.getByRole('button',{name:/Página 4/});
  await expect(match).toContainText('<entrega>');
  await expect(match.locator('mark')).toHaveText('PLAZO DE ENTREGA');
  expect(queries[0]!.pathname).toContain('/'+base+'/search');
  expect(queries[0]!.searchParams.get('version_id')).toBe(latest);
  await search.getByText('Ver más resultados').click();
  await expect(search.getByRole('button',{name:/Página 15/})).toBeFocused();
  expect(queries[1]!.searchParams.get('after')).toBe('4');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await match.click();
  await expect(page.locator('[data-bases-number]')).toHaveValue('4');
  await expect(page.locator('[data-bases-text]')).toBeFocused();
  await page.locator('#bases-document-reader').selectOption(word);
  await expect(input).toHaveValue('');
  await expect(match).toHaveCount(0);
  await input.fill('plazo');
  await input.press('Enter');
  await expect(search).toContainText('Sin coincidencias en el texto disponible');
  await input.fill('falla');
  await input.press('Enter');
  await expect(search).toContainText('No se pudo buscar');
  await page.locator('#source-version').selectOption(old);
  await expect(page.locator('#bases-document-reader option')).toHaveCount(1);
  await search.locator('summary').click();
  await expect(input).toHaveValue('');
  await input.fill('plazo');
  await input.press('Enter');
  await expect(match).toBeVisible();
  expect(queries.at(-1)!.searchParams.get('version_id')).toBe(old);
});
