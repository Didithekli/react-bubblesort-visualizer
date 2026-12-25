import { describe, expect, it } from 'vitest';
import {
  ALGORITHM_NAMES,
  INITIAL_METRICS,
  SORTING_ALGORITHMS,
  formatElapsedTime,
  generateBubbleSortSteps,
  generateInsertionSortSteps,
  generateSelectionSortSteps,
  generateSortSteps,
  isArraySorted,
  type AlgorithmName,
  type SortStep,
} from './index';

function expectedSorted(input: readonly number[]): number[] {
  return [...input].sort((a, b) => a - b);
}

function assertValidStepTrace(input: readonly number[], steps: SortStep[]) {
  expect(steps.length).toBeGreaterThan(0);

  let prevComparisons = 0;
  let prevSwaps = 0;

  for (const step of steps) {
    expect(step.array).toHaveLength(input.length);
    expect(step.comparisons).toBeGreaterThanOrEqual(prevComparisons);
    expect(step.swaps).toBeGreaterThanOrEqual(prevSwaps);

    for (const idx of step.activeIndices) {
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(input.length);
    }

    const uniqueSorted = new Set(step.sortedIndices);
    expect(uniqueSorted.size).toBe(step.sortedIndices.length);
    for (const idx of step.sortedIndices) {
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(input.length);
    }

    prevComparisons = step.comparisons;
    prevSwaps = step.swaps;
  }

  const finalStep = steps[steps.length - 1];
  expect(finalStep.kind).toBe('complete');
  expect(finalStep.activeIndices).toEqual([]);
  expect([...finalStep.sortedIndices].sort((a, b) => a - b)).toEqual(
    Array.from({ length: input.length }, (_, idx) => idx),
  );
  expect(finalStep.array).toEqual(expectedSorted(input));
}

// Deterministic pseudo-random dataset (50 items)
const deterministicLargeInput = Array.from(
  { length: 50 },
  (_, i) => ((i * 37 + 19) % 91) + 10,
);

const TEST_CASES: Array<{ name: string; input: number[] }> = [
  { name: 'empty array', input: [] },
  { name: 'single element', input: [42] },
  { name: 'two elements already sorted', input: [10, 20] },
  { name: 'two elements reversed', input: [20, 10] },
  { name: 'standard unsorted array', input: [64, 34, 25, 12, 22, 11, 90] },
  { name: 'already sorted array', input: [10, 20, 30, 40, 50, 60] },
  { name: 'reverse sorted array', input: [90, 80, 70, 60, 50, 40, 30] },
  { name: 'array with duplicates', input: [50, 20, 50, 10, 20, 10, 30] },
  { name: 'all identical elements', input: [45, 45, 45, 45, 45] },
  { name: 'negative numbers and zero', input: [-5, 0, 12, -20, 3, 0, -5] },
  { name: '50-element unsorted array', input: deterministicLargeInput },
];

describe('Sorting algorithm step generators', () => {
  describe.each(ALGORITHM_NAMES)('%s', (algorithmName: AlgorithmName) => {
    const generator = SORTING_ALGORITHMS[algorithmName];

    it.each(TEST_CASES)('sorts $name and emits valid step traces', ({ input }) => {
      const snapshot = [...input];
      const steps = generator(input);

      // Must not mutate caller input
      expect(input).toEqual(snapshot);

      assertValidStepTrace(input, steps);
    });

    it('matches generateSortSteps dispatcher output', () => {
      const input = [41, 17, 88, 12, 53, 29];
      expect(generateSortSteps(algorithmName, input)).toEqual(generator(input));
    });
  });

  describe('best-case / already-sorted metric behavior', () => {
    const sorted = [10, 20, 30, 40, 50];

    it('Bubble Sort exits early after n - 1 comparisons and 0 swaps', () => {
      const steps = generateBubbleSortSteps(sorted);
      const last = steps[steps.length - 1];
      expect(last.comparisons).toBe(sorted.length - 1);
      expect(last.swaps).toBe(0);
    });

    it('Insertion Sort performs n - 1 comparisons and 0 swaps', () => {
      const steps = generateInsertionSortSteps(sorted);
      const last = steps[steps.length - 1];
      expect(last.comparisons).toBe(sorted.length - 1);
      expect(last.swaps).toBe(0);
    });

    it('Selection Sort performs 0 swaps on an already sorted array', () => {
      const steps = generateSelectionSortSteps(sorted);
      const last = steps[steps.length - 1];
      expect(last.comparisons).toBe((sorted.length * (sorted.length - 1)) / 2);
      expect(last.swaps).toBe(0);
    });
  });
});

describe('isArraySorted', () => {
  it('returns true for empty, single, sorted, and equal-element arrays', () => {
    expect(isArraySorted([])).toBe(true);
    expect(isArraySorted([7])).toBe(true);
    expect(isArraySorted([1, 2, 3, 4])).toBe(true);
    expect(isArraySorted([5, 5, 5])).toBe(true);
    expect(isArraySorted([-10, -2, 0, 0, 15])).toBe(true);
  });

  it('returns false for unsorted arrays', () => {
    expect(isArraySorted([2, 1])).toBe(false);
    expect(isArraySorted([1, 3, 2, 4])).toBe(false);
    expect(isArraySorted([5, 4, 3, 2, 1])).toBe(false);
  });
});

describe('sorting metrics helpers', () => {
  it('starts with zeroed INITIAL_METRICS', () => {
    expect(INITIAL_METRICS).toEqual({
      comparisons: 0,
      swaps: 0,
      currentStep: 0,
      totalSteps: 0,
      elapsedMs: 0,
    });
  });

  it('formats elapsed times in ms under 1 second and seconds at or above 1 second', () => {
    expect(formatElapsedTime(-10)).toBe('0 ms');
    expect(formatElapsedTime(0)).toBe('0 ms');
    expect(formatElapsedTime(42.6)).toBe('43 ms');
    expect(formatElapsedTime(999)).toBe('999 ms');
    expect(formatElapsedTime(1000)).toBe('1.00 s');
    expect(formatElapsedTime(2456)).toBe('2.46 s');
  });
});
