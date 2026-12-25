import { generateBubbleSortSteps } from './bubbleSort';
import { generateInsertionSortSteps } from './insertionSort';
import { generateMergeSortSteps } from './mergeSort';
import { generateQuickSortSteps } from './quickSort';
import { generateSelectionSortSteps } from './selectionSort';
import type { AlgorithmName, SortStep, SortStepGenerator } from './types';

export {
  generateBubbleSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateSelectionSortSteps,
};
export { formatElapsedTime, INITIAL_METRICS } from './metrics';
export type { SortMetrics, SortRunStatus } from './metrics';
export type { AlgorithmName, SortStep, SortStepGenerator, SortStepKind } from './types';

export const SORTING_ALGORITHMS: Record<AlgorithmName, SortStepGenerator> = {
  'Bubble Sort': generateBubbleSortSteps,
  'Selection Sort': generateSelectionSortSteps,
  'Insertion Sort': generateInsertionSortSteps,
  'Merge Sort': generateMergeSortSteps,
  'Quick Sort': generateQuickSortSteps,
};

export const ALGORITHM_NAMES = Object.keys(SORTING_ALGORITHMS) as AlgorithmName[];

export function generateSortSteps(
  algorithm: AlgorithmName,
  input: readonly number[],
): SortStep[] {
  return SORTING_ALGORITHMS[algorithm](input);
}

export function isArraySorted(input: readonly number[]): boolean {
  for (let i = 1; i < input.length; i++) {
    if (input[i - 1] > input[i]) {
      return false;
    }
  }
  return true;
}
