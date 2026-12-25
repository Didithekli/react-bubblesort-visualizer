import { allIndices, type SortStep } from './types';

export function generateInsertionSortSteps(input: readonly number[]): SortStep[] {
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

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;

    while (j >= 0) {
      comparisons++;
      steps.push({
        array: [...arr],
        activeIndices: [j, j + 1],
        sortedIndices: [],
        kind: 'compare',
        comparisons,
        swaps,
      });

      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++;
        steps.push({
          array: [...arr],
          activeIndices: [j, j + 1],
          sortedIndices: [],
          kind: 'overwrite',
          comparisons,
          swaps,
        });
        j--;
      } else {
        break;
      }
    }

    if (j + 1 !== i) {
      arr[j + 1] = key;
      swaps++;
      steps.push({
        array: [...arr],
        activeIndices: [j + 1],
        sortedIndices: [],
        kind: 'overwrite',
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
