import { ApiError, postQuestion, readChat, validChatReference } from '../api';
import type { ApiContract } from '../contracts';

type Answer = NonNullable<ApiContract['answer']['answer']>;
export interface Exchange {
  key: string;
  documentId: string;
  versionId?: string;
  question: string;
  jobId: string;
  state: 'sending' | 'pending' | 'running' | 'complete' | 'failed';
  answer?: Answer;
  error?: string;
  httpStatus?: number;
  uncertain?: boolean;
  missingReads?: number;
}
export interface BasesSession {
  recordId: string;
  versionId?: string;
  legacyVersionId?:string;
  versionsReady?:Promise<void>;
  conversations: Record<string, string>;
  hydrated: Set<string>;
  draft: string;
  summaryDocument?: string;
  readerDocument?: string;
  readerPage: number;
  chatDocument?: string;
  exchanges: Exchange[];
  listeners: Set<() => void>;
}
const sessions = new Map<string, BasesSession>();
const unsettled = (entry: Exchange) => ['sending', 'pending', 'running'].includes(entry.state);
export function pendingExchange(session: BasesSession): Exchange | undefined { return session.exchanges.find(unsettled); }
export function basesSession(recordId: string): BasesSession {
  let value = sessions.get(recordId);
  if (!value) {
    if (sessions.size >= 20) {
      const disposable = [...sessions].find(([, state]) => !state.draft && !pendingExchange(state));
      if (disposable) sessions.delete(disposable[0]);
    }
    value = { recordId, conversations: {}, hydrated: new Set(), draft: '', readerPage: 1, exchanges: [], listeners: new Set() };
  }
  sessions.delete(recordId); sessions.set(recordId, value);
  return value;
}
export function notifySession(session: BasesSession): void { session.listeners.forEach(listener => listener()); }
export function versionQuery(session: BasesSession,hasQuery=false):string {
  return session.versionId ? `${hasQuery ? '&' : '?'}version_id=${encodeURIComponent(session.versionId)}` : '';
}
function slot(session:BasesSession,documentId:string) { return session.versionId ? `${documentId}:${session.versionId}` : documentId; }

// The reference permits a history read. Keep new references out of Web Storage
// shared with other applications on the same Pages host. Never change the URL.
type ChatRef = [string, string];
function currentReferences(): ChatRef[] {
  try {
    const entries: unknown = history.state?.kipuChatRefs;
    if (Array.isArray(entries)) return entries.slice(-40).filter((item): item is ChatRef =>
      Array.isArray(item) && item.length === 2 && typeof item[0] === 'string' &&
      item[0].length <= 512 && validChatReference(item[1]));
  } catch { /* The in-memory session also works without the History API. */ }
  return [];
}
function remember(session: BasesSession, context: string, id: string) {
  session.conversations[context] = id;
  const key = JSON.stringify([session.recordId, context]);
  try {
    const refs = new Map(currentReferences());
    if (refs.get(key) === id) return;
    refs.delete(key);
    refs.set(key, id);
    history.replaceState({ ...history.state, kipuChatRefs: [...refs].slice(-40) }, '');
  } catch { /* Keep the conversation in memory when history writes are unavailable. */ }
}
function previousKeys(session: BasesSession, documentId: string) {
  const prefix = `kipu:conversation:v1:${session.recordId}:`;
  const keys = [prefix + slot(session, documentId)];
  if (session.versionId && session.versionId === session.legacyVersionId) keys.push(prefix + documentId);
  return keys;
}
function previousReference(session: BasesSession, documentId: string) {
  try {
    for (const key of previousKeys(session, documentId)) {
      const id = localStorage.getItem(key);
      if (validChatReference(id)) return id;
    }
  } catch { /* Legacy storage is optional. */ }
}
export function conversationIdentity(session: BasesSession, documentId: string): string {
  const context = slot(session, documentId);
  const key = JSON.stringify([session.recordId, context]);
  const current = Object.hasOwn(session.conversations, context) ? session.conversations[context] : undefined;
  const id = current ?? new Map(currentReferences()).get(key)
    ?? previousReference(session, documentId) ?? crypto.randomUUID();
  remember(session, context, id);
  return id;
}

