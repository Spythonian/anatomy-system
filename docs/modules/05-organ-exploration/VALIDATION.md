# Module 05 — Local validation

2026-12-20. Final source validated with Node 22.23.2 and a local production preview at `http://127.0.0.1:3210`. Browser checks used the installed Playwright CLI and local Chromium/Chrome, with desktop 1440 × 1000 and mobile-layout 390 × 844 viewports. No deployment or specialist acceptance is implied.

## Passing checks

- `npm run typecheck`.
- `npm run build`, including anatomical manifest/data, discovery, system-membership, supplementary-registration and illustrative-appearance gates.
- `npm run verify:organs`: actual heart asset exists; 40 source concepts / 83 mesh bindings; four featured IDs have references; state transitions preserve the body checkpoint; loading-time selection resolves; repeat entry, reset, retry, part reveal/focus, label preference, camera restoration and related-system exit work.
- Production browser: enter from **Explore heart** and from a selected heart component through discovery → **Explore this organ**. The isolated view contains 83 source components.
- Numbered locator click and keyboard Enter on a named featured part update the shared information panel. Optional labels disappear/reappear. Choosing a hidden featured part reveals it and enables focus. Labels, selection and camera interactions request no additional GLBs.
- Return restores body selection, individually hidden state and separate body search. A rotate/zoom round trip produces byte-identical canvas screenshots before entry and after return (`cmp` exit 0).
- Inject an HTTP 503 only for `heart.glb`: show retry; select a featured explanation while geometry is unavailable; retain organ mode/body checkpoint; remove the failure and retry to resolve the selected geometry.
- Delay heart loading, return before it completes, and wait beyond the delay: body remains skin-only, with one source component; stale heart records do not overwrite it.
- Mobile layout has no horizontal document overflow. Named controls, overview and return remain operable.
- Three repeated skin → heart → skin cycles: newly tracked live WebGL allocations after each return are consistently **4 buffers / 1 texture**. Resources replaced by each cycle are deleted. There are **0 draw calls during 600 ms idle**. These counts track allocations after instrumentation, not total process/GPU memory or physical-device frame budgets.
- Final production interaction/cancellation runs have **no uncaught page errors**. The intentionally injected 503 creates its expected console resource error; normal runs have no console errors. An existing Three.js Clock deprecation warning remains.

## Local artifacts

- `output/playwright/module5-heart.png` — desktop heart overview and locators; visually inspected.
- `output/playwright/module5-mobile.png` — mobile layout.
- `output/playwright/module5-body-before.png` and `module5-body-after.png` — exact restored canvas comparison.
- Playwright CLI transcripts/snapshots and console history are under `.playwright-cli/` (local ignored output).

The resource probe observes create/delete operations through `WebGL2RenderingContext` and checks stable post-return counts. It does not measure all graphics-driver allocation, peak memory, sustained frame time or anatomical correctness. The mobile check is browser viewport emulation, not a physical touch-device test. Physical devices, screen readers, learner acceptance and anatomical/content/locator review remain open.
