import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  ALGORITHM_NAMES,
  INITIAL_METRICS,
  formatElapsedTime,
  generateSortSteps,
  isArraySorted,
  type AlgorithmName,
  type SortMetrics,
  type SortRunStatus,
  type SortStep,
} from '../algorithms';

const SortingVisualizer = () => {
  const [array, setArray] = useState<number[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [arraySize, setArraySize] = useState(20);
  const [sortingSpeed, setSortingSpeed] = useState(150);
  const [algorithm, setAlgorithm] = useState<AlgorithmName>('Bubble Sort');

  // States for color coding
  const [activeIndices, setActiveIndices] = useState<number[]>([]);
  const [sortedIndices, setSortedIndices] = useState<number[]>([]);

  // Metrics & already-sorted state
  const [runStatus, setRunStatus] = useState<SortRunStatus>('idle');
  const [metrics, setMetrics] = useState<SortMetrics>(INITIAL_METRICS);
  const [lastCompletedAlgorithm, setLastCompletedAlgorithm] =
    useState<AlgorithmName | null>(null);
  const [isSortingAlreadySorted, setIsSortingAlreadySorted] = useState(false);

  const isSortingRef = useRef(isSorting);
  isSortingRef.current = isSorting;

  const sortingSpeedRef = useRef(sortingSpeed);
  sortingSpeedRef.current = sortingSpeed;

  const timerIdRef = useRef<number | null>(null);
  const elapsedIntervalRef = useRef<number | null>(null);
  const sortStartTimeRef = useRef<number | null>(null);

  const clearScheduledTimer = () => {
    if (timerIdRef.current !== null) {
      window.clearTimeout(timerIdRef.current);
      timerIdRef.current = null;
    }
  };

  const clearElapsedInterval = () => {
    if (elapsedIntervalRef.current !== null) {
      window.clearInterval(elapsedIntervalRef.current);
      elapsedIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearScheduledTimer();
      clearElapsedInterval();
      isSortingRef.current = false;
    };
  }, []);

  useEffect(() => {
    resetArray();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arraySize]); // Re-generate array when size changes

  const resetArray = () => {
    if (isSortingRef.current) return;
    clearScheduledTimer();
    clearElapsedInterval();
    sortStartTimeRef.current = null;

    const newArray: number[] = [];
    for (let i = 0; i < arraySize; i++) {
      // Dynamic range to keep bars within visual limits
      newArray.push(randomIntFromInterval(10, 100));
    }

    setArray(newArray);
    setActiveIndices([]);
    setSortedIndices([]);
    setRunStatus('idle');
    setMetrics(INITIAL_METRICS);
    setLastCompletedAlgorithm(null);
    setIsSortingAlreadySorted(false);
  };

  const applyStep = (step: SortStep, stepIndex: number, totalSteps: number) => {
    setArray(step.array);
    setActiveIndices(step.activeIndices);
    setSortedIndices(step.sortedIndices);
    const elapsedMs =
      sortStartTimeRef.current !== null
        ? performance.now() - sortStartTimeRef.current
        : 0;
    setMetrics({
      comparisons: step.comparisons,
      swaps: step.swaps,
      currentStep: stepIndex + 1,
      totalSteps,
      elapsedMs,
    });
  };

  const handleStop = () => {
    if (!isSortingRef.current) return;

    clearScheduledTimer();
    clearElapsedInterval();
    isSortingRef.current = false;
    setIsSorting(false);
    setActiveIndices([]);
    setSortedIndices([]);
    setRunStatus('stopped');

    if (sortStartTimeRef.current !== null) {
      const finalElapsedMs = performance.now() - sortStartTimeRef.current;
      setMetrics((prev) => ({ ...prev, elapsedMs: finalElapsedMs }));
      sortStartTimeRef.current = null;
    }
  };

  const handleSort = () => {
    if (isSortingRef.current) return;

    const steps = generateSortSteps(algorithm, array);
    if (steps.length === 0) return;

    const alreadySorted = isArraySorted(array);

    clearScheduledTimer();
    clearElapsedInterval();
    isSortingRef.current = true;
    setIsSorting(true);
    setRunStatus('sorting');
    setIsSortingAlreadySorted(alreadySorted);
    setActiveIndices([]);
    setSortedIndices([]);

    const startTime = performance.now();
    sortStartTimeRef.current = startTime;
    setMetrics({
      comparisons: 0,
      swaps: 0,
      currentStep: 0,
      totalSteps: steps.length,
      elapsedMs: 0,
    });

    elapsedIntervalRef.current = window.setInterval(() => {
      if (!isSortingRef.current || sortStartTimeRef.current === null) return;
      const elapsedMs = performance.now() - sortStartTimeRef.current;
      setMetrics((prev) => ({ ...prev, elapsedMs }));
    }, 50);

    const playStep = (stepIndex: number) => {
      if (!isSortingRef.current) return;

      const step = steps[stepIndex];
      applyStep(step, stepIndex, steps.length);

      if (stepIndex + 1 < steps.length) {
        timerIdRef.current = window.setTimeout(() => {
          playStep(stepIndex + 1);
        }, sortingSpeedRef.current);
      } else {
        timerIdRef.current = null;
        clearElapsedInterval();
        const finalElapsedMs =
          sortStartTimeRef.current !== null
            ? performance.now() - sortStartTimeRef.current
            : 0;
        sortStartTimeRef.current = null;
        isSortingRef.current = false;
        setIsSorting(false);
        setRunStatus('completed');
        setLastCompletedAlgorithm(algorithm);
        setMetrics((prev) => ({ ...prev, elapsedMs: finalElapsedMs }));
      }
    };

    playStep(0);
  };

  const handleAlgorithmChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setAlgorithm(e.target.value as AlgorithmName);
  };

  const handleSizeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setArraySize(Number(e.target.value));
  };

  const handleSpeedChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSortingSpeed(Number(e.target.value));
  };

  const arrayIsCurrentlySorted = array.length > 1 && isArraySorted(array);
  const switchedAlgorithmOnSortedArray =
    !isSorting &&
    arrayIsCurrentlySorted &&
    lastCompletedAlgorithm !== null &&
    lastCompletedAlgorithm !== algorithm;

  const statusLabel = (() => {
    if (runStatus === 'sorting') return 'Sorting...';
    if (runStatus === 'stopped') return 'Stopped';
    if (runStatus === 'completed') return 'Sorted';
    return 'Ready';
  })();

  // Calculate dynamic width based on array size
  const barWidth = Math.max(10, Math.floor(600 / arraySize) - 4);

  return (
    <div className="visualizer-container">
      <div className="controls-panel">
        <div className="control-group">
          <label htmlFor="algorithm">Algorithm:</label>
          <select
            id="algorithm"
            value={algorithm}
            onChange={handleAlgorithmChange}
            disabled={isSorting}
          >
            {ALGORITHM_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="arraySize">Array Size: {arraySize}</label>
          <input
            type="range"
            id="arraySize"
            min="5"
            max="50"
            value={arraySize}
            onChange={handleSizeChange}
            disabled={isSorting}
          />
        </div>

        <div className="control-group">
          <label htmlFor="sortingSpeed">Delay (ms): {sortingSpeed}</label>
          <input
            type="range"
            id="sortingSpeed"
            min="10"
            max="500"
            step="10"
            value={sortingSpeed}
            onChange={handleSpeedChange}
            disabled={isSorting}
          />
        </div>
      </div>

      <div className="metrics-panel" aria-label="Sorting metrics">
        <div className="metric-item">
          <span className="metric-label">Status</span>
          <span className={`metric-value status-pill status-${runStatus}`}>
            {statusLabel}
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Comparisons</span>
          <span className="metric-value" data-testid="metric-comparisons">
            {metrics.comparisons}
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Swaps / Writes</span>
          <span className="metric-value" data-testid="metric-swaps">
            {metrics.swaps}
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Steps</span>
          <span className="metric-value" data-testid="metric-steps">
            {metrics.currentStep} / {metrics.totalSteps}
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Elapsed Time</span>
          <span className="metric-value" data-testid="metric-elapsed">
            {formatElapsedTime(metrics.elapsedMs)}
          </span>
        </div>
      </div>

      {isSorting && isSortingAlreadySorted && (
        <div className="status-banner status-banner-active" role="status">
          <span>
            Sorting an already fully sorted array with <strong>{algorithm}</strong>.
          </span>
        </div>
      )}

      {!isSorting && arrayIsCurrentlySorted && (
        <div className="status-banner status-banner-info" role="status">
          <span>
            {switchedAlgorithmOnSortedArray ? (
              <>
                Array is already fully sorted (by {lastCompletedAlgorithm}). Clicking{' '}
                <strong>Sort!</strong> will run <strong>{algorithm}</strong> on this
                sorted array.
              </>
            ) : runStatus === 'completed' && isSortingAlreadySorted ? (
              <>
                Finished running <strong>{algorithm}</strong> on an already fully sorted
                array.
              </>
            ) : (
              <>
                Array is fully sorted. Switch algorithms to test sorted-array behavior or
                shuffle for a new unsorted array.
              </>
            )}
          </span>
          <button
            type="button"
            className="banner-action-button"
            onClick={resetArray}
          >
            Shuffle Array
          </button>
        </div>
      )}

      <div className="array-container">
        {array.map((value, idx) => {
          const isActive = activeIndices.includes(idx);
          const isSorted = sortedIndices.includes(idx);

          let backgroundColor = '#646cff'; // default blue
          if (isSorted) backgroundColor = '#22c55e'; // green when sorted
          if (isActive) backgroundColor = '#eab308'; // yellow when comparing

          return (
            <div className="array-bar-container" key={idx}>
              <div
                className="array-bar"
                style={{
                  height: `${value * 3}px`,
                  width: `${barWidth}px`,
                  backgroundColor,
                }}
              ></div>
              {/* Hide labels if there are too many bars to prevent overlapping */}
              {arraySize <= 25 && <div className="array-bar-label">{value}</div>}
            </div>
          );
        })}
      </div>

      <div className="controls">
        <button onClick={resetArray} disabled={isSorting}>
          Generate New Array
        </button>
        <button className="primary-button" onClick={handleSort} disabled={isSorting}>
          Sort!
        </button>
        <button className="danger-button" onClick={handleStop} disabled={!isSorting}>
          Stop Sorting
        </button>
      </div>
    </div>
  );
};

function randomIntFromInterval(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export default SortingVisualizer;