export async function restoreConversation(session: BasesSession, base: string, documentId: string, signal: AbortSignal,
  read = (id: string) => readChat('conversation', `${base}/conversations/current?document_id=${encodeURIComponent(documentId)}${versionQuery(session,true)}`, id, signal)) {
  const context=slot(session,documentId),versionId=session.versionId;
  if (signal.aborted) return;
  const id = conversationIdentity(session, documentId);
  if (session.hydrated.has(context)) return;
  const value = await read(id);
  if (signal.aborted || session.versionId!==versionId || session.conversations[context] !== id) return;
  if (value.id !== id || value.record_id !== session.recordId || value.document_id !== documentId) throw Error('La conversación no corresponde a estas bases.');
  if (value.turns.length && (value.version_id ?? undefined) !== versionId) {
    throw Error('No se pudo confirmar la versión de esta conversación. Revisa las bases seleccionadas.');
  }
  const additions: Exchange[] = [];
  for (const turn of value.turns) {
    const existing = session.exchanges.find(entry => entry.jobId === turn.id);
    const entry: Exchange = { key: turn.id, jobId: turn.id, documentId, versionId, question: turn.question, state: turn.status,
      ...(turn.answer ? { answer: turn.answer } : {}), ...(turn.status === 'failed' ? { error: 'Esta consulta no se completó. Puedes revisar las fuentes y enviar otra pregunta.' } : {}) };
    if (!existing) additions.push(entry);
    else if (existing.state !== 'sending' && (turn.status === 'complete' || existing.state !== 'complete')) Object.assign(existing, entry);
  }
  session.exchanges = [...additions, ...session.exchanges];
  session.hydrated.add(context); notifySession(session);
}

export function startConversation(session: BasesSession, documentId: string): boolean {
  if (pendingExchange(session)) return false;
  const id = crypto.randomUUID();
  const context=slot(session,documentId);
  const previous = session.conversations[context];
  remember(session, context, id);
  session.hydrated.add(context);
  session.exchanges = session.exchanges.filter(entry => entry.documentId !== documentId || entry.versionId!==session.versionId);
  session.draft = '';
  // Only an explicit reset may retire a matching, pre-migration reference.
  // Do not remove a different conversation selected in another tab.
  if (previous) {
    try {
      for (const key of previousKeys(session, documentId)) {
        if (localStorage.getItem(key) === previous) localStorage.removeItem(key);
      }
    } catch { /* A storage failure must not resubmit a question. */ }
  }
  notifySession(session); return true;
}
export function containsCredential(text: string): boolean {
  return /(?:\bsk-(?:ant-|proj-)[\w-]{16,}|\bgh[pousr]_[\w-]{24,}|\b(?:postgres(?:ql)?|https?):\/\/[^\s/:@]+:[^\s/@]+@|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\bbearer\s+[a-z0-9._~-]{16,})/i.test(text);
}

export function questionHistory(session: BasesSession, documentId: string): string[] {
  return session.exchanges.filter(entry => entry.documentId === documentId && entry.versionId===session.versionId && entry.state === 'complete').map(entry => entry.question).filter(text => !containsCredential(text)).slice(-3);
}

/** The accepted job belongs to the tab's session, independently of its current view. */
export async function submitQuestion(session: BasesSession, base: string, documentId: string,
  post = postQuestion): Promise<void> {
  if (pendingExchange(session) || !session.draft.trim()) return;
  if (containsCredential(session.draft)) { session.draft = ''; notifySession(session); return; }
  const draft = session.draft;
  const key = crypto.randomUUID();
  const entry: Exchange = { key, jobId: key, documentId, versionId:session.versionId, question: draft.trim(), state: 'sending' };
  session.exchanges = session.exchanges.filter((item, index, all) => unsettled(item) || index >= all.length - 19);
  session.exchanges.push(entry); notifySession(session);
  try {
    // Leaving a route cancels GETs, but must not discard an in-flight acceptance.
    const job = await post(`${base}/chat`, { request_id: key, document_id: documentId,
      conversation_id: conversationIdentity(session, documentId), ...(entry.versionId ? {version_id:entry.versionId} : {}), question: entry.question, history: questionHistory(session, documentId) }, new AbortController().signal);
    entry.jobId = job.id; entry.state = 'pending';
    if (session.draft === draft) session.draft = '';
  } catch (error) {
    entry.httpStatus = error instanceof ApiError ? error.status : undefined;
    entry.error = error instanceof Error ? error.message : 'No se pudo enviar la consulta.';
    if (error instanceof ApiError && ['timeout', 'network'].includes(error.kind)) {
      // Recover only with GET by the stable client identity. Never repeat a POST.
      entry.state = 'pending'; entry.uncertain = true;
      entry.error = 'El envío no se pudo confirmar. Comprobaremos la misma consulta al volver a esta sección.';
    } else entry.state = 'failed';
  }
  notifySession(session);
}

