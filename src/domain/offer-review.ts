type ReviewStorage = Pick<Storage, 'getItem' | 'setItem'>;
const key = (record: string, document: string) => `kipu:offer-review:v1:${record}:${document}`;

export function readOfferReview(storage: ReviewStorage, record: string, document: string, fingerprint: string, allowed: string[]) {
  try {
    const value: unknown = JSON.parse(storage.getItem(key(record, document)) || 'null');
    if (!value || typeof value !== 'object') return { checked: new Set<string>(), changed: false };
    const item = value as { fingerprint?: unknown; checked?: unknown };
    if (item.fingerprint !== fingerprint) return { checked: new Set<string>(), changed: true };
    const checked = Array.isArray(item.checked) ? item.checked.slice(0, 100).filter((id): id is string => typeof id === 'string' && allowed.includes(id)) : [];
    return { checked: new Set(checked), changed: false };
  } catch { return { checked: new Set<string>(), changed: false }; }
}

export function saveOfferReview(storage: ReviewStorage, record: string, document: string, fingerprint: string, checked: Set<string>): boolean {
  try {
    storage.setItem(key(record, document), JSON.stringify({ fingerprint, checked: [...checked].slice(0, 100) }));
    return true;
  } catch { return false; }
}
