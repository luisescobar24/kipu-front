/** Conservative comparisons of explicit declarations; never certify compliance. */
import type { ApiContract } from '../generated/api-contract';
import type { OfferFile,OfferEvidence,OfferFinding } from './offer-audit';
type Field=ApiContract['bid_brief']['fields'][number];
type Kind='delivery'|'experience_amount'|'expert_experience'|'maintenance_experience';
const plain=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
interface Value {amount:number;unit:string;raw:string}
const numbers:Record<string,number>={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10};

function experienceDuration(text:string,kind:Kind):Value|null {
  const normalized=plain(text);
  // Do not combine CV dates or infer equivalence between different activities.
  if(/\b(?:o|hasta|maximo|mayor|entre|adicional|acumulad\w*)\b|\d\s*[-–/]\s*\d|[-+]\s*\d/.test(normalized))return null;
  const scope=kind==='expert_experience'
    ? /\bgeneral\b/.test(normalized)&&!/\bespecific[ao]\b/.test(normalized)?'general':null
    : /\bmantenimiento preventivo\b/.test(normalized)&&!/\bcorrectivo\b/.test(normalized)?'preventive'
    : /\bmantenimiento correctivo\b/.test(normalized)&&!/\bpreventivo\b/.test(normalized)?'corrective':null;
  if(!scope)return null;
  const matches=[...text.matchAll(/\b(\d{1,3}|un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(a[ñn]os?|mes(?:es)?)\b/gi)];
  if(matches.length!==1)return null;
  const match=matches[0]!;
  // Extra numeric conditions and decimal durations require reading by a person.
  const outside=plain(text.slice(0,match.index)+text.slice(match.index!+match[0].length));
  if(/\d|\b(?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b/.test(outside))return null;
  return {amount:numbers[plain(match[1]!)]??Number(match[1]),unit:`${scope}:${plain(match[2]!).startsWith('ano')?'years':'months'}`,raw:match[0]};
}

function value(text:string,kind:Kind):Value|null {
  // Multiple values, alternatives or amounts reserved for MYPE require judgment.
  if(/\bmype\b|\bmicro\b|\balternativa|\bentre\b|\bpor item\b|\bno menor\b|\bminimo\b.*\bdias\b|\bhasta\b.*\bdesde\b/i.test(plain(text)))return null;
  if(kind==='expert_experience'||kind==='maintenance_experience')return experienceDuration(text,kind);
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
  if(field.status!=='observed'||!['delivery','experience_amount','expert_experience','maintenance_experience'].includes(field.id)||field.evidence.length!==1)return null;
  const kind=field.id as Kind;
  const expected=value(field.evidence[0]!.quote,kind);
  if(!expected)return null;
  const declarations:{value:Value;evidence:OfferEvidence}[]=[];
  for(const file of files)for(const page of file.pages) {
    // Whole labeled lines only: a quoted requirement elsewhere is not an offer.
    let offset=0;
    for(const line of page.text.split('\n')) {
      const label={
        delivery:/^\s*(?:nuestro\s+)?plazo\s+de\s+entrega\s*(?:ofertado|propuesto)?\s*:/i,
        experience_amount:/^\s*(?:nuestra\s+)?experiencia\s+del\s+postor\s*:\s*(?:monto\s+facturado\s+acumulado\s*:?\s*)?/i,
        expert_experience:/^\s*experiencia\s+general\s+del\s+personal\s+propuesto\s*:/i,
        maintenance_experience:/^\s*experiencia\s+del\s+personal\s+de\s+mantenimiento\s+(?:preventivo|correctivo)\s*:/i,
      }[kind];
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
  const personnel=kind==='expert_experience'||kind==='maintenance_experience';
  if(declared.unit!==expected.unit)return {state:'review',note:personnel
    ? 'La declaración y las bases usan unidades de duración o actividades distintas. Confirma el alcance y la persona; no se convierten ni se comparan automáticamente.'
    : 'La declaración y las bases usan monedas o tipos de día distintos. No se convierten ni se comparan automáticamente.',evidence};
  const attention=kind==='delivery'?declared.amount>expected.amount:declared.amount<expected.amount;
  return {state:attention?'attention':'review',note:attention
    ? `La declaración (${declared.raw}) ${kind==='delivery'?'supera el plazo':personnel?'es menor que la experiencia':'es menor que el monto'} ${personnel?'observada':'observado'} en las bases (${expected.raw}). Confirma ${personnel?'persona, actividad, fechas y acreditación':'ítem, condiciones y sustento'}; esta comparación no decide la admisión.`
    : `Se localizó una declaración (${declared.raw}) para contrastar con las bases (${expected.raw}). Comprueba sustento, condiciones y acreditación; el valor declarado no acredita cumplimiento.`,evidence};
}
