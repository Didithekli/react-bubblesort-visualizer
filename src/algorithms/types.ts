export type AlgorithmName =
  | 'Bubble Sort'
  | 'Selection Sort'
  | 'Insertion Sort'
  | 'Merge Sort'
  | 'Quick Sort';

export type SortStepKind =
  | 'compare'
  | 'swap'
  | 'overwrite'
  | 'mark-sorted'
  | 'complete';

export interface SortStep {
  array: number[];
  activeIndices: number[];
  sortedIndices: number[];
  kind: SortStepKind;
  comparisons: number;
  swaps: number;
}

export type SortStepGenerator = (input: readonly number[]) => SortStep[];

export function allIndices(length: number): number[] {
  return Array.from({ length }, (_, idx) => idx);
}
