/** Literal EETT comparisons stay local and never establish technical equivalence. */
import type { ApiContract,Citation } from '../generated/api-contract';
import type { OfferFile,OfferEvidence,OfferFinding } from './offer-audit';

const plain=(text:string)=>text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const units='(?:posicion(?:es)?|canal(?:es)?|unidad(?:es)?|mm|cm|ml|[uμ]l|mg|kg|g|%|pruebas?(?: fotometricas?)? por hora|muestras? por hora|rpm|khz|mhz|hz|w|v)';
const measurable=new RegExp(`\\d(?:[\\d.,]*)\\s*${units}(?=\\s|[).,;]|$)`,'u');
const scalar=new RegExp(`^(?:(>=|<=|>|<|=|≥|≤|al menos|no menor (?:a|que)|no inferior a|no mayor (?:a|que)|no superior a|como minimo|como maximo)\\s*)?(\\d{1,9}(?:[.,]\\d{1,2})?)\\s*(${units})\\s*\\.?$`,'u');
interface Value {amount:number;unit:string;operator:'eq'|'min'|'max'|'gt'|'lt'}
interface Row {label:string;key:string;raw:string;quote:string;value:Value|null}
interface Requirement {row:Row;citation:Citation;ambiguousScope:boolean}
const MAX_PARAMETERS=12;
const qualitative=/^(?:material(?:es)?|composicion|acabado|superficie|esterilidad|compatibilidad|presentacion|envase|empaque|idioma|metodo(?:logia)?|principio de (?:medicion|funcionamiento))$/;

function numericValue(raw:string):Value|null {
  if(raw.length>180)return null;
  const match=plain(raw).match(scalar);
  if(!match)return null;
  const amount=Number(match[2]!.replace(',','.'));
  const operator=match[1]||'=';
  const unit=match[3]!.replace(/^posicion$/,'posiciones').replace(/^canal$/,'canales').replace(/^unidad$/,'unidades')
    .replace('μl','ul').replace(/^prueba\b/,'pruebas').replace(/\bfotometrica\b/,'fotometricas').replace(/^muestra\b/,'muestras');
  return {amount,unit,operator:operator==='>'?'gt':operator==='<'?'lt':/^(?:>=|≥|al menos|no menor|no inferior|como minimo)/.test(operator)?'min':/^(?:<=|≤|no mayor|no superior|como maximo)/.test(operator)?'max':'eq'};
}

function rows(text:string):Row[] {
  const found:Row[]=[];
  // Keep literal, contiguous lines. Do not join values from another table cell.
  for(const line of text.split('\n')) {
    if(line.length>600)continue;
    const match=line.match(/^\s*([|•*=–—\-\s]*[\p{L}][^:\n]{1,90}):\s*(.{1,400})$/u);
    if(!match)continue;
    const label=match[1]!.replace(/^[|•*=–—\-\s]+/,'').replace(/^[A-Za-z]{1,2}\s*=\s*/,'').trim();
    const key=plain(label).replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ');
    if(/^(?:modelo|marca|codigo|serie|registro|telefono|fecha|ruc)\b/.test(key))continue;
    found.push({label,key,raw:match[2]!,quote:line.trim(),value:numericValue(match[2]!)});
  }
  return found;
}

function sourceRows(source:Citation):Row[] {
  const pair=source.table_pair;
  if(!pair)return rows(source.quote);
  if(source.kind!=='pdf'||source.quote!==pair.label+'\n'+pair.value)return [];
  const label=pair.label.replace(/^[|\s]+|[|\s:]+$/g,'');
  const raw=pair.value.replace(/^[|\s]+|[|\s]+$/g,'');
  const key=plain(label);
  if(!qualitative.test(key)||!raw)return [];
  return [{label,key,raw,quote:source.quote,value:null}];
}

function signature(row:Row):string {
  return row.value?`${row.value.operator}:${row.value.amount}:${row.value.unit}`:plain(row.raw);
}

