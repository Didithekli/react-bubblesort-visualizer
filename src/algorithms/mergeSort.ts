import { allIndices, type SortStep } from './types';

export function generateMergeSortSteps(input: readonly number[]): SortStep[] {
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

  const merge = (start: number, mid: number, end: number) => {
    let left = start;
    let right = mid + 1;
    const temp: number[] = [];

    while (left <= mid && right <= end) {
      comparisons++;
      steps.push({
        array: [...arr],
        activeIndices: [left, right],
        sortedIndices: [],
        kind: 'compare',
        comparisons,
        swaps,
      });

      if (arr[left] <= arr[right]) {
        temp.push(arr[left]);
        left++;
      } else {
        temp.push(arr[right]);
        right++;
      }
    }

    while (left <= mid) {
      temp.push(arr[left]);
      left++;
    }

    while (right <= end) {
      temp.push(arr[right]);
      right++;
    }

    for (let i = start; i <= end; i++) {
      arr[i] = temp[i - start];
      swaps++;
      steps.push({
        array: [...arr],
        activeIndices: [i],
        sortedIndices: [],
        kind: 'overwrite',
        comparisons,
        swaps,
      });
    }
  };

  const doMergeSort = (start: number, end: number) => {
    if (start >= end) return;
    const mid = Math.floor((start + end) / 2);
    doMergeSort(start, mid);
    doMergeSort(mid + 1, end);
    merge(start, mid, end);
  };

  doMergeSort(0, n - 1);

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
