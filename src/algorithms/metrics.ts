export type SortRunStatus = 'idle' | 'sorting' | 'stopped' | 'completed';

export interface SortMetrics {
  comparisons: number;
  swaps: number;
  currentStep: number;
  totalSteps: number;
  elapsedMs: number;
}

export const INITIAL_METRICS: SortMetrics = {
  comparisons: 0,
  swaps: 0,
  currentStep: 0,
  totalSteps: 0,
  elapsedMs: 0,
};

export function formatElapsedTime(elapsedMs: number): string {
  const safeMs = Math.max(0, Math.round(elapsedMs));
  if (safeMs < 1000) {
    return `${safeMs} ms`;
  }
  return `${(safeMs / 1000).toFixed(2)} s`;
}
