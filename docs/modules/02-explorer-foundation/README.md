# Module 02 — Explorer foundation

**Current status, 2026-12-20:** core engineering implemented in one shared three-panel explorer; final scientific, accessibility and target-device acceptance remain open.

The default page opens the source skin model under Body systems and downloads only that GLB initially. The workspace supports source-defined systems, combined body layers and individual subsets. It uses Next.js App Router, TypeScript, React Three Fiber/Three.js/Drei and Zustand, without a backend.

Delivered controls: canvas/list selection and highlighting; orbit/pan/zoom; four view presets, reset and focus; explicit keyboard-operable zoom/rotation buttons; bounds framing across scales/aspect ratios; independent layer/mesh visibility and restore. Navigation and information panels scroll while retaining the desktop viewer.

Assets load progressively with streamed progress, parsing states, retries and cancellation of stale sessions. Successful system assets survive a partial failure. Failed global discovery retains the requested selection through retry. Renderer context loss exposes remount/retry. Owned geometry/materials are disposed when the scene session exits. Idle rendering is on demand with capped device pixel ratio.

Discovery now searches the full lightweight source index without fetching the entire model library. Selecting an unloaded structure requests its containing subset, then selects/reveals/focuses it. Loaded targets retain the current body context. Related structures and memberships navigate in the same workspace. A selected focus is preserved as later bundles finish loading. Referenced pending records remain readable during loading or unavailable graphics.

Local Chromium lifecycle measurements on Apple M1: zero draws over 500 ms idle; after each of three skeleton-to-skin replacements, active WebGL buffers return from 606 to 3 and replaced buffers are deleted. This is measured buffer disposal, not total GPU memory or physical-device certification.

Remaining: actual screen-reader and physical touch walkthroughs, lower-powered target-device load/frame/memory budgets, expert body acceptance and learner acceptance. Cross-browser results and all current check outcomes belong in the [core delivery record](../../core-body/STATUS.md). No production deployment is implied.

[TODO](TODO.md) · [Review handoff](../../core-body/REVIEW-HANDOFF.md) · [Module index](../README.md)

## Shared rendering continuation — 2026-12-20

Module 04 now supplies the shared per-asset anatomy batching implementation in `src/anatomy-engine/batching/anatomy-batch.ts`, preserving the foundation's demand rendering, camera command API and progressive loading. See [Module 04 delivery notes](../04-body-systems/README.md) and [validation](../04-body-systems/VALIDATION.md). Source geometry and CPU picking checks pass. Module 04 now records passing native Apple M1 GPU and SwiftShader shader/event, draw-count, partial-loading and resource-handle checks, plus full Chromium interaction regressions. Sustained frame-time, peak-memory and wider physical-device acceptance remain open.
