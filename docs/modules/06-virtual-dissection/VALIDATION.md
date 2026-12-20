# Module 06 — Local validation

2026-12-20, Node 22.23.2, local production preview `http://127.0.0.1:3210`. Playwright CLI checks used the installed Chrome/Chromium browser, desktop 1440 × 1000 and mobile-layout 390 × 844. Results are engineering evidence, not medical acceptance or a production deployment.

## Passing source and geometry checks

- Standalone `npm run typecheck` passes.
- Final `npm run build` passes production compilation/TypeScript, original anatomy/discovery/system/appearance gates and the new prepared-dissection gate.
- `npm run verify:organs` passes the existing Module 05 state/data checks.
- `npm run verify:dissection` reproduces the GLB/manifest/provenance byte for byte, verifies source/output SHA-256, parses actual compressed geometry, resolves every mesh through its manifest, checks finite positions/unit normals, and verifies complete unique grouping of 85 pieces.
- Independent source comparison verifies complementary window surface areas within 1e-5 relative error, wall registration/bounds within 1e-7 m and unchanged uncut-component surface areas. The source GLB remains unchanged.
- Actual CPU rays through the same render-batch geometry, on a 32 × 32 viewer-facing grid: 192 rays initially hit the window pieces; after removal 171 reach other source components, including 5 reaching valve/papillary components. This confirms an actual internal-source reveal; it does not establish a correct teaching or surgical plane.
- State checks cover edits before load, source-part selection, mixed layers, selection clearing on removal, reveal of hidden parts, undo/reset, nested organ/body checkpoints and camera poses, retry/deferred hidden-part selection, and related-system navigation out of the session.

## Passing browser checks

- Main view still loads only the skin GLB initially. The dedicated prepared derivative loads on entry.
- Opening the windows changes actual canvas pixels. Undo and independently restoring both windows produce byte-identical restored canvas images with labels disabled.
- Internal canvas locators and keyboard Enter on named controls update the shared information panel. Removing the selected component clears selection. Revealing one component in a hidden group marks its checkbox indeterminate; selecting the mixed group restores its components.
- Layer/label, undo/reset and camera/selection controls do not refetch models. Reset preserves the camera/session and restores prepared visibility, with cavity-space overlays hidden.
- Body → heart → dissection → heart → body preserves both parent selections and camera states. Heart and body canvas screenshots each match their respective pre-entry image byte for byte.
- Injected HTTP 503 on the prepared GLB shows retry. Text remains usable; edits made while unavailable survive retry. A deferred internal selection reveals its previously hidden component when geometry arrives.
- Returning during a delayed prepared-asset request cancels stale publication; the body remains skin-only after waiting beyond the delay.
- Mobile layout has no horizontal overflow; open/reset and exit remain operable. This is viewport emulation, not physical touch-device acceptance.
- Three skin → dissection → skin cycles return to stable newly tracked allocations of **4 buffers / 1 texture** each. Dissection produces **0 draws during a 600 ms idle interval**. Counts observe allocations after instrumentation, not total GPU/process memory, sustained frame rate or peak-device budgets.
- No uncaught page errors. Recovery probes create the expected injected HTTP 503 console error. Normal runs have no application console errors; the existing Three.js Clock deprecation warning remains.

## Whole-body regression

`EXPLORER_URL=http://127.0.0.1:3210 npm run verify:browser` passes against the final build: global discovery/relationships, pending retry, no-WebGL text fallback, all eleven system previews, shared membership/visibility, on-demand caching, partial retry, combined-body layer canvas changes, 14 body subsets, unique mesh selection, restore, no toggle refetch, subset switching, keyboard/tablet/mobile checks and no page errors.

The system verifier now inventories the registered body-asset catalog rather than every JSON file in the manifest directory. This preserves its original 1,016 canonical-mesh/system coverage assertions while excluding the separately validated prepared derivative, which intentionally reuses source concept IDs and adds four split representation IDs.

## Artifacts and limits

[Structured result](evidence/local-validation.json) retains counts and check results. Local ignored screenshots are under `output/playwright/`:

- `module6-intact.png`, `module6-open.png`: overall prepared preview before/after opening; visually inspected. The prepared default is not a complete intact heart: source coverage is incomplete and cavity overlays are omitted.
- `module6-walls-restored.png`, `module6-windows-open.png`: fixed-camera canvas comparison, with labels disabled.
- `module6-heart-before.png` / `module6-heart-after.png` and `module6-body-before.png` / `module6-body-after.png`: exact nested return comparisons.
- `module6-mobile.png`: responsive layout.

CLI snapshots and console transcripts are retained locally in `.playwright-cli/`. The ray and browser checks prove geometry/interaction behavior only. Qualified review of the source structures, geometric planes, open boundaries, educational content and labels remains required, together with assistive-technology, physical-device and learner acceptance.
