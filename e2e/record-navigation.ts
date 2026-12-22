import { expect, type Page } from '@playwright/test';
import type { RecordSection } from '../src/application/navigation';

export async function openRecordView(page: Page, section: RecordSection) {
  const nav = page.getByRole('navigation', {name:'Secciones de la convocatoria'});
  const id = section === 'general' || section === 'analisis' ? 'resumen' : section === 'asistente' ? 'documentos' : section;
  const link = nav.locator(`[data-record-section="${id}"]`);
  await link.click();
  if (section === 'asistente' || section === 'analisis') {
    await page.locator(`#record-view [data-record-section="${section}"]`).click();
  }
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page.locator(`[data-record-panel="${section}"]`)).toBeVisible();
}
