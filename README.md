# React Sorting Algorithm Visualizer

A dynamic and interactive web application built with React, TypeScript, and Vite that visualizes sorting algorithms including **Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, and Quick Sort**. Watch columns representing numbers compare and swap places in real-time alongside live performance metrics.

## Features

- **Dynamic Visualization**: Represents numbers as proportional bars with numeric labels (displayed up to 25 bars to avoid overlap).
- **Color-Coded States**:
  - Default elements are **blue**.
  - Elements currently being compared, swapped, or written are highlighted in **yellow**.
  - Elements that have reached their final sorted position are highlighted in **green**.
- **Interactive Controls**:
  - Dropdown to select the **Algorithm** (Bubble, Selection, Insertion, Merge, Quick).
  - Sliders to adjust **Array Size** (`5` to `50` bars) and **Delay** (`10 ms` to `500 ms`).
  - **Generate New Array**, **Sort!**, and **Stop Sorting** buttons (immediately halts an active sort, clears highlights, and re-enables controls).
- **Already-Sorted Array Handling**:
  - Displays a status banner with an inline **Shuffle Array** button when the array is already sorted.
  - Updates the notice when switching algorithms after a sort completes, and displays an active banner if you choose to visualize running a sort on an already-sorted array.
- **Live Sorting Metrics**: Tracks **Status** (`Ready`, `Sorting...`, `Stopped`, `Sorted`), **Comparisons**, **Swaps / Writes**, **Steps** (`current / total`), and **Elapsed Time** in real time.
- **Responsive UI**: Adapts across screen sizes and supports both dark and light color schemes.

## Tech Stack & Versions

| Package / Runtime | Version |
| :--- | :--- |
| React (`react`, `react-dom`) | `^19.3.1` |
| Vite (`vite`) | `^8.4.6` |
| Vite React Plugin (`@vitejs/plugin-react`) | `^6.4.0` |
| TypeScript (`typescript`) | `^7.1.2` |
| Vitest (`vitest`) | `^4.1.12` |
| React Types (`@types/react`, `@types/react-dom`) | `^19.3.4` / `^19.3.0` |
| Node.js | `^20.19.0` or `>=22.12.0` |

## Prerequisites

