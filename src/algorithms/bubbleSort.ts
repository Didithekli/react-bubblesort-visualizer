import { allIndices, type SortStep } from './types';

export function generateBubbleSortSteps(input: readonly number[]): SortStep[] {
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
    let swapped = false;

    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        activeIndices: [j, j + 1],
        sortedIndices: [...sortedIndices],
        kind: 'compare',
        comparisons,
        swaps,
      });

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swapped = true;
        swaps++;

        steps.push({
          array: [...arr],
          activeIndices: [j, j + 1],
          sortedIndices: [...sortedIndices],
          kind: 'swap',
          comparisons,
          swaps,
        });
      }
    }

    sortedIndices.push(n - i - 1);

    if (!swapped) {
      break;
    }

    if (sortedIndices.length < n) {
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
