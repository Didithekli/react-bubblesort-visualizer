import { allIndices, type SortStep } from './types';

export function generateSelectionSortSteps(input: readonly number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [];

  if (n <= 1) {
    steps.push({
      array: [...arr],
      activeIndices: [],
      sortedIndices: allIndices(n),
      kind: 'complete',
      comparisons: 0,
      swaps: 0,
    });
    return steps;
  }

  let comparisons = 0;
  let swaps = 0;
  const sortedIndices: number[] = [];

  for (let i = 0; i < n; i++) {
    let minIdx = i;

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        activeIndices: [minIdx, j],
        sortedIndices: [...sortedIndices],
        kind: 'compare',
        comparisons,
        swaps,
      });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
      swaps++;

      steps.push({
        array: [...arr],
        activeIndices: [i, minIdx],
        sortedIndices: [...sortedIndices],
        kind: 'swap',
        comparisons,
        swaps,
      });
    }

    sortedIndices.push(i);
    if (i < n - 1) {
      steps.push({
        array: [...arr],
        activeIndices: [],
        sortedIndices: [...sortedIndices],
        kind: 'mark-sorted',
        comparisons,
        swaps,
      });
    }
  }

  steps.push({
    array: [...arr],
    activeIndices: [],
    sortedIndices: allIndices(n),
    kind: 'complete',
    comparisons,
    swaps,
  });

  return steps;
}
