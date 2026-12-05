# AtomNote

> *Design and implementation of the modular knowledge management environment "AtomNote" using graph visualization.*

**AtomNote** is a local-first desktop knowledge management and active-recall application built with Electron TypeScript. It stores all notes as plain Markdown files and structured JSON metadata directly on disk no proprietary database or cloud lock-in and organizes knowledge around an atomic metaphor designed for modular linking, mastery tracking, and graph visualization.

---

## Core Concepts

AtomNote models a knowledge base using four interconnected layers:

- **Worldline** - a root workspace directory representing a complete knowledge base. Holds global metadata, domains, graph edges, and a collection of Atoms.
- **Domain** - a thematic category used to classify Atoms within a Worldline (stored in `.worldline_data/worldline.json`).
- **Atom** - a modular topic unit represented by a folder inside a Worldline. Groups related notes, aggregated tags, mastery progress, and study decks.
- **Electron** - an individual Markdown note (`*.md`) owned by an Atom, equipped with a unique ID, tags, mastery score, and attached flashcards/quizzes.
- **References & Links** - explicit relationships stored at the Worldline level (`.worldline_data/references.json`, `.worldline_data/links.json`):
  - *Atom References* connect an Atom to other Atoms (*atomic bonds*) or borrow specific Electrons from other Atoms (*covalent electrons*).
  - *Electron Links* connect notes to other notes or Atoms.
- **Study System** - integrated flashcards and quizzes scoped per Electron (`__study__/`), supporting interactive review sessions and mastery tracking.

### Workspace Views

- **Garden View** *(active development)* - structured knowledge environment combining the Worldline navigation tree, Markdown editor with live GFM preview and debounced autosave, note metadata & tag manager, flashcard/quiz panels, and the graph view.
- **Stream View** *(planned)* - lightweight capture space for daily and quick unstructured notes.

---

## Local Storage Structure (Worldline Format)

Every Worldline is a self-contained directory validated against Zod schemas on load:

```text
WORLDLINE/
├── .worldline_data/
│   ├── worldline.json      # Worldline domains and settings
│   ├── references.json     # Atom-to-Atom and Atom-to-Electron references
│   └── links.json          # Electron-to-Electron / Atom links
│
├── ATOM1/
│   ├── .atom_data/
│   │   ├── atom.json       # Atom ID, domainId, description, timestamps
│   │   └── electrons.json  # Electron registry (IDs, filenames, tags, mastery)
│   ├── __study__/
│   │   ├── flashcards.json # Flashcard decks keyed by ElectronId
│   │   └── quizzes.json    # Quiz question decks keyed by ElectronId
│   ├── __cache__/          # Binary artifacts (images, PDFs)
│   ├── ELECTRON1.md
│   └── ELECTRON2.md
└── ATOM2/
    └── ...
```

| Path | Role |
|---|---|
| `.worldline_data/` | Hidden Worldline-level metadata, domains, references, and links |
| `.atom_data/` | Hidden Atom-level metadata and Electron index |
| `__study__/` | Per-Atom flashcard and quiz decks mapped to Electrons |
| `__cache__/` | Cached media and binary artifacts (images, PDFs) |
| `*.md` | Electrons - plain Markdown note files |

---

## Application Architecture

AtomNote follows Electron's multi-process security model with a strict IPC contract and a feature-based React renderer:

