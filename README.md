# React Sorting Algorithm Visualizer

A dynamic and interactive web application built with React and Vite that visualizes various sorting algorithms including **Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, and Quick Sort**. Watch as columns representing numbers swap places in real-time until the array is fully sorted.

## Features

- **Dynamic Visualization**: See the numbers represented as varying heights of columns.
- **Color-Coded States**:
  - Standard elements are blue.
  - Elements currently being compared are highlighted in **yellow**.
  - Elements that have reached their final sorted position are highlighted in **green**.
- **Interactive Controls**:
  - Dropdown to select the **Algorithm** (Bubble, Selection, Insertion, Merge, Quick).
  - Sliders to adjust the **Array Size** (5 to 50 bars).
  - Sliders to adjust the **Sorting Speed / Delay** (10ms to 500ms).
  - Generate new random arrays on demand.
- **Responsive & Modern UI**: Built with a sleek dark mode interface that adapts to different screen sizes.

## Tech Stack & Versions

| Package / Runtime | Version |
| :--- | :--- |
| React (`react`, `react-dom`) | `^19.3.1` |
| Vite (`vite`) | `^8.4.6` |
| Vite React Plugin (`@vitejs/plugin-react`) | `^6.4.0` |
| TypeScript (`typescript`) | `^7.1.2` |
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

## How It Works

The core of the application lives in `src/components/SortingVisualizer.tsx`. It maintains state utilizing React hooks (`useState`, `useEffect`).

When you select an algorithm and click "Sort!", the respective sorting function (`bubbleSort`, `selectionSort`, etc.) is triggered. These functions are `async` adaptations of the classic algorithms. They use `Promise` combined with `setTimeout` to pause the execution thread inside the loops. During these pauses, they update the component's state (swapping arrays, tracking active indices), triggering a re-render of the DOM so you visually see the bars swap places and change colors before the next iteration begins.

## Build for Production

To create an optimized production build, run:

```bash
npm run build
```
The output will be located in the `dist/` directory, ready to be deployed to any static hosting service.

## Architecture

This diagram outlines the component structure and data flow of the application.

```mermaid
graph TD
    %% Main Application Flow
    HTML["index.html"] --> Main["src/main.tsx"]
    Main --> App["src/App.tsx"]
    
    %% Styles
    CSS["src/index.css"] --> Main
    
    %% Components
    App --> Visualizer["src/components/SortingVisualizer.tsx"]
    
    %% State Management inside Visualizer
    subgraph "SortingVisualizer State"
        State1[("array")]
        State2[("isSorting")]
        State3[("algorithm")]
    end
    Visualizer -. "Reads & Updates" .-> State1
    Visualizer -. "Reads & Updates" .-> State2
    Visualizer -. "Reads & Updates" .-> State3
    
    %% Actions
    subgraph "Actions"
        Act1["resetArray()"]
        Act2["handleSort() async routing"]
        Act3["bubbleSort, mergeSort, etc."]
    end
    
    Visualizer --> Act1
    Visualizer --> Act2
    Act2 --> Act3
    
    %% Effects
    Act1 -. "Generates new random values" .-> State1
    Act3 -. "Swaps array elements iteratively" .-> State1
    Act3 -. "Sets true during, false after" .-> State2
    
    %% UI Elements
    subgraph "UI Rendered"
        UI1["Array Bars / Heights"]
        UI2["Generate Array Button"]
        UI3["Sort Button"]
        UI4["Algorithm Dropdown"]
    end
    
    State1 -. "Determines heights & labels" .-> UI1
    State2 -. "Disables buttons & inputs" .-> UI2
    State2 -. "Disables buttons & inputs" .-> UI3
    State3 -. "Current selection" .-> UI4
    
    classDef file fill:#f9f,stroke:#333,stroke-width:2px;
    classDef state fill:#bbf,stroke:#333,stroke-width:2px;
    classDef action fill:#dfd,stroke:#333,stroke-width:1px;
    classDef ui fill:#ffd,stroke:#333,stroke-width:1px;

    class HTML,Main,App,Visualizer,CSS file;
    class State1,State2 state;
    class Act1,Act2 action;
    class UI1,UI2,UI3 ui;
```
