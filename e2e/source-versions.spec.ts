import { expect,test } from '@playwright/test';
import { bidReport } from './fixtures/bid-brief';
const record={id:'version-record',dataset:'recientes',entity:'HOSPITAL DE PRUEBA',nomenclature:'VERSIONES DE PRUEBA',description:'Compra de equipo médico.',year:2026,published_at:'2026-12-13T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
test('cambia el contexto completo conservando el PDF y el foco de teclado',async({page},testInfo)=>{
  const old='1'.repeat(64),current='2'.repeat(64),doc='a'.repeat(64),reads:string[]=[];
  await page.route('**/api/v1/**',route=>{
    const url=new URL(route.request().url()),path=url.pathname;let json:unknown;
    if(path.endsWith('/records/version-record'))json=record;
    else if(path.endsWith('/bases/revisions'))json={record_id:record.id,status:'available',versions:[{id:current,observed_at:'2026-12-13T12:00:00Z',inventory_complete:false,reading_complete:false,legacy:false,is_current:true,documents:1},{id:old,observed_at:'2026-12-12T12:00:00Z',inventory_complete:false,reading_complete:false,legacy:true,is_current:false,documents:1}],watch:{status:'retry',current_version_id:current,error_code:'database_capacity_exceeded',checked_at:'2026-12-15T17:00:00Z',last_attempt_at:'2026-12-15T16:59:00Z',last_success_at:'2026-12-13T12:00:00Z'},changes:[],note:'Lectura de prueba'};
    else if(path.endsWith('/bases/brief')){const version=url.searchParams.get('version_id')!;reads.push(version);json={...bidReport(record.id,doc),source_version_id:version,fingerprint:version};}
    else if(path.endsWith('/bases'))json={status:'available',chat_online:false,selected_version_id:url.searchParams.get('version_id')||current,current_version_id:current,documents:[{id:doc,name:'Bases médicas.pdf',kind:'pdf',page_count:4,unreadable:[],summary:null,summary_error:null,original_available:true}]};
    else if(path.endsWith('/metadata'))json={dictionary:{version:'test',categorias:[],nota:''},years:[2026],objects:['Bien'],coverage:{},notes:[]};
    else if(path.endsWith('/collector/status'))json={worker_online:false,runtime:{},objects:{},interval_seconds:60,mode:'consulta_periodica',note:''};
    else json={items:[],total:0,page:1,page_size:20,unit:'procesos'};
    return route.fulfill({json});
  });
  await page.goto('/#/convocatoria/version-record/resumen');
  const select=page.getByRole('combobox',{name:'Versión del expediente',exact:true});
  await expect(select).toHaveValue(current);await expect.poll(()=>reads.includes(current)).toBe(true);
  const original = page.locator('[data-bases-original]');
  await expect(original).toHaveAttribute('href', new RegExp('original[.]pdf[?]version_id='+current+'#page=1$'));
  await select.selectOption(old);await expect.poll(()=>reads.includes(old)).toBe(true);
  await expect(original).toHaveAttribute('href', new RegExp('original[.]pdf[?]version_id='+old+'#page=1$'));
  await expect(page.locator('.source-version-note')).toContainText('versión conservada');
  await expect(page.locator('.source-version-note')).toContainText('límite de almacenamiento');
  await page.getByText('Cambios y cobertura del expediente',{exact:true}).click();
  const history=page.locator('.source-version-history');
  await expect(history).toContainText('Último intento registrado:');
  await expect(history).toContainText('Última observación exitosa de SEACE:');
  await expect(history).not.toContainText('Última comprobación:');
  await page.screenshot({path:testInfo.outputPath('watch-observations.png'),fullPage:true});
  await expect(page.locator('[data-bases-document-summary]')).toHaveCount(0); // No duplicate control IDs.
  const box=await select.boundingBox();expect(box!.x+box!.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  await select.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
  await expect(select).toBeFocused();
  await page.getByRole('button',{name:'Actualizar estado',exact:true}).click();
  await expect(select).toHaveValue(old);await expect(page.locator('[data-bases-select]').first()).toHaveValue(doc);
});
