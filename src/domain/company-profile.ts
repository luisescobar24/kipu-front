import type { Procurement } from '../types';

export const MARKET_FAMILIES = {
  resina_fotocurado: 'Resinas de fotocurado', equipo_infusion: 'Equipos de infusión',
  jeringa_hipodermica: 'Jeringas hipodérmicas', jeringa_perfusora: 'Jeringas perfusoras',
};
export type MarketFamily = keyof typeof MARKET_FAMILIES;
export interface CompanyProfile {
  version: 1; example: boolean; name: string; family: MarketFamily;
  required: string[]; excluded: string[]; regions: string;
  currency: 'PEN' | 'USD' | 'EUR'; maximum: number | null;
}
export const EXAMPLE_PROFILE: CompanyProfile = {
  version: 1, example: true, name: 'Ejemplo: insumos dentales', family: 'resina_fotocurado',
  required: ['resina'], excluded: [], regions: 'Todo el Perú', currency: 'PEN', maximum: null,
};
const KEY = 'kipu.company-profile.v1';
const fold = (value: string) => value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  .replace(/(\d)\s+(g|mg|ml)\b/g, '$1$2').replace(/[^a-z0-9]+/g, ' ').trim();
export const profileTerms = (value: string) => [...new Set(value.split(',').map(term => term.trim()).filter(Boolean))];

export function validateProfile(value: unknown): CompanyProfile {
  if (!value || typeof value !== 'object') throw Error('Revisa los datos del perfil.');
  const item = value as Record<string, unknown>;
  if (item.version !== 1 || typeof item.example !== 'boolean' || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 80 ||
    typeof item.family !== 'string' || !Object.hasOwn(MARKET_FAMILIES, item.family) ||
    typeof item.regions !== 'string' || item.regions.length > 200 || !['PEN', 'USD', 'EUR'].includes(String(item.currency)) ||
    ![item.required, item.excluded].every(terms => Array.isArray(terms) && terms.length <= 12 && terms.every(term => typeof term === 'string' && term.length <= 60 && fold(term))) ||
    item.maximum !== null && (typeof item.maximum !== 'number' || !Number.isFinite(item.maximum) || item.maximum <= 0 || item.maximum > 1e12)) {
    throw Error('Revisa el nombre, las palabras del catálogo y el presupuesto.');
  }
  return { version: 1, example: item.example, name: item.name.trim(), family: item.family as MarketFamily,
    required: [...item.required as string[]], excluded: [...item.excluded as string[]], regions: item.regions,
    currency: item.currency as CompanyProfile['currency'], maximum: item.maximum as number | null };
}

export function readProfile(): CompanyProfile {
  try { return validateProfile(JSON.parse(localStorage.getItem(KEY) || 'null')); }
  catch { return { ...EXAMPLE_PROFILE, required: [...EXAMPLE_PROFILE.required], excluded: [] }; }
}
export function saveProfile(profile: CompanyProfile) { localStorage.setItem(KEY, JSON.stringify(validateProfile(profile))); }
export function resetProfile() { localStorage.removeItem(KEY); return { ...EXAMPLE_PROFILE, required: [...EXAMPLE_PROFILE.required], excluded: [] }; }

function includesTerm(description: string, term: string) {
  const words = new Set(fold(description).split(' '));
  return fold(term).split(' ').every(word => words.has(word) || words.has(`${word}s`) || words.has(`${word}es`));
}

export function profileMatches(records: Procurement[], profile: CompanyProfile) {
  return records.flatMap(record => {
    if (!profile.required.every(term => includesTerm(record.description, term)) || profile.excluded.some(term => includesTerm(record.description, term))) return [];
    const knownAmount = record.amount !== null && Number.isFinite(Number(record.amount)) && Number(record.amount) > 0;
    if (profile.maximum !== null && knownAmount && record.currency === profile.currency && Number(record.amount) > profile.maximum) return [];
    const reasons = [profile.required.length ? `Coincide: ${profile.required.join(', ')}` : 'Coincide con la familia del perfil'];
    if (profile.maximum !== null && knownAmount && record.currency === profile.currency) reasons.push('Monto informado dentro del presupuesto');
    const pending = ['Especificaciones y plazo por confirmar', 'Ubicación de entrega por verificar'];
    if (profile.maximum !== null && (!knownAmount || record.currency !== profile.currency)) pending.push('Presupuesto no comparable: falta importe o difiere la moneda');
    return [{ record, reasons, pending }];
  }).sort((a, b) => (Date.parse(b.record.published_at || '') || 0) - (Date.parse(a.record.published_at || '') || 0) || a.record.id.localeCompare(b.record.id));
}
