# CiteMint — One-Click Academic Citation & Bibliography Builder

> Extracts author, title, date, and URL into APA 7, MLA 9, Chicago, Harvard, or BibTeX—with true rich-text italics copy & project basket.

**Manifest V3 (`v1.0.0`)** · Local-First · Zero Login · Zero Tracking

![CiteMint Preview](docs/preview.png)

## What It Can Do (Screenshots)

| 1. Auto-Extracted Citation Metadata | 2. 5 Output Formats (BibTeX) |
| :---: | :---: |
| ![1. Auto-Extracted Citation Metadata](docs/01-overview.png)<br>_Parses JSON-LD & Highwire citation tags into formatted references._ | ![2. 5 Output Formats (BibTeX)](docs/02-action.png)<br>_Instant switching across APA 7, MLA 9, Chicago, Harvard, and BibTeX._ |

| 3. Bibliography Basket | 4. Export .bib & Manage Items |
| :---: | :---: |
| ![3. Bibliography Basket](docs/03-controls.png)<br>_Accumulate multi-source citations and toggle in-text formats._ | ![4. Export .bib & Manage Items](docs/04-result.png)<br>_Download ready-to-compile .bib files or remove entries cleanly._ |

## Overview
Generate APA, MLA, Chicago, Harvard, and BibTeX citations with true italics copy and local bibliography baskets. Built using `Toolbar Action Popup` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- Deep extraction from all `citation_author` / `citation_*` tags (DOI, volume, issue, pages, full date), full JSON-LD `@graph`, OpenGraph, and `<time>`
- 5 formats: APA 7th, MLA 9th, Chicago, Harvard, and BibTeX (`@article` vs `@misc`) with proper author initials/ordering
- Editable Author, Date, Title, Site/Journal, and DOI fields with in-place Basket updates & Re-extract reset
- Copies real rich-text italics (HTML + Plain Text) for single citations or all Basket references in the active style
- Local Project Bibliography Basket + `.bib` export & Clear controls

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Clear`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `activeTab, scripting, storage, clipboardWrite`

- **`activeTab`**: Grants temporary access to the currently active tab solely upon explicit toolbar or shortcut invocation.
- **`scripting`**: Injects local styles or reader/helper scripts into pages when requested.
- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`clipboardWrite`**: Copies formatted text, citations, markdown, or images cleanly to the system clipboard.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/citemint.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `citemint` folder.

## Project Structure
```text
citemint/
.gitignore
LICENSE.md
PRIVACY.md
README.md
manifest.json
docs/
  preview.png
  01-overview.png
  02-action.png
  03-controls.png
  04-result.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
