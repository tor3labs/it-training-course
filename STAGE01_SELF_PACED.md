# Stage 1 — Self-Paced Edition

## Baseline and rollback

- Backup branch: `backup/stage01-before-self-paced-2026-11-30`.
- Baseline commit: `8dfc7968a068699194eb3eda1c49fe2e7e9bcb52`.
- Development branch: `stage01-self-paced`.

## Release scope

- Eight interactive lessons, RU/HY/EN. Existing theory, illustrations and quiz topics retained; practical routes rewritten to be self-contained. Three core tasks and an optional worked challenge per lesson. Two worked open answers and three self-check criteria per answer.
- Closed quiz: best result at least 5/6; previous correct best results remain valid. Completion: simulation, closed quiz, open-answer self-check, report. Real practice is explicitly self-assessed, not inspected by the browser. Stage 1 rubric: 40 points, minimum 28 with mandatory safe software verification and actual practice restore.
- Dedicated reports with examples and explicit verification, optional TXT export; old reports are preserved separately. Separate simulation reset; no server or account.
- Stage overview, incomplete tasks, local JSON progress export/import.
- Browser acceptance uses the MkDocs build and Playwright Chromium, on Ubuntu 24.04. Run `node tests/stage01-self-paced.cjs public` after installing Playwright and its Chromium runtime.
- This edition updates the interactive website. Archived PDF/DOCX and older static Markdown handbooks are not regenerated. Armenian language editing is recommended before commercial distribution; automated tests do not establish native-level linguistic accuracy.
