import { allIndices, type SortStep } from './types';

export function generateQuickSortSteps(input: readonly number[]): SortStep[] {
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
  const sortedSet = new Set<number>();

  const currentSorted = () => Array.from(sortedSet);

  const partition = (low: number, high: number): number => {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        activeIndices: [j, high],
        sortedIndices: currentSorted(),
        kind: 'compare',
        comparisons,
        swaps,
      });

      if (arr[j] < pivot) {
        i++;
        if (i !== j) {
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          swaps++;

          steps.push({
            array: [...arr],
            activeIndices: [i, j],
            sortedIndices: currentSorted(),
            kind: 'swap',
            comparisons,
            swaps,
          });
        }
      }
    }

    const pivotIdx = i + 1;
    if (pivotIdx !== high) {
      const temp = arr[pivotIdx];
      arr[pivotIdx] = arr[high];
      arr[high] = temp;
      swaps++;

      steps.push({
        array: [...arr],
        activeIndices: [pivotIdx, high],
        sortedIndices: currentSorted(),
        kind: 'swap',
        comparisons,
        swaps,
      });
    }

    return pivotIdx;
  };

  const doQuickSort = (low: number, high: number) => {
    if (low < high) {
      const pi = partition(low, high);
      sortedSet.add(pi);
      steps.push({
        array: [...arr],
        activeIndices: [],
        sortedIndices: currentSorted(),
        kind: 'mark-sorted',
        comparisons,
        swaps,
      });

      doQuickSort(low, pi - 1);
      doQuickSort(pi + 1, high);
    } else if (low === high) {
      sortedSet.add(low);
      steps.push({
        array: [...arr],
        activeIndices: [],
        sortedIndices: currentSorted(),
        kind: 'mark-sorted',
        comparisons,
        swaps,
      });
    }
  };

  doQuickSort(0, n - 1);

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
