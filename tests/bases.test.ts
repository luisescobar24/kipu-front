import { describe, it, expect } from 'vitest';
import { renderClaims } from '../src/bases';

describe('citas de bases administrativas', () => {
  it('conserva el documento y la página y escapa texto no confiable', () => {
    const html = renderClaims({ claims: [{ text: '<script>bad()</script>', quote: '<img src=x>', document_id: 'a'.repeat(64), name: 'bases.pdf', kind: 'pdf', page: 22 }], requires_review: true });
    expect(html).toContain('Página PDF 22'); expect(html).toContain('data-bases-page="22"');
    expect(html).not.toContain('<script>'); expect(html).not.toContain('<img');
  });
  it('identifica Word como fragmentos, sin inventar paginación', () => {
    const html = renderClaims({ claims: [{ text: 'Requisito', quote: 'Texto de origen', document_id: 'a'.repeat(64), name: 'bases.docx', kind: 'docx', page: 3 }], requires_review: true });
    expect(html).toContain('Fragmento Word 3'); expect(html).not.toContain('Página PDF');
  });
});
