/** Conservative comparisons of explicit declarations; never certify compliance. */
import type { ApiContract } from '../generated/api-contract';
import type { OfferFile,OfferEvidence,OfferFinding } from './offer-audit';
type Field=ApiContract['bid_brief']['fields'][number];
const plain=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
interface Value {amount:number;unit:string;raw:string}

function value(text:string,kind:'delivery'|'experience_amount'):Value|null {
  // Multiple values, alternatives or amounts reserved for MYPE require judgment.
  if(/\bmype\b|\bmicro\b|\balternativa|\bentre\b|\bpor item\b|\bno menor\b|\bminimo\b.*\bdias\b|\bhasta\b.*\bdesde\b/i.test(plain(text)))return null;
  const matches=[...text.matchAll(kind==='delivery'?/\b(\d{1,4})\s+d[ií]as?\s+(calendario|h[aá]biles?)\b/gi:/(S\s*\/\.?|PEN|USD|US\s*\$)\s*(\d(?:[\d.,]*\d)?)/gi)];
  if(matches.length!==1)return null;
  const match=matches[0]!;
  if(kind==='delivery')return {amount:Number(match[1]),unit:plain(match[2]!).startsWith('calendario')?'calendar':'business',raw:match[0]};
  const raw=match[2]!;
  // Accept unambiguous decimal values and correctly grouped thousands only.
  if(!/^(?:\d+|\d+\.\d{2}|\d+,\d{2}|\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\d{1,3}(?:\.\d{3})+(?:,\d{2})?)$/.test(raw))return null;
  const lastComma=raw.lastIndexOf(','),lastDot=raw.lastIndexOf('.');
  const decimal=lastComma>lastDot&&raw.length-lastComma===3?',':lastDot>lastComma&&raw.length-lastDot===3?'.':null;
  const canonical=decimal?raw.slice(0,raw.lastIndexOf(decimal)).replace(/[.,]/g,'')+'.'+raw.slice(raw.lastIndexOf(decimal)+1):raw.replace(/[.,]/g,'');
  const amount=Number(canonical);
  if(!Number.isFinite(amount)||amount>1e12)return null;
  return {amount,unit:/^(?:usd|us)/i.test(match[1]!)?'USD':'PEN',raw:match[0]};
}

export function compareOfferDeclaration(field:Field,files:OfferFile[]):Pick<OfferFinding,'state'|'note'|'evidence'>|null {
  if(field.status!=='observed'||!['delivery','experience_amount'].includes(field.id)||field.evidence.length!==1)return null;
  const kind=field.id as 'delivery'|'experience_amount';
  const expected=value(field.evidence[0]!.quote,kind);
  if(!expected)return null;
  const declarations:{value:Value;evidence:OfferEvidence}[]=[];
  for(const file of files)for(const page of file.pages) {
    // Whole labeled lines only: a quoted requirement elsewhere is not an offer.
    let offset=0;
    for(const line of page.text.split('\n')) {
      const label=kind==='delivery'?/^\s*(?:nuestro\s+)?plazo\s+de\s+entrega\s*(?:ofertado|propuesto)?\s*:/i:/^\s*(?:nuestra\s+)?experiencia\s+del\s+postor\s*:\s*(?:monto\s+facturado\s+acumulado\s*:?\s*)?/i;
      const observed=label.test(plain(line))?value(line,kind):null;
      if(observed)declarations.push({value:observed,evidence:{fileId:file.id,fileName:file.name,kind:file.kind,position:page.position,quote:page.text.slice(offset,offset+line.length)}});
      offset+=line.length+1;
      if(declarations.length>=20)return null;
    }
  }
  if(!declarations.length)return null;
  const evidence=declarations.slice(0,3).map(d=>d.evidence);
  const distinct=new Set(declarations.map(d=>`${d.value.unit}:${d.value.amount}`));
  if(distinct.size>1)return {state:'attention',note:'Se localizaron declaraciones diferentes para esta condición. Comprueba a qué ítem y documento pertenece cada una antes de presentar la oferta.',evidence};
  const declared=declarations[0]!.value;
  if(declared.unit!==expected.unit)return {state:'review',note:'La declaración y las bases usan monedas o tipos de día distintos. No se convierten ni se comparan automáticamente.',evidence};
  const attention=kind==='delivery'?declared.amount>expected.amount:declared.amount<expected.amount;
  return {state:attention?'attention':'review',note:attention
    ? `La declaración (${declared.raw}) ${kind==='delivery'?'supera el plazo':'es menor que el monto'} observado en las bases (${expected.raw}). Confirma ítem, condiciones y sustento; esta comparación no decide la admisión.`
    : `Se localizó una declaración (${declared.raw}) para contrastar con las bases (${expected.raw}). Comprueba sustento, condiciones y acreditación; el valor declarado no acredita cumplimiento.`,evidence};
}
