import { describe,expect,it } from 'vitest';
import type { TableLayout } from '../src/generated/api-contract';
import { sourceTables } from '../src/views/source-tables';

export function layoutFixture():TableLayout {
  const cell=(row:number,column:number,text:string,row_span=1)=>({row,column,text,row_span,column_span:1,bbox:[.1,.1,.5,.5] as [number,number,number,number],complete:true});
  return {version:'grid-layout-1',limited:true,tables:[{id:'a'.repeat(20),bbox:[.1,.1,.9,.9],rows:3,columns:3,partial:true,cells:[
    cell(0,0,'CARGO'),cell(0,1,'PERFIL'),cell(0,2,'EXPERIENCIA'),
    cell(1,0,'Coordinador',2),cell(1,1,'Ingeniería electrónica'),cell(1,2,'Cuatro años'),
    {...cell(2,1,'<img src=x onerror=alert(1)>'),complete:false}]}]};
}

describe('tablas recuperadas con límites explícitos',()=>{
  it('conserva filas y celdas combinadas, sin inventar encabezados ni cargos',()=>{
    const html=sourceTables(layoutFixture());
    expect(html).toContain('rowspan="2"');expect(html).toContain('Lectura parcial');
    expect(html).toContain('Celda no recuperada');expect(html).toContain('Revisar en el original');
    expect(html).toContain('Se alcanzó el límite');expect(html.match(/Coordinador/g)).toHaveLength(1);
    expect(html).not.toContain('<th');
  });
  it('escapa el contenido del documento y conserva las lecturas antiguas sin tablas',()=>{
    expect(sourceTables(layoutFixture())).toContain('&lt;img');
    expect(sourceTables(layoutFixture())).not.toContain('<img');
    expect(sourceTables()).toBe('');expect(sourceTables({version:'grid-layout-1',limited:false,tables:[]})).toBe('');
  });
});
