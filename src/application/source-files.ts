import { api,ApiError } from '../api';
import type { ApiContract } from '../contracts';
import { escapeHtml as e } from '../format';

export type FileInventory=ApiContract['attachments'];
type Reading=ApiContract['bases']['documents'][number];

export function fileReadings(documents:Reading[],inventory:FileInventory|null):Reading[] {
  if(inventory&&((inventory.files||[]).length||inventory.inventory_complete)){
    const ids=new Set((inventory.files||[]).flatMap(file=>file.reading_ids));
    return documents.filter(document=>ids.has(document.id));
  }
  return documents.filter(document=>document.kind!=='text'||/\.(txt|text)$/i.test(document.name));
}

export async function loadFileInventory(recordId:string,versionId:string|undefined,signal:AbortSignal):Promise<{inventory:FileInventory|null;notice:string}> {
  try {
    const inventory=await api('attachments',`/api/v1/records/${encodeURIComponent(recordId)}/bases/attachments${versionId?'?version_id='+encodeURIComponent(versionId):''}`,signal);
    if(inventory.record_id!==recordId||versionId&&inventory.version_id&&inventory.version_id!==versionId)throw Error('El inventario corresponde a otra versión.');
    return {inventory,notice:''};
  }catch(error){
    return {inventory:null,notice:error instanceof ApiError&&error.status===404?'':'No se pudo actualizar el inventario. Se conservan los archivos con lectura disponible.'};
  }
}

export function renderFileInventory(inventory:FileInventory|null,notice=''):string {
  if(!inventory)return notice?`<p class="quiet" role="status">${e(notice)}</p>`:'';
  const files=inventory.files||[];
  if(!files.length&&!inventory.inventory_complete)return '<p class="quiet">El inventario de archivos está pendiente. Se muestran las lecturas conservadas de archivos.</p>';
  const pending=files.some(file=>!file.reading_ids.length||file.reading_status!=='read');
  const labels={read:'Lectura disponible',partial:'Lectura parcial',pending:'Pendiente de lectura',unreadable:'Lectura no disponible en Kipu'};
  return `<details class="source-file-list" ${pending?'open':''}><summary>Archivos publicados (${files.length})</summary>${files.length?`<ul>${files.map(file=>`<li><div><strong>${e(file.name)}</strong><p>${e(file.extension.toUpperCase()||'Archivo')} · ${labels[file.reading_status]}${file.published_text?' · Publicado: '+e(file.published_text):''}</p></div>${file.reading_ids.length?`<button type="button" class="text-button" data-file-reading="${e(file.reading_ids[0]!)}">Consultar texto</button>`:''}</li>`).join('')}</ul>`:'<p>No se observaron archivos en este inventario.</p>'}<p class="quiet">${inventory.inventory_complete?'':'El inventario es parcial. ' }Los archivos añadidos después se muestran en la versión que los incorpora. Los originales se consultan en SEACE.</p></details>`;
}