export function compareOfferSpecifications(brief:ApiContract['bid_brief'],files:OfferFile[]):OfferFinding[] {
  const field=brief.fields.find(f=>f.id==='specifications');
  if(field?.status!=='observed')return [];
  const required=new Map<string,Requirement[]>();let limited=false;
  for(const source of field.evidence)for(const row of sourceRows(source)) {
    if(!measurable.test(plain(row.raw))&&!(qualitative.test(row.key)&&/\p{L}/u.test(row.raw)))continue;
    if(!required.has(row.key)&&required.size>=MAX_PARAMETERS){limited=true;continue;}
    const entry=required.get(row.key)||[];
    const citation={...source,quote:row.quote};
    if(!entry.some(r=>r.citation.document_id===citation.document_id&&r.citation.page===citation.page&&r.citation.quote===citation.quote)) {
      entry.push({row,citation,ambiguousScope:/\b(?:item|lote)\s*\d|\bpor item\b/.test(plain(source.quote))});
    }
    required.set(row.key,entry);
  }
  if(!required.size)return [];
  const declarations=new Map<string,{row:Row;evidence:OfferEvidence}[]>();
  for(const file of files)for(const page of file.pages)for(const row of rows(page.text)) {
    if(!required.has(row.key))continue;
    const found=declarations.get(row.key)||[];
    if(found.length<4)found.push({row,evidence:{fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:row.quote}});
    // More than four declarations remain explicitly ambiguous, not silently chosen.
    else if(found.length===4)found.push({row,evidence:{fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:row.quote}});
    declarations.set(row.key,found);
  }
  const partial=!files.length||files.some(f=>!f.complete);
  const findings:OfferFinding[]=[];
  for(const [key,sources] of required) {
    const source=sources[0]!,found=declarations.get(key)||[];
    const finding:OfferFinding={id:'technical:'+key,label:'EETT · '+source.row.label,state:'review',note:'',
      evidence:found.slice(0,3).map(d=>d.evidence),requirement:source.citation,requirements:sources.slice(0,3).map(s=>s.citation)};
    const sourceValues=new Set(sources.map(s=>signature(s.row)));
    if(sources.length>3||sourceValues.size>1||sources.some(s=>s.ambiguousScope)) {
      finding.note='Hay condiciones distintas, varios ítems o más fuentes de las que muestra este detalle. Contrasta todas las referencias de las bases antes de comparar este parámetro.';
    } else if(!found.length) {
      finding.state=partial?'unknown':'not_located';
      finding.note=partial?'No se puede concluir: hay archivos pendientes o ilegibles. Localiza esta característica en tu documentación.'
        :'No se localizó una línea con esta misma denominación en el texto leído. Puede expresarse de otro modo; comprueba la ficha técnica y el sustento.';
    } else if(new Set(found.map(d=>signature(d.row))).size>1) {
      finding.state='attention';
      finding.note='Se localizaron declaraciones diferentes para esta característica. Confirma producto, ítem y configuración en cada archivo.';
    } else if(found.length>4) {
      finding.note='Hay más declaraciones de las que muestra este detalle. Revisa todos los archivos antes de contrastar esta característica.';
    } else {
      const expected=source.row.value,declared=found[0]!.row.value;
      if(qualitative.test(key)&&!measurable.test(plain(source.row.raw))&&!measurable.test(plain(found[0]!.row.raw))) {
        const same=plain(source.row.raw).trim()===plain(found[0]!.row.raw).trim();
        finding.note=`Bases: ${source.row.raw.trim()}. Texto leído: ${found[0]!.row.raw.trim()}. `
          +(same?'El texto coincide literalmente al normalizar mayúsculas y tildes. ':'Los textos son distintos. ')
          +'Confirma material, alcance, alternativas, registro sanitario y documentación. No se interpretan sinónimos ni se acredita equivalencia técnica o cumplimiento.';
      } else if(!expected||!declared||declared.operator!=='eq') {
        finding.note='La condición o el texto leído contiene rangos, alternativas, unidades no reconocidas o condiciones adicionales. Revisa el alcance; no se eligió un valor automáticamente.';
      } else if(expected.unit!==declared.unit) {
        finding.note='Las unidades del requisito y del texto leído son distintas. No se convierten ni se asume equivalencia técnica; comprueba ambas referencias.';
      } else {
        const difference=expected.operator==='min'?declared.amount<expected.amount:expected.operator==='max'?declared.amount>expected.amount
          :expected.operator==='gt'?declared.amount<=expected.amount:expected.operator==='lt'?declared.amount>=expected.amount:declared.amount!==expected.amount;
        finding.state=difference?'attention':'review';
        finding.note=`Bases: ${source.row.raw.trim().replace(/\.$/,'')}. Texto leído: ${found[0]!.row.raw.trim().replace(/\.$/,'')}. `+(difference
          ? expected.operator==='eq'?'El valor difiere del observado. Confirma si corresponde al mismo parámetro y a la misma configuración. '
            :'El valor queda fuera del límite numérico expresado. Confirma ítem, condiciones y configuración. '
          :'Se localizaron valores para contrastar con la condición citada. ')
          +'Esta comparación no acredita cumplimiento ni equivalencia técnica.';
      }
    }
    if(sources.some(s=>s.citation.table_pair))finding.note+=' La fuente es una tabla OCR. Verifica la fila, las notas y el ítem en el PDF.';
    findings.push(finding);
  }
  if(limited)findings.push({id:'technical:limit',label:'EETT · Comparación acotada',state:'review',evidence:[],
    note:`Se muestran hasta ${MAX_PARAMETERS} características numéricas o cualitativas encontradas en los extractos. Revisa también las restantes y las tablas de las EETT completas.`});
  return findings;
}
