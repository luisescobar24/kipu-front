import {expect,test} from '@playwright/test';
import {zipSync,strToU8} from 'fflate';
import {bidReport} from './fixtures/bid-brief';

const record={id:'offer-security',dataset:'recientes',entity:'HOSPITAL SINTÉTICO',nomenclature:'OFERTA DE SEGURIDAD',description:'Equipo médico de prueba.',year:2026,published_at:'2026-12-13T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
const xml=(text:string)=>`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`;
test.beforeEach(async({page})=>{
  await page.route('**/api/v1/**',route=>{
    const path=new URL(route.request().url()).pathname;
    const json=path.endsWith('/records/'+record.id)?record:path.endsWith('/bases/brief')?bidReport(record.id):path.endsWith('/bases/revisions')?{record_id:record.id,status:'pending',versions:[],changes:[]}:path.endsWith('/metadata')?{dictionary:{version:'test',categorias:[],nota:''},years:[2026],objects:['Bien'],coverage:{},notes:[]}:path.endsWith('/collector/status')?{worker_online:false,runtime:{},objects:{},interval_seconds:60,mode:'consulta_periodica',note:''}:{items:[],total:0,page:1,page_size:20,unit:'procesos'};
    return route.fulfill({json});
  });
});

test('cancela el lector Word al eliminar selección o salir, y permite leer otro archivo',async({page})=>{
  await page.addInitScript(()=>{
    const state=window as unknown as {offerWorkerStarted:number;offerWorkerStopped:number};
    state.offerWorkerStarted=0;state.offerWorkerStopped=0;
    const NativeWorker=window.Worker;
    window.Worker=class extends NativeWorker {
      postMessage(){state.offerWorkerStarted++; /* Simulate a parser still working; keep the real owned worker alive. */}
      terminate(){state.offerWorkerStopped++;super.terminate();}
    } as typeof Worker;
  });
  const writes:string[]=[];page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url());});
  await page.goto('/#/convocatoria/'+record.id+'/oferta');
  const select=()=>page.locator('#offer-files').setInputFiles({name:'Lectura en curso.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(zipSync({'word/document.xml':strToU8(xml('Archivo privado sintético para comprobar cancelación.'))}))});
  await select();await expect.poll(()=>page.evaluate(()=>(window as unknown as {offerWorkerStarted:number}).offerWorkerStarted)).toBe(1);
  await page.getByRole('button',{name:'Eliminar selección',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {offerWorkerStopped:number}).offerWorkerStopped),{timeout:3000}).toBe(1);
  await expect(page.locator('[data-offer-files]')).toBeEmpty();
  await page.locator('#offer-files').setInputFiles({name:'Nueva selección.txt',mimeType:'text/plain',buffer:Buffer.from('Formación académica: Ingeniero electrónico. ARCHIVO_LOCAL_CANCELACION_20261216')});
  await expect(page.locator('[data-offer-status]')).toContainText('Archivos leídos');
  await select();await expect.poll(()=>page.evaluate(()=>(window as unknown as {offerWorkerStarted:number}).offerWorkerStarted)).toBe(2);
  await page.getByRole('link',{name:'Volver a resultados',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {offerWorkerStopped:number}).offerWorkerStopped),{timeout:3000}).toBe(2);
  expect(writes).toEqual([]);
  expect(await page.evaluate(()=>Object.values(localStorage).join(' '))).not.toContain('ARCHIVO_LOCAL_CANCELACION_20261216');
});

test('rechaza Word ambiguo y expansión con metadatos falsos sin cargar vínculos ni interpretar entidades',async({page},testInfo)=>{
  const writes:string[]=[],leaks:string[]=[];
  page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url());});
  await page.route('https://example.invalid/**',route=>{leaks.push(route.request().url());return route.abort();});
  await page.goto('/#/convocatoria/'+record.id+'/oferta');
  const duplicate=zipSync({'word/document.xml':strToU8(xml('Primer documento de prueba con texto suficiente.')),'word/anotherx.xml':strToU8(xml('Segundo documento de prueba con contenido diferente.'))});
  const old=strToU8('word/anotherx.xml'),replacement=strToU8('word/document.xml');
  for(let i=0;i<=duplicate.length-old.length;i++)if(old.every((b,j)=>duplicate[i+j]===b))duplicate.set(replacement,i);
  const expanded=zipSync({'word/document.xml':strToU8(xml('X'.repeat(4*1024*1024+100)))});
  const data=new DataView(expanded.buffer,expanded.byteOffset,expanded.byteLength);
  for(let i=0;i<expanded.length-46;i++){
    if(data.getUint32(i,true)===0x04034b50)data.setUint32(i+22,0,true);
    if(data.getUint32(i,true)===0x02014b50)data.setUint32(i+24,0,true);
  }
  const entity=zipSync({'word/document.xml':strToU8('<!DOCTYPE document [<!ENTITY external SYSTEM "https://example.invalid/entity">]>'+xml('&external;'))});
  for(const [name,bytes,message] of [
    ['Duplicado.docx',duplicate,'componentes duplicados'],
    ['Expansión.docx',expanded,'texto expandido de un componente'],
    ['Entidad.docx',entity,'declaraciones XML no admitidas'],
  ] as const){
    await page.locator('#offer-files').setInputFiles({name,mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(bytes)});
    await expect(page.locator('[data-offer-files]')).toContainText(message,{timeout:30000});
    await expect(page.locator('[data-offer-files]')).toContainText('Lectura pendiente o parcial');
  }
  expect(writes).toEqual([]);expect(leaks).toEqual([]);
  await page.screenshot({path:testInfo.outputPath('unsafe-word-rejected.png'),fullPage:true});
});

test('detiene el trabajador PDF pendiente al eliminar la selección',async({page})=>{
  await page.addInitScript(()=>{
    const state=window as unknown as {pdfWorkerCreated:number;pdfWorkerStopped:number};
    state.pdfWorkerCreated=0;state.pdfWorkerStopped=0;
    const NativeWorker=window.Worker;
    window.Worker=class extends NativeWorker {
      constructor(url:string|URL,options?:WorkerOptions){super(url,options);state.pdfWorkerCreated++;}
      postMessage(){ /* Hold PDF initialization, as for a parser that has not answered yet. */ }
      terminate(){state.pdfWorkerStopped++;super.terminate();}
    } as typeof Worker;
  });
  await page.goto('/#/convocatoria/'+record.id+'/oferta');
  await page.locator('#offer-files').setInputFiles({name:'PDF en lectura.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n1 0 obj<</Type /Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF')});
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {pdfWorkerCreated:number}).pdfWorkerCreated)).toBe(1);
  await page.getByRole('button',{name:'Eliminar selección',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {pdfWorkerStopped:number}).pdfWorkerStopped),{timeout:3000}).toBe(1);
  await expect(page.locator('[data-offer-files]')).toBeEmpty();
  await page.locator('#offer-files').setInputFiles({name:'Recuperación.txt',mimeType:'text/plain',buffer:Buffer.from('Oferta exclusivamente sintética para comprobar recuperación tras cancelar la lectura PDF.')});
  await expect(page.locator('[data-offer-status]')).toContainText('Archivos leídos');
});