```text
src/
├── main/                   # Electron main process (Node.js)
│   ├── index.ts            # Window lifecycle and IPC registration
│   ├── ipc/                # Domain IPC handlers (worldline, atom, electron, study, references, helpers)
│   ├── services/           # Filesystem operations, parsers, and metadata mutators
│   └── utils/              # Zod-validated JSON and file helpers
├── preload/                # Context-isolated bridge exposing typed window.api
├── shared/                 # Process-agnostic contracts shared across main, preload, and renderer
│   ├── ipc-contract.ts     # IpcApi interface and IPC_CHANNELS registry
│   ├── domain/             # Branded IDs, domain view models, Status<T> result types
│   ├── schemas/            # Zod 4 schemas for disk persistence and validation
│   └── utils/              # Filename validation, error codes, warning collector
└── renderer/src/           # React 19 frontend (feature-based architecture)
    ├── views/              # Top-level views (GardenView, StreamView)
    ├── features/
    │   ├── worldline/      # Navigation tree, inline rename/create inputs, modals, context menus, store
    │   ├── editor/         # CodeMirror Markdown editor, preview, NoteMeta, NoteTags
    │   ├── study/          # Flashcards/Quizzes previews, active review session, sync manager, stores
    │   └── graph/          # Worldline graph visualization
    ├── shared/             # Reusable UI primitives (Modal, ChoiceInput), SVG icons, hooks, uiStore
    └── styles/             # Design tokens (variables.css) and global base styles
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Desktop Runtime & Build | Electron 39, `electron-vite` 5, Vite 7, `electron-builder` |
| Language & Validation | TypeScript 5.9 (`strict`), Zod 4 |
| UI & Styling | React 19, Tailwind CSS 4, CSS Modules |
| State Management | Zustand 5, Immer 11 |
| Markdown Editing & Rendering | CodeMirror 6 (`@uiw/react-codemirror`, `@codemirror/lang-markdown`), `react-markdown`, `remark-gfm`, `rehype-raw` |
| Tooling & Docs | ESLint 9, Prettier 3, TypeDoc |

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22.12.0`
- **npm**

### Installation & Development

```bash
# Install dependencies
npm install

# Run in development mode with hot reload
npm run dev
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Electron app in development mode |
| `npm run start` | Preview production build with `electron-vite` |
| `npm run typecheck` | Run TypeScript checks for both Node (`main`/`preload`) and Web (`renderer`) targets |
| `npm run lint` | Run ESLint across the codebase |
| `npm run format` | Format files with Prettier |
| `npm run build` | Type-check and compile `main`, `preload`, and `renderer` bundles |
| `npm run build:win` / `build:mac` / `build:linux` | Package platform-specific distributables |
| `npm run docs` | Generate API documentation via TypeDoc (`docs/api`) |

---

## Roadmap & Status (`v0.1.0`)

- [x] Worldline & Atom Structure Parser (with non-fatal structural warnings)
- [x] Markdown Editor with live GFM preview and debounced autosave
- [ ] **Garden View**
  - Worldline:
    - [ ] Create
    - [x] Read (Parse)
    - [ ] Update
    - [ ] Delete
  - Atom:
    - [x] Create
    - [x] Read
    - [x] Rename / Update
    - [x] Delete
    - [ ] Full Domain management UI *(domain assignment on creation implemented)*
  - Electron:
    - [x] Create
    - [x] Read
    - [x] Rename / Update
    - [x] Delete
    - [x] Tag system
  - Study Section:
    - Flashcards:
      - [x] Create
      - [x] Read
      - [x] Update
      - [x] Delete
      - [x] Study Session
    - Quizzes:
      - [ ] Create *(schema & backend service ready)*
      - [ ] Read
      - [ ] Update
      - [ ] Delete
      - [ ] Study Session
  - [ ] Electron Links
  - [ ] Atom & Electron References *(IPC, store actions & modals in progress; tree rendering pending)*
  - [ ] Worldline Graph
  - [ ] Atom Graph
  - [ ] Artifact Cache (`__cache__/`)
  - [ ] Custom Markdown Components
  - [ ] Polished UI/UX & quick-capture shortcuts
- [ ] **Stream View**
  - [ ] Daily notes
  - [ ] Fast notes

### Post-MVP Technical Roadmap

- Protect concurrent filesystem mutations with a Worldline-level mutex.
- Handle partial deletion failures with clean rollback/recovery guarantees.
- Automatically purge orphaned Electron links and study decks on deletion.
