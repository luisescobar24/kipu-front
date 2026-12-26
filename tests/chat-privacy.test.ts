import { expect, it, vi } from 'vitest';
import { basesSession, containsCredential, questionHistory, submitQuestion } from '../src/application/bases-session';

it('keeps pasted credentials out of pending exchanges, requests and reused history', async () => {
  const session = basesSession('privacy-fixture');
  const post = vi.fn();
  const secret = 'sk-' + 'ant-' + 'synthetic-example-value';
  for (const draft of [secret, 'Bearer synthetic-example-value', 'postgresql://demo:example@localhost']) {
    session.draft = draft;
    await submitQuestion(session, '/local', 'doc', post);
    expect(session.draft).toBe('');
    expect(session.exchanges).toHaveLength(0);
  }
  expect(post).not.toHaveBeenCalled();
  session.exchanges.push({key:'1', jobId:'1', documentId:'doc', state:'complete', question:secret});
  expect(questionHistory(session,'doc')).toEqual([]);
  expect(containsCredential('¿Qué claves piden las bases?')).toBe(false);
});
