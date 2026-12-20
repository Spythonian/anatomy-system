# Module 07 local validation — 2026-12-20

Engineering preview passes the following checks. This record does not establish anatomical acceptance or release readiness.

## Source and state

- `npm run typecheck` — passed.
- `npm run build` — final-source production compilation, TypeScript and static generation passed. Prebuild anatomical manifests, system membership, appearance, prepared dissection and microscopic validation passed.
- `npm run verify:microscopic` — passed: five unique referenced records; valid explicit relationship/reference targets; membrane classification; supported-organ entry; repeated entry preserving the camera checkpoint; all levels and components; unsupported-ID rejection; back/reset; heart state, labels and camera retention; nested body return; dissection entry guard.
- `npm run verify:organs` and `npm run verify:camera` — passed existing focused regression checks.
- `git diff --check` — passed. Existing unrelated working-tree changes were retained; no commit or deployment performed.

## Real browser

Used the cached Playwright CLI against a fresh production preview, with installed Chrome/Chromium and native Apple M1 ANGLE/Metal rendering. The full final-build journey passed with **zero page errors**:

1. Body → heart → microscopic tissue.
2. Actual canvas picking into the representative cell.
3. Visible canvas changes when labels are toggled, zoomed and rotated.
4. All five information/scene views, component-to-cell back navigation and reset.
5. Three microscopic → heart → microscopic cycles.
6. 390 × 844 mobile layout, no horizontal overflow and actual canvas changes from mobile zoom.
7. Keyboard focus/Enter component selection.
8. Simulated WebGL context loss, continued referenced text and successful viewer retry.
9. Return through the heart to the body.

An additional isolated browser page disabled WebGL 2 before startup. The named controls still navigated referenced nucleus information and returned through the heart to the body, with zero page errors.

The first recovery experiment exposed a DOM-portal cleanup failure. Microscopic labels now use disposable WebGL sprite textures, with equivalent named sidebar controls. The complete recovery and navigation journey passed after this correction. Existing Three.js `Clock` deprecation warnings remain; context-loss logging is expected in the deliberate loss/retry check.

A requested tissue render submitted **52 draw calls and 6,902 triangles** locally. Submission counters stayed unchanged on a later idle read, consistent with demand rendering. This is a submission sample, not an FPS, peak-memory, thermal or wider-device qualification.

Saved CLI journey, fallback source, raw successful journey output and structured results are in [evidence](evidence/results.json). The `browser-journey.txt` and `browser-fallback.txt` files contain functions for the Playwright CLI `run-code` command, run with a page already open at the production preview origin. They are evidence helpers, not Playwright Test specs.

Visual inspection: `output/playwright/m07-tissue.png`, `m07-cell.png`, `m07-mitochondrion.png` and `m07-mobile.png`. These runtime screenshots are local output artifacts. The settled mobile image confirms rendered tissue, not merely a non-overflowing layout. Diagrams remain deliberately schematic.

## Open acceptance

- Specialist validation of science, diagram shapes, labels and explicit simplifications.
- Reviewed specimen assets and scientific/rights acceptance for any future third-party additions.
- Learner and assistive-technology walkthroughs.
- Sustained frame-time, peak-memory and additional physical-device/browser qualification.
- Epithelial/connective/nervous tissue, other cell types and further cellular components are not claimed delivered by this first path.
