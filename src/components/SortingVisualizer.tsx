import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  ALGORITHM_NAMES,
  generateSortSteps,
  type AlgorithmName,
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

  const isSortingRef = useRef(isSorting);
  isSortingRef.current = isSorting;

  const sortingSpeedRef = useRef(sortingSpeed);
  sortingSpeedRef.current = sortingSpeed;

  const timerIdRef = useRef<number | null>(null);

  const clearScheduledTimer = () => {
    if (timerIdRef.current !== null) {
      window.clearTimeout(timerIdRef.current);
      timerIdRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearScheduledTimer();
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
    const newArray: number[] = [];
    for (let i = 0; i < arraySize; i++) {
      // Dynamic range to keep bars within visual limits
      newArray.push(randomIntFromInterval(10, 100));
    }
    setArray(newArray);
    setActiveIndices([]);
    setSortedIndices([]);
  };

  const applyStep = (step: SortStep) => {
    setArray(step.array);
    setActiveIndices(step.activeIndices);
    setSortedIndices(step.sortedIndices);
  };

  const handleSort = () => {
    if (isSortingRef.current) return;

    const steps = generateSortSteps(algorithm, array);
    if (steps.length === 0) return;

    clearScheduledTimer();
    isSortingRef.current = true;
    setIsSorting(true);
    setActiveIndices([]);
    setSortedIndices([]);

    const playStep = (stepIndex: number) => {
      if (!isSortingRef.current) return;

      const step = steps[stepIndex];
      applyStep(step);

      if (stepIndex + 1 < steps.length) {
        timerIdRef.current = window.setTimeout(() => {
          playStep(stepIndex + 1);
        }, sortingSpeedRef.current);
      } else {
        timerIdRef.current = null;
        isSortingRef.current = false;
        setIsSorting(false);
      }
    };

    playStep(0);
  };

  const handleSizeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setArraySize(Number(e.target.value));
  };

  const handleSpeedChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSortingSpeed(Number(e.target.value));
  };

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
            onChange={(e) => setAlgorithm(e.target.value as AlgorithmName)}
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
      </div>
    </div>
  );
};

function randomIntFromInterval(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export default SortingVisualizer;
