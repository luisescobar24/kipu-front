import { expect,test,type Page } from '@playwright/test';

const record={id:'procedure-record',dataset:'recientes',entity:'HOSPITAL DE PRUEBA',nomenclature:'LP-EXPEDIENTE-2026',
  description:'Equipo médico',year:2026,published_at:'2026-12-12T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',
  medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
const report={record_id:record.id,status:'available',observed_at:'2026-12-12T18:00:00Z',resources:[
  {kind:'documents',label:'Documentos del procedimiento',status:'available',complete:true,observed_at:'2026-12-12T15:00:00Z',checked_at:'2026-12-12T15:00:00Z',source_url:record.source_url,note:'',
    entries:[{id:'doc-one',title:'Bases integradas <script>dato</script>',cells:[{label:'Documento',value:'Bases integradas'},{label:'Publicación',value:'12/12/2026'}]}]},
  {kind:'clarifications',label:'Consultas y observaciones',status:'partial',complete:false,observed_at:'2026-12-11T15:00:00Z',checked_at:'2026-12-12T18:00:00Z',source_url:record.source_url,note:'Se conserva la lectura anterior; la última consulta fue parcial.',
    entries:[{id:'question-one',title:'Consulta sobre mantenimiento',cells:[{label:'Asunto',value:'Mantenimiento del equipo'}]}]},
  {kind:'supervision_letters',label:'Oficios de supervisión',status:'not_visible',complete:false,observed_at:'2026-12-12T18:00:00Z',checked_at:'2026-12-12T18:00:00Z',entries:[],note:'El acceso no estaba visible en la lectura pública.',source_url:record.source_url},
]};

async function fixtures(page:Page,read:()=>unknown){
  await page.route('**/api/v1/**',route=>{
    const url=new URL(route.request().url());let body:unknown;
    if(url.pathname.endsWith('/procedure')){const value=read();return value===null ? route.fulfill({status:503,json:{detail:'temporarily_unavailable'}}):route.fulfill({json:value});}
    if(url.pathname.endsWith('/records/'+record.id))body=record;
    else if(url.pathname.endsWith('/metadata'))body={dictionary:{version:'test',categorias:[],nota:''},years:[2026],objects:['Bien'],coverage:{},notes:[]};
    else if(url.pathname.endsWith('/collector/status'))body={worker_online:false,runtime:{},objects:{},interval_seconds:60,mode:'consulta_periodica',note:''};
    else if(url.pathname.endsWith('/bases'))body={status:'pending',documents:[],chat_online:false};
    else if(url.pathname.endsWith('/intelligence'))body={status:'pending',record_id:record.id};
    else body={items:[record],total:1,page:1,page_size:20,unit:'publicaciones'};
    return route.fulfill({json:body});
  });
}

test('agrupa la actividad, conserva la fecha del dato y distingue una lectura parcial de un acceso no visible',async({page})=>{
  let reads=0;const writes:string[]=[];
  await fixtures(page,()=>{reads++;return report;});
  page.on('request',request=>{if(request.method()!=='GET')writes.push(request.url());});
  await page.goto('/#/convocatoria/'+record.id);
  const slot=page.locator('[data-procedure-scope="all"]');
  const activity=page.locator('[data-procedure-disclosure] > summary');
  await expect(activity).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(reads).toBe(0);
  await activity.focus();
  await page.keyboard.press('Enter');
  await expect(slot.getByRole('heading',{name:'Actividad de la convocatoria'})).toBeVisible();
  await expect(slot.getByText('Bases integradas <script>dato</script>',{exact:true})).toBeHidden();
  await slot.getByText('Documentos y aclaraciones',{exact:true}).click();
  await expect(slot.getByText('Bases integradas <script>dato</script>',{exact:true})).toBeVisible();
  expect(await slot.locator('script').count()).toBe(0);
  await expect(slot).toContainText('Datos observados:');await expect(slot).toContainText('Último intento:');
  await expect(slot.getByText(/Lectura parcial/)).toBeVisible();
  await slot.getByText('Supervisión',{exact:true}).click();
  await expect(slot.getByText(/Acceso público no visible/)).toBeVisible();
  await expect(slot.getByText('Sin registros en la lectura',{exact:true})).not.toBeVisible();
  await slot.getByText('Consulta sobre mantenimiento',{exact:true}).focus();
  await page.keyboard.press('Enter');
  await expect(slot.getByText('Mantenimiento del equipo',{exact:true})).toBeVisible();
  await activity.click();
  await expect(slot).toBeHidden();
  await activity.click();
  await expect(slot.getByText('Mantenimiento del equipo',{exact:true})).toBeVisible();
  expect(reads).toBe(1);expect(writes).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('recupera un fallo de actividad sin escribir trabajos ni presentar la ausencia como cero documentos',async({page})=>{
  let reads=0;
  await fixtures(page,()=>++reads===1?null:{record_id:record.id,status:'pending',resources:[],note:'Lectura de actividad pendiente.'});
  await page.goto('/#/convocatoria/'+record.id);
  await page.locator('[data-procedure-disclosure] > summary').click();
  const retry=page.getByRole('button',{name:'Reintentar actividad',exact:true});
  await expect(retry).toBeVisible();await retry.click();
  await expect(page.locator('[data-procedure-scope="all"]')).toContainText('Lectura de actividad pendiente.');
  await expect(retry).not.toBeVisible();expect(reads).toBe(2);
});
