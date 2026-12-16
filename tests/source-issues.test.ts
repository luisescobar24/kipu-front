import {expect,it} from 'vitest';
import {bidReport} from '../e2e/fixtures/bid-brief';
import {parseContract} from '../src/contracts';
import {renderBidBrief} from '../src/views/bid-brief';
import {auditOffer,type OfferFile} from '../src/domain/offer-audit';

function report(){
  const value=bidReport();const field=value.fields.find(f=>f.id==='experience_amount')!;
  const cite={...field.evidence[0]!,quote:'Experiencia: S/ 20,000.00 (Noventa mil con 00/100 soles)'};
  value.source_issues=[{id:'disputed',kind:'amount_words_disagree',field_ids:['experience_amount'],
    numeric_text:'S/ 20,000.00',written_text:'Noventa mil con 00/100 soles',
    evidence:[cite,{...cite,document_id:'b'.repeat(64),name:'Aclaración.pdf',page:5}]}];
  field.evidence=[{...cite,quote:'Experiencia exigida: S/ 90,000.00.'}];return value;
}

it('accepts old responses without issues and the additive typed issue with its sources',()=>{
  expect(parseContract('bid_brief',bidReport()).source_issues).toBeUndefined();
  expect(parseContract('bid_brief',report()).source_issues![0]!.evidence).toHaveLength(2);
  const html=renderBidBrief(report(),new Set(),false);
  expect(html).toContain('Importes por verificar');expect(html).toContain('S/ 20,000.00');
  expect(html).toContain('Noventa mil');expect(html).toContain('data-brief-page="5"');
});

it('blocks automatic offer amount comparison even if a disputed field arrives as observed',()=>{
  const value=report();const file:OfferFile={id:'private',name:'Oferta.txt',kind:'text',complete:true,note:'',
    pages:[{position:1,text:'Experiencia del postor: S/ 30,000.00'}]};
  const result=auditOffer(value,[file]);
  const alert=result.find(f=>f.id==='source-issue:disputed')!;
  expect(alert.state).toBe('attention');expect(alert.requirements).toHaveLength(2);
  expect(result.find(f=>f.id==='manual:experience_amount')!.note).toContain('discrepancia');
  expect(result.find(f=>f.id==='manual:experience_amount')!.evidence).toEqual([]);
});

it('renders source text literally and keeps unknown issue kinds outside the contract',()=>{
  const value=report();value.source_issues![0]!.written_text='<img src="https://example.invalid/source-issue">';
  const html=renderBidBrief(value,new Set(),false);
  expect(html).toContain('&lt;img');expect(html).not.toContain('<img src=');
  expect(()=>parseContract('bid_brief',{...value,source_issues:[{...value.source_issues![0],kind:'trust_me'}]})).toThrow();
});
