# IBC Charts Pro

IBC Charts Pro is a local-first Next.js workspace for editing ChordPro source, previewing readable charts, and exporting selectable-text PDFs for rehearsal and performance. It stores chart data in SQLite on the machine running the app. There are no accounts, uploads, cloud services, network catalogues, analytics, or MIDI behavior.

## Features

- Create, edit, search, duplicate, and delete personal charts.
- Edit ChordPro source with inline validation warnings that preserve useful source text.
- Organize charts by parsed sections and preview the rendered result in real time.
- Transpose preview and PDF output without rewriting the stored ChordPro source.
- Export selectable-text PDFs with configurable paper, font, spacing, margins, and accidental style.
- Persist metadata, sections, source, notes, and transpose state in a local SQLite database.

## Quick path

1. Install Node.js 20.11 or newer.
2. Run `npm ci`.
3. Start the app with `npm run dev`.
4. Open `http://localhost:3000`.

The database defaults to `./data/charts.sqlite`. Set `DATABASE_PATH` to use another local file.

## Local development

```bash
npm ci
npm run dev
```

For a different database location, set the variable before starting the server:

```bash
DATABASE_PATH=/path/to/charts.sqlite npm run dev
```

## Docker

The image uses the Next.js standalone output and binds to `0.0.0.0:3000`.

```bash
docker build -t ibc-charts-pro .
docker run --rm -p 3000:3000 -v "$(pwd)/data:/app/data" ibc-charts-pro
```

Or use Compose:

```bash
docker compose up --build
```

The container uses `/app/data/charts.sqlite`. The `./data:/app/data` mount keeps the SQLite file outside the container. Tables and indexes are created automatically on startup, and the first empty database receives one short original sample chart.

The image is built with Next.js standalone output and runs the production server through `scripts/start.sh`.

## Persistence

The application is local-only by design. SQLite is created on first startup, and `DATABASE_PATH` controls its location. The repository ignores SQLite files so personal chart content is never included in Git by accident. Keep the `data/` directory mounted when using Docker.

## Backup and restore

Stop the app before copying the SQLite file so the backup is consistent.

```bash
cp data/charts.sqlite data/charts.sqlite.backup
cp data/charts.sqlite.backup data/charts.sqlite
```

The database contains songs, ordered sections, ChordPro source, Markdown notes, metadata, transpose state, and timestamps. Cover images are optional metadata stored in the same record.

For a more conservative backup, use SQLite's online backup command while the app is stopped:

```bash
sqlite3 data/charts.sqlite ".backup 'data/charts.sqlite.backup'"
```

## Migrations

The app bootstraps the current SQLite tables and indexes with idempotent `CREATE IF NOT EXISTS` statements. The SQL file in `drizzle/` is the generated initial schema, not an automatic migration runner. Back up the database before changing the schema and apply any future `ALTER TABLE` changes deliberately.

## Development commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run lint`, `npm run typecheck`, and `npm test` are the focused quality gates. `npm run build` verifies the production standalone bundle.

## Architecture

| Area | Responsibility |
| --- | --- |
| `lib/chordpro` | Parser AST, section detection, chord validation, and pure transposition |
| `lib/db` | Drizzle schema, SQLite bootstrap, seed, and repository operations |
| `lib/pdf` | Node-compatible `pdf-lib` export from the shared structured chart model |
| `app/api` | Node runtime route handlers for CRUD, duplication, and PDF export |
| `components/chart-editor` | Metadata, section map, source editor, notes, and save actions |
| `components/chart-preview` | Real-time chart rendering, map, zoom, and export settings |
| `components/library` | Search, sorting, selection, duplication, deletion, and empty states |

## Astryx integration

Astryx is the visual foundation. The app imports its reset, component, and neutral theme CSS, and uses verified subpath components including `Button`, `TabList`, `Tab`, `TextInput`, `TextArea`, `Selector`, `Badge`, `Icon`, `IconButton`, and `AlertDialog`. Astryx does not expose components literally named `Tabs` or `Select` in the installed CLI, so the closest verified equivalents are used. The editor layout remains semantic HTML with the Astryx theme tokens and a small set of chart-specific CSS tokens.

Inspect the installed component APIs with:

```bash
npx astryx component Button
npx astryx component TabList
npx astryx component Selector
npx astryx component TextArea
```

## ChordPro support

The parser accepts metadata for title, artist, album, key, tempo, and time; start/end verse, chorus, bridge, intro, pre-chorus, outro, and tag blocks; custom section labels; comments; page breaks; and chord roots with sharp/flat accidentals plus `7`, minor, `sus`, `add`, `dim`, `aug`, and slash-bass suffixes. Invalid directives or chord tokens are retained as useful source and shown as non-fatal warnings.

Transposition affects only the preview and PDF output. The stored ChordPro source, original key, selected key, and semitone offset remain separate.

## PDF export

PDF generation runs on the server with `pdf-lib` from the same parsed chart model used by the preview. Text remains selectable in the exported document. Export settings include paper size, font size, line spacing, margins, and sharp or flat accidental rendering.

## Limits

- There is no account system, collaboration, cloud sync, external catalogue, analytics, or network runtime dependency.
- The app is intended for local personal or small-team workflows, not multi-user concurrent editing.
- Cover-image metadata is persisted, but the current UI has no image editor or file upload workflow.
- PDF notes support plain Markdown text extraction rather than full Markdown layout.
- The SQL file in `drizzle/` is the generated initial schema. It is not an automatic migration runner; back up the database before deliberate schema changes.

## Video presentation

The product presentation is isolated in `remotion/` and uses only local vector shapes and system fonts. It does not load network assets at runtime.

### Quick path

```bash
npm ci
npx remotion browser ensure
npm run video:studio
npm run video:render
```

The Studio opens a local preview. The rendered 1920x1080 MP4 is written to `remotion/out/ibc-charts-pro-presentation.mp4`.

### Video commands

| Command | Purpose |
| --- | --- |
| `npx remotion browser ensure` | Install or verify the local Chromium used by Remotion. |
| `npm run video:studio` | Open the Remotion Studio for timeline and composition preview. |
| `npm run video:render` | Render the `IbcChartsProPresentation` composition to MP4. |
| `npm run video:still` | Render a still from the editor scene for a quick visual check. |

Copy and timing live in `remotion/components/*Scene.tsx` and `remotion/Presentation.tsx`. The composition is 30 seconds at 30 fps, 1920x1080. Adjust `Sequence` ranges in `Presentation.tsx` when changing the narrative timing, keeping the total at 900 frames unless the duration is intentionally changed in `remotion/Root.tsx`.