interface WatchOptions {
  session: BasesSession;
  base: string;
  signal: AbortSignal;
  visible: () => boolean;
  read?: (id: string, signal: AbortSignal) => Promise<ApiContract['answer']>;
}
/** Visibility cancels reads; resuming uses the saved job identity, never a new question. */
export function watchQuestion(options: WatchOptions): { wake: () => void } {
  const { session, signal } = options;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  let deniedJob: string | undefined;
  const clear = () => { clearTimeout(timer); timer = undefined; };
  const schedule = (delay = 3000) => {
    if (signal.aborted || !options.visible()) { clear(); request?.abort(); return; }
    const entry = pendingExchange(session);
    if (!entry || entry.state === 'sending' || entry.jobId === deniedJob || request || timer !== undefined) return;
    timer = setTimeout(() => { timer = undefined; void read(); }, delay);
  };
  const read = async () => {
    const entry = pendingExchange(session);
    if (!entry || entry.state === 'sending' || signal.aborted || !options.visible()) return;
    const active = new AbortController(); request = active;
    let delay = 3000;
    try {
      const value = await (options.read ? options.read(entry.jobId, active.signal)
        : readChat('answer', `${options.base}/chat/result`, entry.jobId, AbortSignal.any([signal, active.signal])));
      if (signal.aborted || active.signal.aborted) return;
      if (value.id !== entry.jobId) {
        entry.state = 'failed';
        entry.error = 'La respuesta recibida no corresponde a esta consulta. La pregunta no se ha reenviado.';
        if (!session.draft) session.draft = entry.question;
        return;
      }
      const recovered = entry.uncertain;
      entry.error = undefined; entry.uncertain = false;
      if (value.status === 'complete' && value.answer) {
        entry.answer = value.answer; entry.state = 'complete';
        if (recovered && session.draft.trim() === entry.question) session.draft = '';
      } else if (value.status === 'failed' || value.status === 'complete') {
        entry.state = 'failed';
        entry.error = 'No se pudo completar una respuesta con referencias verificables. Puedes revisar las bases o enviar una pregunta nueva.';
        if (!session.draft) session.draft = entry.question;
      } else entry.state = value.status;
    } catch (error) {
      if (signal.aborted || active.signal.aborted) return;
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        deniedJob = entry.jobId;
        entry.error = 'No se autorizó la lectura. Vuelve a abrir esta sección para intentarlo de nuevo. Tu pregunta no se ha reenviado.';
        return;
      }
      if (error instanceof ApiError && error.status === 404) {
        entry.missingReads = (entry.missingReads || 0) + 1;
        if (!entry.uncertain || entry.missingReads >= 3) {
          entry.state = 'failed';
          entry.error = 'No pudimos encontrar la consulta guardada. El texto se conserva; no se ha reenviado la pregunta.';
          if (!session.draft) session.draft = entry.question;
        }
      } else entry.error = 'No pudimos comprobar la respuesta. Conservamos la consulta y volveremos a comprobar su estado.';
      delay = 15000;
    } finally {
      if (!signal.aborted && !active.signal.aborted) notifySession(session);
      if (request === active) request = undefined;
      schedule(delay);
    }
  };
  const changed = () => schedule();
  session.listeners.add(changed);
  const wake = () => {
    clear();
    if (!options.visible()) { request?.abort(); return; }
    deniedJob = undefined;
    schedule(0);
  };
  signal.addEventListener('abort', () => { clear(); request?.abort(); session.listeners.delete(changed); }, { once: true });
  schedule(0);
  return { wake };
}
