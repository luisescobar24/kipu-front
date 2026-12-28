import { expect, test } from '@playwright/test';

const record = { id: 'chat-record', dataset: 'recientes', entity: 'HOSPITAL DE PRUEBA', nomenclature: 'CHAT-PRUEBA', description: 'Compra de equipo médico.', year: 2026,
  published_at: '2026-12-10T10:00:00-05:00', object: 'Bien', amount: null, currency: 'PEN', medical_mask: 1, review_mask: 0, evidence: [], source_url: 'https://prod2.seace.gob.pe/', source_id: null, version: '3', first_seen: null };
const doc = 'a'.repeat(64);

test('un marco no inicia Kipu ni consulta el historial', async ({ page }) => {
  const calls: string[] = [];
  await page.route('**/api/v1/**', route => {
    calls.push(route.request().method());
    return route.fulfill({ status: 503, json: {} });
  });
  await page.route('**/frame-host', route => route.fulfill({
    contentType: 'text/html',
    body: '<iframe title="marco" src="/#/convocatoria/chat-record/asistente"></iframe>',
  }));
  await page.goto('/frame-host');
  const frame = page.frameLocator('iframe');
  const link = frame.getByRole('link', { name: 'Abrir Kipu en otra pestaña' });
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(frame.locator('[data-bases-question]')).toHaveCount(0);
  expect(calls).toEqual([]);
});

test('conversa, recupera el historial tras recargar y comienza otro contexto sin repetir preguntas', async ({ page }) => {
  test.setTimeout(60000);
  const conversations = new Map<string, any[]>(); const posts: any[] = []; const answers = new Map<string, any>();
  await page.route('**/api/v1/**', async route => {
    const request = route.request(); const url = new URL(request.url()); let json: unknown;
    if (url.pathname.endsWith('/metadata')) json = { dictionary: { version: 'test', categorias: [], nota: '' }, years: [2026], objects: ['Bien'], coverage: {}, notes: [] };
    else if (url.pathname.endsWith('/collector/status')) json = { worker_online: false, runtime: {}, objects: {}, interval_seconds: 60, mode: 'consulta_periodica', note: '' };
    else if (url.pathname.endsWith('/summary')) json = { total: 1, entities: 1, medical: 1, review: 0, first_publication: record.published_at, last_publication: record.published_at, amounts: [], top_entities: [], series: [], dataset: 'all', unit: 'procesos' };
    else if (url.pathname.endsWith('/records/chat-record')) json = record;
    else if (url.pathname.endsWith('/bases')) json = { status: 'available', chat_online: true, documents: [{ id: doc, name: 'Bases de prueba.pdf', kind: 'pdf', page_count: 2, unreadable: [], summary: null, summary_error: null, original_available: false }] };
    else if (url.pathname.endsWith('/conversations/current')) {
      const id = (await request.headerValue('authorization'))?.replace(/^Bearer /, '') || '';
      expect(id).toMatch(/^[a-f0-9-]{36}$/);
      expect(request.url().includes(id)).toBe(false);
      json = { id, record_id: record.id, document_id: doc, turns: conversations.get(id) || [] };
    } else if (url.pathname.endsWith('/chat') && request.method() === 'POST') {
      const body = request.postDataJSON(); posts.push(body);
      const answer = { requires_review: true, message: posts.length === 1 ? 'El equipo se entrega en veinte días calendario.' : 'Se cuenta desde la notificación de la orden de compra.',
        claims: [{ text: 'Plazo de entrega', quote: 'La entrega se realiza en veinte días calendario desde la orden de compra.', document_id: doc, name: 'Bases de prueba.pdf', kind: 'pdf', page: 2 }] };
      const turn = { id: body.request_id, question: body.question, status: 'complete', answer, created_at: new Date().toISOString() };
      conversations.set(body.conversation_id, [...conversations.get(body.conversation_id) || [], turn]); answers.set(turn.id, turn);
      return route.fulfill({ status: 202, json: { id: turn.id, status: 'pending' } });
    } else if (url.pathname.endsWith('/chat/result')) {
      const id = (await request.headerValue('authorization'))?.replace(/^Bearer /, '') || '';
      expect(answers.has(id)).toBe(true);
      expect(request.url().includes(id)).toBe(false);
      json = answers.get(id);
    }
    else if (url.pathname.includes('/pages/')) json = { position: 2, kind: 'pdf', name: 'Bases de prueba.pdf', text: 'La entrega se realiza en veinte días calendario desde la orden de compra.' };
    else json = { items: [record], total: 1, page: 1, page_size: 20, unit: 'procesos' };
    return route.fulfill({ json });
  });
  await page.goto('/#/convocatoria/chat-record/asistente');
  await page.locator('[data-bases-question]').fill('¿Cuál es el plazo de entrega?');
  const firstAnswer = page.waitForResponse(response => /\/bases\/chat\//.test(response.url()) && response.request().method() === 'GET');
  await page.locator('[data-bases-send]').click();
  await firstAnswer;
  await expect(page.locator('[data-bases-messages]')).toContainText('El equipo se entrega en veinte días calendario.');
  const conversation = posts[0].conversation_id;
  const stored = await page.evaluate(() => [JSON.stringify(localStorage), JSON.stringify(sessionStorage), location.href]);
  for (const value of stored) expect(value.includes(conversation)).toBe(false);
  await page.reload();
  await expect(page.locator('[data-bases-messages]')).toContainText('¿Cuál es el plazo de entrega?');
  expect(posts).toHaveLength(1);
  await page.locator('[data-bases-question]').fill('¿Y desde cuándo se cuenta?');
  const nextAnswer = page.waitForResponse(response => /\/bases\/chat\//.test(response.url()) && response.request().method() === 'GET');
  await page.locator('[data-bases-send]').click();
  await nextAnswer;
  await expect(page.locator('[data-bases-messages]')).toContainText('Se cuenta desde la notificación de la orden de compra.');
  expect(posts[1].conversation_id).toBe(conversation);
  expect(posts[1].history).toEqual(['¿Cuál es el plazo de entrega?']);
  await page.getByRole('button', { name: 'Nueva conversación', exact: true }).click();
  await expect(page.locator('[data-bases-messages] .bases-exchange')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-bases-question]')).toBeVisible();
  await expect(page.locator('[data-bases-messages] .bases-exchange')).toHaveCount(0);
  expect(posts).toHaveLength(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
