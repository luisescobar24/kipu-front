import { describe,it,expect } from 'vitest';
import { fileReadings,readingLength,readingLabel,renderFileInventory,type FileInventory } from '../src/application/source-files';
import type { ApiContract } from '../src/contracts';

const readings:ApiContract['bases']['documents']=[
  {id:'a'.repeat(64),name:'Bases administrativas.pdf',kind:'pdf',page_count:66,unreadable:[],summary:null,summary_error:null,original_available:false},
  {id:'b'.repeat(64),name:'supervision_actions — 1',kind:'text',page_count:1,unreadable:[],summary:null,summary_error:null,original_available:false},
  {id:'c'.repeat(64),name:'Respuesta.docx',kind:'docx',page_count:2,unreadable:[],summary:null,summary_error:null,original_available:false},
  {id:'d'.repeat(64),name:'Aclaraciones.txt',kind:'text',page_count:1,unreadable:[],summary:null,summary_error:null,original_available:false},
];
function inventory():FileInventory {return {record_id:'record',status:'available',inventory_complete:false,files:[
  {id:'1'.repeat(64),name:'Bases administrativas.pdf',extension:'pdf',source_section:'documents',reading_status:'read',reading_ids:['a'.repeat(64)]},
  {id:'2'.repeat(64),name:'Respuesta.docx',extension:'docx',source_section:'documents',reading_status:'read',reading_ids:['c'.repeat(64)]},
  {id:'3'.repeat(64),name:'Cuadro técnico.xlsx',extension:'xlsx',source_section:'documents',reading_status:'pending',reading_ids:[]},
  {id:'4'.repeat(64),name:'Aclaraciones.txt',extension:'txt',source_section:'documents',reading_status:'read',reading_ids:['d'.repeat(64)]},
]};}

describe('archivos del expediente',()=>{
  it('muestra etapa y fecha para nombres largos de SEACE y conserva el original',()=>{
    const info=inventory(), file=info.files![0]!, reading=readings[0]!;
    const name='25.+76142862basesINTEGRADASlicitacionpublicaabreviadaparabienes++copia_20261215.pdf';
    file.name=name;file.published_text='15/12/2026 10:20';file.stage='Integración de las Bases';
    const doc={...reading,name};
    expect(readingLabel(doc,info)).toBe('Bases integradas · 15/12/2026');
    expect(renderFileInventory(info)).toContain(name);
    expect(readingLabel(doc,null)).toBe(name);
    file.stage='Convocatoria';
    expect(readingLabel(doc,info)).toBe(name);
    file.name='23.+76142862basesestandarlicitacionpublicaabreviadaparabienes_20261203.pdf';
    expect(readingLabel({...doc,name:file.name},info)).toBe('Bases iniciales · 15/12/2026');
    file.stage='Absolución de consultas y observaciones';
    file.name='11122026_093156_Acta_No_Formulacion_Convocatoria_1060522.pdf';
    expect(readingLabel({...doc,name:file.name},info)).toContain('Acta de no formulación');
    expect(readingLength({...doc,page_count:1})).toBe('1 página PDF');
  });

  it('separa vistas del portal y admite archivos reales de texto y Word',()=>{
    expect(fileReadings(readings,inventory()).map(d=>d.id)).toEqual(['a'.repeat(64),'c'.repeat(64),'d'.repeat(64)]);
    expect(fileReadings(readings,null).map(d=>d.id)).toEqual(['a'.repeat(64),'c'.repeat(64),'d'.repeat(64)]);
  });
  it('mantiene visible el nuevo archivo sin lectura sin confundirlo con una página consultable',()=>{
    const html=renderFileInventory(inventory());
    expect(html).toContain('Archivos publicados (4)');expect(html).toContain('Cuadro técnico.xlsx');expect(html).toContain('Pendiente de lectura');
    expect(html.match(/data-file-reading=/g)).toHaveLength(3);
    expect(html).not.toContain('supervision_actions');
  });
  it('no oculta las bases conservadas cuando todavía falta el inventario',()=>{
    expect(fileReadings(readings,{record_id:'record',status:'pending',files:[]})).toHaveLength(3);
    expect(renderFileInventory({record_id:'record',status:'pending',files:[]})).toContain('inventario de archivos está pendiente');
  });
  it('escapa los nombres de archivo y las fechas capturadas',()=>{
    const data=inventory();data.files![0]!.name='<script>bad()</script>.pdf';data.files![0]!.published_text='<img src=x>';
    const html=renderFileInventory(data);expect(html).not.toContain('<script>');expect(html).not.toContain('<img');
  });
});
