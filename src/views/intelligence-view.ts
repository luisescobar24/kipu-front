import { bindOfferSimulator, renderIntelligence } from '../intelligence';
import type { IntelligenceResponse } from '../intelligence';

/** Keep browser-only costs and expanded sections when new public data arrives. */
export function updateIntelligenceView(container: HTMLElement, result: IntelligenceResponse): void {
  const cost = container.querySelector<HTMLInputElement>('#offer-cost')?.value;
  const margin = container.querySelector<HTMLInputElement>('#offer-margin')?.value;
  const consent = container.querySelector<HTMLInputElement>('.cost-basis input')?.checked;
  const output = container.querySelector<HTMLOutputElement>('#offer-output')?.textContent;
  const focusedId = container.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.id : null;
  const expanded = new Set(Array.from(container.querySelectorAll<HTMLDetailsElement>('details[open]'))
    .map(detail => detail.querySelector('summary')?.textContent));
  container.innerHTML = renderIntelligence(result);
  bindOfferSimulator(container);
  const inputCost = container.querySelector<HTMLInputElement>('#offer-cost');
  const inputMargin = container.querySelector<HTMLInputElement>('#offer-margin');
  const checkbox = container.querySelector<HTMLInputElement>('.cost-basis input');
  const calculation = container.querySelector<HTMLOutputElement>('#offer-output');
  if (inputCost && cost !== undefined) inputCost.value = cost;
  if (inputMargin && margin !== undefined) inputMargin.value = margin;
  if (checkbox && consent !== undefined) checkbox.checked = consent;
  if (calculation && output) calculation.textContent = output;
  container.querySelectorAll<HTMLDetailsElement>('details').forEach(detail => {
    if (expanded.has(detail.querySelector('summary')?.textContent)) detail.open = true;
  });
  if (focusedId) container.querySelector<HTMLElement>(`#${CSS.escape(focusedId)}`)?.focus({ preventScroll: true });
}