- Ensure you have [Node.js](https://nodejs.org/) installed (`20.19+` or `22.12+` required by Vite 8).
- (Optional but Recommended) Use `nvm` (Node Version Manager) to manage your Node version. This project includes an `.nvmrc` file specifying the Node version.

## How to Run Locally

1. **Clone the repository** (if you haven't already):

   ```bash
   git clone https://github.com/Didithekli/react-bubblesort-visualizer.git
   cd react-bubblesort-visualizer
   ```

2. **Use the correct Node version**:
   If you have `nvm` installed, simply run:

   ```bash
   nvm use
   ```

3. **Install Dependencies**:

   ```bash
   npm install
   ```

4. **Start the Development Server**:

   ```bash
   npm run dev
   ```

5. **Open in Browser**:
   Navigate to the local URL provided in your terminal (usually `http://localhost:5173/`).

## Running Tests

Unit tests are written with **Vitest** in `src/algorithms/sortingAlgorithms.test.ts` and cover all 5 sorting algorithms, edge cases, step invariants, `isArraySorted`, and metrics formatting.

```bash
# Run the test suite once
npm test

# Run tests in watch mode
npm run test:watch
```

## How It Works

Sorting logic is decoupled from the UI under `src/algorithms/`:

- **Pure Step Generators** (`bubbleSort.ts`, `selectionSort.ts`, `insertionSort.ts`, `mergeSort.ts`, `quickSort.ts`): Each algorithm takes a `readonly number[]` without mutating it and produces an ordered `SortStep[]` trace containing array snapshots, `activeIndices`, `sortedIndices`, step `kind`, and cumulative `comparisons` and `swaps`.
- **Registry & Helpers** (`src/algorithms/index.ts`, `types.ts`, `metrics.ts`): Exposes `ALGORITHM_NAMES`, `generateSortSteps()`, `isArraySorted()`, and `formatElapsedTime()`.
- **Playback Controller** (`src/components/SortingVisualizer.tsx`): When you click **Sort!**, the component generates the `SortStep[]` trace and plays it back with a cancellable `setTimeout` loop plus a live elapsed-time ticker. Because all 5 algorithms share the same step player, **Stop Sorting**, live metrics, and already-sorted detection work uniformly across every algorithm.

## Build for Production

To type-check and create an optimized production build, run:

```bash
npm run build
```

The output will be located in the `dist/` directory, ready to be deployed to any static hosting service. You can preview the production build locally with `npm run preview`.

## Architecture

This diagram outlines the module structure, state, and data flow of the application.

```mermaid
graph TD
    %% Main Application Flow
    HTML["index.html"] --> Main["src/main.tsx"]
    Main --> App["src/App.tsx"]
    CSS["src/index.css"] --> Main
    App --> Visualizer["src/components/SortingVisualizer.tsx"]

    %% Pure Algorithm Engine
    subgraph "Sorting Engine (src/algorithms/)"
        AlgIdx["index.ts (registry, generateSortSteps, isArraySorted)"]
        AlgTypes["types.ts (SortStep, AlgorithmName)"]
        AlgMetrics["metrics.ts (SortMetrics, formatElapsedTime)"]
        AlgImpl["bubbleSort / selectionSort / insertionSort / mergeSort / quickSort"]
        AlgTests["sortingAlgorithms.test.ts (Vitest)"]
    end

    Visualizer --> AlgIdx
    AlgIdx --> AlgImpl
    AlgIdx --> AlgTypes
    AlgIdx --> AlgMetrics
    AlgTests -. "Verifies" .-> AlgIdx

    %% Visualizer State
    subgraph "SortingVisualizer State"
        State1[("array / activeIndices / sortedIndices")]
        State2[("isSorting / runStatus")]
        State3[("algorithm / arraySize / sortingSpeed")]
        State4[("metrics / isSortingAlreadySorted")]
    end

    Visualizer -. "Reads & Updates" .-> State1
    Visualizer -. "Reads & Updates" .-> State2
    Visualizer -. "Reads & Updates" .-> State3
    Visualizer -. "Reads & Updates" .-> State4

    %% Actions
    subgraph "Playback Actions"
        Act1["resetArray()"]
        Act2["handleSort() step playback"]
        Act3["handleStop() cancel timers"]
    end

    Visualizer --> Act1
    Visualizer --> Act2
    Visualizer --> Act3
    Act2 --> AlgIdx

    %% Effects
    Act1 -. "Generates new array & resets state" .-> State1
    Act2 -. "Applies SortStep snapshots" .-> State1
    Act2 -. "Updates live metrics & status" .-> State4
    Act3 -. "Halts playback & clears highlights" .-> State2

    %% UI Elements
    subgraph "UI Rendered"
        UI1["Controls Panel (Algorithm, Size, Delay)"]
        UI2["Metrics Panel (Status, Comparisons, Swaps, Steps, Time)"]
        UI3["Already-Sorted Banner & Shuffle Action"]
        UI4["Array Bars & Value Labels"]
        UI5["Action Buttons (Generate, Sort!, Stop Sorting)"]
    end

    State3 -. "Drives" .-> UI1
    State4 -. "Drives" .-> UI2
    State4 -. "Controls visibility" .-> UI3
    State1 -. "Determines heights & colors" .-> UI4
    State2 -. "Toggles button disabled states" .-> UI5

    classDef file fill:#f9f,stroke:#333,stroke-width:2px;
    classDef state fill:#bbf,stroke:#333,stroke-width:2px;
    classDef action fill:#dfd,stroke:#333,stroke-width:1px;
    classDef ui fill:#ffd,stroke:#333,stroke-width:1px;

    class HTML,Main,App,Visualizer,CSS,AlgIdx,AlgTypes,AlgMetrics,AlgImpl,AlgTests file;
    class State1,State2,State3,State4 state;
    class Act1,Act2,Act3 action;
    class UI1,UI2,UI3,UI4,UI5 ui;
```
