import { expect,test,type Page } from '@playwright/test';
import { bidReport } from './fixtures/bid-brief';

const old='1'.repeat(64),latest='2'.repeat(64),base='a'.repeat(64),word='b'.repeat(64),portal='c'.repeat(64);
const record={id:'file-record',dataset:'recientes',entity:'HOSPITAL DE PRUEBA',nomenclature:'ARCHIVOS DE PRUEBA',description:'Compra de equipo médico.',year:2026,published_at:'2026-12-13T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
const sourceText='ACTUACIÓN OBSERVADA EN SEACE. Texto público conservado con su fecha.';

async function section(page:Page,id:string,label:string){
  const select=page.getByRole('combobox',{name:'Sección de la convocatoria',exact:true});
  if(await select.isVisible())await select.selectOption(id);
  else await page.getByRole('navigation',{name:'Secciones de la convocatoria'}).getByRole('link',{name:label,exact:true}).click();
}
async function fixtures(page:Page){
  await page.route('**/api/v1/**',route=>{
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
    else if(path.includes('/bases/conversations/'))json={id:path.split('/').at(-1),record_id:record.id,document_id:url.searchParams.get('document_id'),turns:[],version_id:version};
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

test('las referencias a texto del portal abren actividad y mantienen separado el lector de archivos',async({page})=>{
  await fixtures(page);await page.goto('/#/convocatoria/'+record.id+'/resumen');
  const fact=page.locator('.bid-fact').filter({has:page.locator('[data-brief-document="'+portal+'"]')});
  await fact.locator('summary').click();await fact.locator('[data-brief-document]').click();
  await expect(page.locator('[data-procedure-text]')).toContainText(sourceText);
  await expect(page.locator('[data-record-panel="general"]')).toBeVisible();
  await section(page,'documentos','Bases y documentos');
  await expect(page.locator('#bases-document-reader option')).toHaveCount(2);
  await expect(page.locator('#bases-document-reader')).toHaveValue(base);
  await expect(page.locator('[data-bases-text]')).toContainText('Contenido del archivo PDF');
});
