import { describe, expect, it } from 'vitest';
import { EXAMPLE_PROFILE, profileMatches, profileTerms, validateProfile } from '../src/domain/company-profile';
import type { Procurement } from '../src/types';

const record: Procurement = { id: 'one', dataset: 'recientes', entity: 'Entidad', nomenclature: 'LP-1',
  description: 'Resinas de fotocurado de 4 g', year: 2026, published_at: '2026-12-01T10:00:00-05:00',
  object: 'Bien', amount: '1000', currency: 'PEN', medical_mask: 1, review_mask: 0, evidence: [],
  source_url: 'https://prod2.seace.gob.pe/', source_id: null, version: '3', first_seen: null };

describe('perfil comercial local', () => {
  it('explica coincidencias plurales y unidades sin usar porcentajes', () => {
    const profile = { ...EXAMPLE_PROFILE, required: ['resina', '4g'] };
    const matches = profileMatches([record], profile);
    expect(matches).toHaveLength(1);
    expect(matches[0].reasons.join(' ')).toContain('4g');
    expect(matches[0].pending).toContain('Especificaciones y plazo por confirmar');
  });
  it('aplica exclusiones y presupuesto, conservando importes desconocidos como pendientes', () => {
    expect(profileMatches([record], { ...EXAMPLE_PROFILE, excluded: ['fotocurado'] })).toHaveLength(0);
    const profile = { ...EXAMPLE_PROFILE, maximum: 500 };
    expect(profileMatches([record], profile)).toHaveLength(0);
    const matches = profileMatches([{ ...record, amount: null }, { ...record, id: 'usd', currency: 'USD' }], profile);
    expect(matches).toHaveLength(2);
    expect(matches.every(item => item.pending.some(text => text.includes('Presupuesto no comparable')))).toBe(true);
  });
  it('rechaza perfiles dañados y deduplica palabras', () => {
    expect(() => validateProfile({ ...EXAMPLE_PROFILE, maximum: NaN })).toThrow();
    expect(() => validateProfile({ ...EXAMPLE_PROFILE, family: 'other' })).toThrow();
    expect(() => validateProfile({ ...EXAMPLE_PROFILE, required: ['< >'] })).toThrow();
    expect(profileTerms('resina, resina, 4g')).toEqual(['resina', '4g']);
    expect(() => validateProfile({ ...EXAMPLE_PROFILE, required: profileTerms(Array.from({ length: 13 }, (_, i) => `producto${i}`).join(',')) })).toThrow();
  });
});
