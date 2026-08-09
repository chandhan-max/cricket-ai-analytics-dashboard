# System Architecture — Cricket AI Analytics

This file describes the system architecture for the Cricket AI Analytics project and includes a Mermaid diagram you can render to an image.

## High-level summary

- Frontend: React app built with Vite (src/) — UI components (CricketDashboard, ODIDataPreview, PlayerAnalytics, etc.). Uses `@convex-dev/auth` and `convex/react` to talk to Convex and manage authentication.
- Static assets: `public/data/ODI_Match_Data.csv` (CSV dataset), images and public files served by Vite.
- Backend: Convex (convex/). Server code includes auth providers (`convex/auth.ts`), HTTP routes (`convex/router.ts` and `convex/http.ts`), server queries/mutations (`convex/_generated/*`, `convex/*.ts` like players.ts, matches.ts, pitchAnalysis.ts, playerAnalytics.ts), and schema (`convex/schema.ts`).
- Data: Convex tables defined in `convex/schema.ts` (players, matches, pitchReports, playerAnalytics plus auth tables).

## Data & control flow (short)

1. User opens the app in the browser (served by Vite dev server or built static site).
2. React (src/) renders UI and uses `ConvexReactClient` to call server queries/mutations via the generated `api` (convex/_generated/api).
3. Server-side Convex functions (defined in `convex/*.ts`) run on Convex backend, interact with Convex DB tables defined in `convex/schema.ts`.
4. Static CSV dataset in `public/data/` is fetched directly by the browser (ODIDataPreview uses `fetch` and PapaParse).
5. Auth is provided by Convex Auth (Password + Anonymous) — routes and helpers in `convex/auth.ts`.

## Mermaid diagram

```mermaid
flowchart LR
  subgraph Browser
    A[User Browser] --> B[Vite Dev Server or Built Static Site]
    B --> C[React App (src/)]
    C -->|fetch /public/data/ODI_Match_Data.csv| StaticData[Public Static Assets]
    C -->|Convex API (convex/react)| ConvexClient[ConvexReactClient]
  end

  subgraph Convex_Backend[Convex Backend]
    ConvexClient --> API[Generated API (convex/_generated/api)]
    API --> ServerFns[Convex Server Functions (matches.ts, players.ts, playerAnalytics.ts, pitchAnalysis.ts)]
    ServerFns --> DB[Convex DB Tables (schema.ts)]
    ServerFns --> Auth[Convex Auth (auth.ts)]
  end

  subgraph DevTooling
    DevScripts[npm run dev] --> Vite[Vite Frontend]
    DevScripts --> ConvexDev[convex dev (local backend)]
  end

  A -. opens URL .-> Vite
  DevScripts -. runs .-> Vite
  DevScripts -. runs .-> ConvexDev

  classDef prod fill:#f5f7ff,stroke:#333,stroke-width:1px
  class Convex_Backend prod
```

## How to render an image

Option A — Quick (VS Code):
- Install "Markdown Preview Mermaid Support" or use the built-in Mermaid preview if you have an extension.
- Open `docs/ARCHITECTURE.md`, preview, and export as PNG/SVG via the extension.

Option B — CLI (generate SVG/PNG):
- Install `mmdc` (mermaid-cli):

```powershell
npm install -g @mermaid-js/mermaid-cli
```

- Then render the diagram to an SVG or PNG (from project root):

```powershell
# Render SVG
mmdc -i docs/ARCHITECTURE.md -o docs/architecture.svg -t default

# Or render to PNG (set background/transparency options as needed)
mmdc -i docs/ARCHITECTURE.md -o docs/architecture.png -t default
```

Note: Some mermaid-cli versions expect `.mmd` input files (pure mermaid source). If so, copy the mermaid code block into `docs/architecture.mmd` and run `mmdc -i docs/architecture.mmd -o docs/architecture.svg`.

## Suggested next steps

- If you want a PNG/SVG created in-repo, I can add a `docs/architecture.mmd` (pure mermaid source) and, if you allow running CLI, run `mmdc` to produce an SVG. Right now I produced the Mermaid block above and a markdown wrapper so you can preview it locally.

---

Generated on: 2025-10-24
