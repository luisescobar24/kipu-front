import { expect,test } from '@playwright/test';
import { zipSync,strToU8 } from 'fflate';
import { bidReport } from './fixtures/bid-brief';
const version='1'.repeat(64);
const record={id:'offer-record',dataset:'recientes',entity:'HOSPITAL DE PRUEBA',nomenclature:'OFERTA DE PRUEBA',description:'Compra de equipo médico.',year:2026,published_at:'2026-12-13T10:00:00-05:00',object:'Bien',amount:null,currency:'PEN',medical_mask:1,review_mask:0,evidence:[],source_url:'https://prod2.seace.gob.pe/',source_id:null,version:'3',first_seen:null};
test('lee Word y PDF localmente, muestra omisiones con evidencia y elimina la selección',async({page},testInfo)=>{
  const writes:string[]=[];page.on('request',r=>{if(r.method()!=='GET')writes.push(r.url());});
  await page.route('**/api/v1/**',route=>{
    const path=new URL(route.request().url()).pathname;
    const json=path.endsWith('/records/offer-record')?record:path.endsWith('/bases/revisions')?{record_id:record.id,status:'available',versions:[{id:version,observed_at:'2026-12-13T12:00:00Z',inventory_complete:false,reading_complete:false,legacy:false,is_current:true,documents:1}],watch:{status:'complete',current_version_id:version},changes:[],note:'Lectura de prueba'}:path.endsWith('/bases/brief')?{...bidReport(record.id),source_version_id:version}:path.endsWith('/metadata')?{dictionary:{version:'test',categorias:[],nota:''},years:[2026],objects:['Bien'],coverage:{},notes:[]}:path.endsWith('/collector/status')?{worker_online:false,runtime:{},objects:{},interval_seconds:60,mode:'consulta_periodica',note:''}:{items:[],total:0,page:1,page_size:20,unit:'procesos'};
    return route.fulfill({json});
  });
  await page.goto('/#/convocatoria/offer-record/oferta');
  const xml='<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>ANEXO N° 1</w:t></w:r></w:p><w:p><w:r><w:t>Declaración jurada. RUC: 20123456789. [CONSIGNAR NOMBRE]. Presentamos nuestra propuesta para el equipo médico con los datos del postor.</w:t></w:r></w:p></w:body></w:document>';
  const pdf=Buffer.from('%PDF-1.4\n1 0 obj&lt;&lt;/Type /Catalog /Pages 2 0 R&gt;&gt;endobj\n2 0 obj&lt;&lt;/Type /Pages /Kids [3 0 R] /Count 1&gt;&gt;endobj\n3 0 obj&lt;&lt;/Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources &lt;&lt;/Font &lt;&lt;/F1 4 0 R&gt;&gt;&gt;&gt; /Contents 5 0 R&gt;&gt;endobj\n4 0 obj&lt;&lt;/Type /Font /Subtype /Type1 /BaseFont /Helvetica&gt;&gt;endobj\n5 0 obj&lt;&lt;/Length 140&gt;&gt;stream\nBT /F1 12 Tf 40 750 Td (Oferta de equipo medico. Datos del postor y certificados de experiencia para la propuesta comercial.) Tj ET\nendstream\nendobj\ntrailer&lt;&lt;/Root 1 0 R&gt;&gt;\n%%EOF'.replaceAll('&lt;','<').replaceAll('&gt;','>'));
  await page.locator('#offer-files').setInputFiles([{name:'Oferta.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(zipSync({'word/document.xml':strToU8(xml)}))},{name:'Experiencia.pdf',mimeType:'application/pdf',buffer:pdf},{name:'Condiciones.txt',mimeType:'text/plain',buffer:Buffer.from('Plazo de entrega ofertado: 45 días calendario.\nExperiencia del postor: monto facturado acumulado S/ 90,000.00.\nExperiencia general del personal propuesto: 2 años.\nExperiencia del personal de mantenimiento preventivo: un año.')}]);
  await expect(page.locator('[data-offer-status]')).toContainText('Archivos leídos',{timeout:60000});
  await page.locator('#offer-ruc').fill('20999999999');
  await page.getByRole('button',{name:'Revisar archivos',exact:true}).click();
  const report=page.locator('[data-offer-results]');await expect(report).toContainText('Posible campo sin completar');await expect(report).toContainText('RUC diferente al declarado');
  await expect(report).toContainText('supera el plazo');
  await expect(report).toContainText('es menor que el monto');
  await expect(report.getByText(/es menor que la experiencia observada/)).toHaveCount(2);
  await page.screenshot({path:testInfo.outputPath('offer-declarations.png'),fullPage:true});
  await report.getByText('Anexos identificados en el texto (1)',{exact:true}).click();
  await expect(report).toContainText('Fragmento Word 1');expect(writes).toEqual([]);
  await page.getByRole('button',{name:'Eliminar selección',exact:true}).click();await expect(report).toBeEmpty();await expect(page.locator('[data-offer-files]')).toBeEmpty();
  expect(await page.evaluate(()=>Object.values(localStorage).join(' '))).not.toContain('20123456789');
});
