import type { TableLayout } from '../generated/api-contract';
import { escapeHtml as e } from '../format';

/** Display geometry only. Neither headers nor role/profile associations are guessed. */
export function sourceTables(layout?:TableLayout|null):string {
  if(!layout?.tables.length)return '';
  return `<section class="source-tables" aria-label="Tablas recuperadas de esta página"><h3>Tablas de esta página</h3><p>Lectura OCR para contrastar con el original. Las celdas se conservan por posición; una celda vacía o pendiente no confirma que falte un requisito.</p>${layout.tables.map((table,index)=>{
    const occupied=new Set<string>();
    const cells=new Map(table.cells.map(cell=>[`${cell.row}:${cell.column}`,cell]));
    const rows=Array.from({length:table.rows},(_,row)=>{
      const columns=Array.from({length:table.columns},(_,column)=>{
        const key=`${row}:${column}`;
        if(occupied.has(key))return '';
        const cell=cells.get(key);
        if(!cell)return '<td class="source-table-pending">Celda no recuperada</td>';
        for(let r=row;r<row+cell.row_span;r++)for(let c=column;c<column+cell.column_span;c++)occupied.add(`${r}:${c}`);
        return `<td rowspan="${cell.row_span}" colspan="${cell.column_span}">${cell.text?e(cell.text):'<span class="source-table-pending">Sin texto reconocido</span>'}${!cell.complete?'<span class="source-table-review">Revisar en el original</span>':''}</td>`;
      }).join('');
      return `<tr>${columns}</tr>`;
    }).join('');
    return `<p class="source-table-hint">Desliza la tabla para ver todas las columnas.</p><div class="source-table-scroll" tabindex="0" role="region" aria-label="Tabla ${index+1} de la página, desplazamiento horizontal"><table><caption>Tabla ${index+1} · ${table.partial?'Lectura parcial':'Celdas delimitadas'} · Contrastar con el PDF</caption><tbody>${rows}</tbody></table></div>`;
  }).join('')}${layout.limited?'<p>Se alcanzó el límite de reconstrucción. Puede haber otras tablas o celdas pendientes.</p>':''}</section>`;
}
