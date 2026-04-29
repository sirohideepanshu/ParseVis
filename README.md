# ParseVis

ParseVis is an interactive compiler design project that helps students understand how different parsing techniques work by turning grammar analysis into a visual, step-by-step experience. The application accepts a context-free grammar, computes parsing data structures, builds parsing tables, and simulates how the parser processes an input string.

It is designed as a learning-focused visualizer for core compiler concepts such as `FIRST`/`FOLLOW` sets, `LL(1)` parsing, LR-family automata, parsing tables, conflict detection, and parse tree construction.

## Key Features

- Input and validate context-free grammars in a simple production format
- Compute `FIRST` and `FOLLOW` sets automatically
- Generate `LL(1)` parsing tables with conflict reporting
- Build canonical item sets for `LR(0)`, `SLR(1)`, `LALR(1)`, and `CLR(1)`
- Generate `ACTION` and `GOTO` tables for LR-family parsers
- Detect parsing conflicts such as shift/reduce and reduce/reduce conflicts
- Simulate parsing step by step with stack, input, and action trace
- Visualize the generated parse tree for the given input string
- Run as both a web app and a desktop app using Electron

## Supported Parser Modes

- `LL(1)`
- `LR(0)`
- `SLR(1)`
- `LALR(1)`
- `CLR(1)`

## Tech Stack

- `React`
- `Vite`
- `Tailwind CSS`
- `Electron`
- `JavaScript (ES Modules)`

## Project Workflow

ParseVis follows this high-level pipeline:

1. User enters a grammar and input string
2. The grammar is parsed and validated
3. The application computes `FIRST` and `FOLLOW` sets
4. Based on the selected mode, it generates:
   - an `LL(1)` table, or
   - LR canonical states with `ACTION` / `GOTO` tables
5. The parser simulation runs step by step
6. The resulting parse trace and parse tree are displayed visually

## Getting Started

### Prerequisites

- `Node.js` 18 or later
- `npm`

### Install Dependencies

```bash
npm install
```

### Run the Web App

```bash
npm run dev
```

After starting the development server, open the local Vite URL shown in the terminal.

### Run the Desktop App

```bash
npm run dev:app
```

This starts the Vite frontend and launches the Electron desktop shell.

## Build Commands

### Build the Web Version

```bash
npm run build
```

### Build the Desktop App

```bash
npm run build:app
```

### Build the Installer

```bash
npm run build:installer
```

Generated desktop output is written to the `release/` directory.

## Grammar Input Format

Use the following rules while entering grammar:

- Use `->` or `→` for productions
- Use `|` for alternatives
- Use `ε` for epsilon
- Prefer space-separated symbols for clearer parsing
- Use uppercase symbols for non-terminals such as `E`, `T`, `F`, `E'`

### Example Grammar

```text
E -> T E'
E' -> + T E' | ε
T -> F T'
T' -> * F T' | ε
F -> ( E ) | id
```

### Example Input

```text
id + id * id
```

## Output Provided by the Application

Depending on the parser mode, ParseVis displays:

- grammar analysis results
- `FIRST` and `FOLLOW` sets
- parsing tables
- canonical LR item sets
- parser conflicts
- step-by-step parser execution
- parse tree visualization

## Project Structure

```text
ParseVis/
├── electron/            # Electron main and preload files
├── src/
│   ├── components/      # UI panels for grammar, sets, tables, states, and simulation
│   ├── data/            # Default sample grammar and input
│   ├── lib/             # Grammar parsing and LL/LR parser logic
│   ├── styles/          # Application styling
│   ├── App.jsx          # Main app workflow
│   └── main.jsx         # Frontend entry point
├── dist/                # Production web build output
├── release/             # Electron build output
├── package.json
└── README.md
```

## Educational Value

ParseVis is built for compiler design learning and demonstration. It helps users:

- understand how grammars are processed internally
- compare predictive parsing with LR-family parsing
- observe parser decisions at each step
- identify grammar conflicts and parser limitations
- connect parsing tables with parse tree generation

## Team

- **Lead:** Deepanshu
- **Team Member:** Yashvardhan

## Future Enhancements

- grammar simplification utilities such as left recursion removal and left factoring
- richer parse tree styling and export support
- more grammar examples for classroom use
- support for syntax highlighting and grammar presets
- deployment for public browser access

## License

This project is currently intended for academic and educational use.
