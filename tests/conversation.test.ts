import { afterEach, expect, it, vi } from 'vitest';
import { basesSession, conversationIdentity, restoreConversation, startConversation } from '../src/application/bases-session';

afterEach(() => vi.unstubAllGlobals());
const doc = 'a'.repeat(64);
const storage = () => { const data = new Map<string, string>(); return { removeItem: (key: string) => data.delete(key), getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) }; };

function fakeHistory() {
  return { state: { other: 'preserved' } as Record<string, unknown>,
    replaceState(next: Record<string, unknown>) { this.state = structuredClone(next); } };
}

it('keeps new identifiers out of shared storage and separates independently opened tabs', () => {
  const local = storage(), tab = fakeHistory();
  const write = vi.spyOn(local, 'setItem');
  vi.stubGlobal('localStorage', local);
  vi.stubGlobal('sessionStorage', local);
  vi.stubGlobal('history', tab);
  const state = basesSession(crypto.randomUUID());
  state.draft = 'PRIVATE_DRAFT';
  const first = conversationIdentity(state, doc);
  expect(write).not.toHaveBeenCalled();
  expect(tab.state.other).toBe('preserved');
  expect(JSON.stringify(tab.state)).not.toContain(state.draft);
  const reload = () => ({ ...state, conversations: {} });
  expect(conversationIdentity(reload(), doc)).toBe(first);
  vi.stubGlobal('history', fakeHistory());
  expect(conversationIdentity(reload(), doc)).not.toBe(first);
  vi.stubGlobal('history', tab);
  expect(startConversation(state, doc)).toBe(true);
  const next = conversationIdentity(state, doc);
  expect(next).not.toBe(first);
  expect(conversationIdentity(reload(), doc)).toBe(next);
  expect(write).not.toHaveBeenCalled();
});

it('keeps the version boundary, and retires only the previous matching legacy reference on explicit reset', () => {
  const state = basesSession(crypto.randomUUID());
  const local = storage(), previous = crypto.randomUUID(), other = crypto.randomUUID();
  const key = 'kipu:conversation:v1:' + state.recordId + ':' + doc;
  local.setItem(key, previous);
  local.setItem(key + ':independent', other);
  vi.stubGlobal('localStorage', local);
  vi.stubGlobal('history', fakeHistory());
  state.legacyVersionId = 'original';
  state.versionId = 'revised';
  const revised = conversationIdentity(state, doc);
  expect(revised).not.toBe(previous);
  state.versionId = 'original';
  expect(conversationIdentity(state, doc)).toBe(previous);
  expect(local.getItem(key)).toBe(previous);
  expect(startConversation(state, doc)).toBe(true);
  expect(local.getItem(key)).toBeNull();
  expect(local.getItem(key + ':independent')).toBe(other);
  state.versionId = 'revised';
  state.conversations = {};
  expect(conversationIdentity(state, doc)).toBe(revised);
});

it('keeps the current reference in memory if the browser blocks persistence', () => {
  const state = basesSession(crypto.randomUUID());
  vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); } });
  vi.stubGlobal('history', { state: null, replaceState() { throw new Error('blocked'); } });
  const first = conversationIdentity(state, doc);
  expect(conversationIdentity(state, doc)).toBe(first);
  expect(startConversation(state, doc)).toBe(true);
  expect(conversationIdentity(state, doc)).not.toBe(first);
});

it('recovers an opaque conversation identity per record and document without storing messages', () => {
  const local = storage(); vi.stubGlobal('localStorage', local); vi.stubGlobal('history', fakeHistory());
  const state = basesSession(crypto.randomUUID());
  const first = conversationIdentity(state, doc);
  state.conversations = {};
  expect(conversationIdentity(state, doc)).toBe(first);
  expect(conversationIdentity(state, 'b'.repeat(64))).not.toBe(first);
  expect(conversationIdentity(basesSession(crypto.randomUUID()), doc)).not.toBe(first);
});

it('restores saved turns without submitting and rejects a conversation from another document', async () => {
  vi.stubGlobal('localStorage', storage());
  const state = basesSession(crypto.randomUUID()); const id = conversationIdentity(state, doc);
  const turn = { id: crypto.randomUUID(), question: '¿Plazo?', created_at: '2026-12-10T18:00:00Z', status: 'complete' as const,
    answer: { message: 'Veinte días según las bases.', claims: [], requires_review: true } };
  const read = vi.fn(async () => ({ id, record_id: state.recordId, document_id: doc, turns: [turn] }));
  await restoreConversation(state, '/bases', doc, new AbortController().signal, read);
  expect(state.exchanges[0].answer?.message).toContain('Veinte días');
  await restoreConversation(state, '/bases', doc, new AbortController().signal, read);
  expect(read).toHaveBeenCalledTimes(1);
  state.hydrated.clear();
  await expect(restoreConversation(state, '/bases', doc, new AbortController().signal,
    async () => ({ id, record_id: state.recordId, document_id: 'b'.repeat(64), turns: [turn] }))).rejects.toThrow('no corresponde');
});

it('starts a fresh context without dropping a question that is still pending', () => {
  vi.stubGlobal('localStorage', storage());
  const state = basesSession(crypto.randomUUID()); const before = conversationIdentity(state, doc);
  state.exchanges.push({ key: 'pending', jobId: 'pending', question: '¿Plazo?', documentId: doc, state: 'pending' });
  expect(startConversation(state, doc)).toBe(false);
  state.exchanges[0].state = 'complete';
  expect(startConversation(state, doc)).toBe(true);
  expect(state.exchanges).toHaveLength(0);
  expect(conversationIdentity(state, doc)).not.toBe(before);
});

it('does not restore a late response into a new conversation', async () => {
  vi.stubGlobal('localStorage', storage());
  const state = basesSession(crypto.randomUUID()); const id = conversationIdentity(state, doc);
  let finish!: (value: any) => void;
  const restoring = restoreConversation(state, '/bases', doc, new AbortController().signal,
    () => new Promise(resolve => { finish = resolve; }));
  startConversation(state, doc);
  finish({ id, record_id: state.recordId, document_id: doc, turns: [{ id: crypto.randomUUID(), question: 'Anterior', status: 'complete', created_at: '2026-12-10T18:00:00Z', answer: { claims: [], requires_review: true } }] });
  await restoring;
  expect(state.exchanges).toHaveLength(0);
});
