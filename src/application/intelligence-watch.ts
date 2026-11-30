import type { IntelligenceResponse } from '../intelligence';

export interface IntelligenceWatch {
  load: (signal: AbortSignal) => Promise<IntelligenceResponse>;
  onResult: (result: IntelligenceResponse) => void;
  onError: () => void;
  signal: AbortSignal;
  interval?: number;
  visible?: () => boolean;
}

/** Reads stored data while an open dossier is pending; never creates server jobs. */
export function watchIntelligence(options: IntelligenceWatch): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const { signal } = options;
  const schedule = () => {
    if (!signal.aborted) timer = setTimeout(() => { void read(); }, options.interval ?? 15000);
  };
  const read = async () => {
    if (signal.aborted) return;
    if (options.visible && !options.visible()) { schedule(); return; }
    try {
      const result = await options.load(signal);
      if (signal.aborted) return;
      options.onResult(result);
      const historyPending=result.process?.history_search && result.process.history_search.status!=='ready';
      const enrichmentPending=['pending','running','retry'].includes(result.process?.enrichment_status || '');
      if (result.status !== 'available' || !result.process?.analysis || result.process.analysis_stale || result.process.analysis.candidate_policy !== 'matching_product_v1' || historyPending || enrichmentPending) schedule();
    } catch {
      if (!signal.aborted) { options.onError(); schedule(); }
    }
  };
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  void read();
}
