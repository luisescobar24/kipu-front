import { expect,it } from 'vitest';
import { renderProcedure } from '../src/application/procedure-resources';
import type { ApiContract } from '../src/generated/api-contract';

const report:ApiContract['procedure']={record_id:'record',status:'available',observed_at:'2026-12-12T12:00:00Z',note:'',resources:[{
  kind:'general_actions',label:'Actuaciones del procedimiento',status:'partial',complete:false,
  source_url:'https://prod2.seace.gob.pe/',observed_at:'2026-12-10T12:00:00Z',checked_at:'2026-12-12T12:00:00Z',
  note:'Datos de la observación anterior.',entries:[{id:'a',title:'Documento publicado',cells:[{label:'Descripción',value:'<script>alert(1)</script>'}]}],
}]};

it('groups procedure records and keeps partial observations explicit and escaped',()=>{
  const html=renderProcedure(report);
  expect(html).toContain('Actuaciones e historial del procedimiento');
  expect(html).toContain('Lectura parcial');
  expect(html).toContain('Datos de la observación anterior.');
  expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<script>');
});

it('shows pending as pending and filters each task to its own information',()=>{
  expect(renderProcedure({...report,status:'pending',resources:[]})).toContain('pendiente');
  expect(renderProcedure(report,'documents')).not.toContain('Documento publicado');
  expect(renderProcedure(report,'review')).toContain('Documento publicado');
});
