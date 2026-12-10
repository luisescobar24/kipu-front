import type { ApiContract, Citation } from '../../src/generated/api-contract';

export function bidReport(recordId = 'bid-record', documentId = 'a'.repeat(64)): ApiContract['bid_brief'] {
  const cite = (quote: string, page = 2): Citation => ({ text: 'Condición de las bases', quote, document_id: documentId, name: 'Bases médicas.pdf', kind: 'pdf', page });
  const field = (id: string, label: string, quote: string, group: 'scope' | 'qualification' | 'delivery'): ApiContract['bid_brief']['fields'][number] => ({ id, label, group, status: 'observed', evidence: [cite(quote)] });
  return {
    version: 'bid-brief-1', record_id: recordId, document_id: documentId, fingerprint: `version-one-${documentId}`,
    status: 'available', generated_at: '2026-12-10T12:00:00Z',
    coverage: { documents: 1, pages_expected: 4, pages_read: 4, unreadable_pages: 0, limited: false, findings_limited: false },
    fields: [
      field('object', 'Objeto, productos y cantidades', 'Suministro de equipo médico con instalación y accesorios.', 'scope'),
      field('delivery', 'Plazo de entrega o ejecución', 'Entrega en 30 días calendario desde la orden de compra.', 'delivery'),
      field('experience_amount', 'Monto y acreditación de la experiencia', 'Experiencia del postor: monto facturado acumulado de S/ 120,000.00.', 'qualification'),
      field('expert_profile', 'Perfil y formación del experto', 'Ingeniero titulado, colegiado y habilitado para la instalación.', 'qualification'),
      field('expert_experience', 'Experiencia del personal propuesto', 'Experiencia general de tres años.', 'qualification'),
      field('maintenance_experience', 'Experiencia de quien realiza el mantenimiento', 'El técnico debe acreditar dos años en mantenimiento preventivo.', 'qualification'),
      field('specifications', 'TDR y especificaciones técnicas', 'Características técnicas y compatibilidad del equipo según el requerimiento.', 'scope'),
    ],
    requirements: [{ id: 'annex-one', label: 'Anexo 1 · Declaración jurada de datos del postor', stage: 'offer', required: true,
      annex: '1', evidence: [cite('Presentar declaración jurada de datos del postor, Anexo N° 1.')], form: cite('ANEXO N° 1: formato de declaración jurada de datos del postor.', 4) },
    { id: 'proof-experience', label: 'Contratos y conformidades que acreditan la experiencia', stage: 'qualification', required: true,
      annex: null, evidence: [cite('Acreditar la experiencia con contratos y sus conformidades.')], form: null }],
    factors: [
      { id: 'price', code: 'A', label: 'OFERTA ECONÓMICA', maximum_points: 40, points_conflict: false, evidence: [cite('A. OFERTA ECONÓMICA. Puntaje máximo: 40 puntos.', 3)] },
      { id: 'delivery', code: 'B', label: 'PLAZO DE ENTREGA', maximum_points: 20, points_conflict: false, evidence: [cite('B. PLAZO DE ENTREGA. Puntaje máximo: 20 puntos.', 3)] },
      { id: 'training', code: 'H', label: 'CAPACITACIÓN AL PERSONAL DE LA ENTIDAD', maximum_points: 15, points_conflict: false, evidence: [cite('H. CAPACITACIÓN. Puntaje máximo: 15 puntos.', 3)] },
      { id: 'technology', code: 'I', label: 'MEJORAS TECNOLÓGICAS', maximum_points: 25, points_conflict: false, evidence: [cite('I. MEJORAS TECNOLÓGICAS. Puntaje máximo: 25 puntos.', 3)] },
    ],
    scoring: { total: 100, price: 40, other: 60, evidence: cite('PUNTAJE TOTAL 100 puntos', 3) },
    deadlines: [{ label: 'PLAZO DE ENTREGA', day_type: 'calendar', evidence: cite('Entrega en 30 días calendario desde la orden de compra.') }],
    regulation: { regime: '32069', evidence: [cite('La convocatoria se rige por la Ley N° 32069.')],
      references: [{ title: 'Normativa del OECE', url: 'https://www.gob.pe/oece' }], reviewed_on: '2026-12-10', note: 'Confirmar régimen, día hábil o calendario e hito inicial antes de calcular plazos.' },
    submission_deadline: null, schedule_observed_at: null,
    warnings: ['Esta lectura no valida los documentos de tu empresa.'],
  };
}
