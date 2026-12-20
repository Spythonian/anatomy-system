# Module 04 validation — 2026-12-20

Latest continuation: [Modules 01–04 delivery and observed results](../../core-body/STATUS.md). The full core-body and isolated-model suites now pass in both Chromium and WebKit, including unloaded discovery, related navigation, retry and text-only fallback. Firefox remains unverified because its process cannot open the test profile. Physical-device and qualified anatomical acceptance remain open. The milestone details below retain their original scope.

## Passing local checks

| Check | Result |
| --- | --- |
| `npm run typecheck` | Strict TypeScript passed. |
| `npm run build` | Final production build passed, including the anatomy-data and system prebuild gates. |
| `npm run verify:anatomy-data` | Fourteen reproducible manifests, 738 source records, 1,018 raw bindings, 1,016 selectable canonical components, two aliases and eight unresolved identities; actual GLTFLoader mappings and invalid-data rejection passed. |
| `npm run verify:systems` | Eleven source-backed partial previews, existing assets, coverage index, OR visibility, aliases, original thirteen asset fingerprints and supplementary prostate identity/registration passed. |
| `npm run verify:compressed-assets` | All fourteen browser GLBs preserve prepared source node identities, attributes, indices, transforms and material colors through Meshopt decoding and Three.js loading. |
| `npm run verify:browser` | Every one of the eleven system previews was explored independently. Initial skin-only transfer, one fetch per asset per session, shared-system visibility/selection, per-mesh hiding/focus, show-all/reset, keyboard selection, partial kidney failure/scoped retry and tablet/mobile overflow checks passed. The existing combined-body regression also passed with fourteen registered subsets and 1,016 canonical selectable components. No unhandled page errors. |
| `npm run verify:asset-review` | Single-model selection/camera/visibility, source-name search, educational references, shared memberships, HTTP/GLB/manifest failure recovery and mobile layout passed after the session-loader refactor. |

The full browser suite exercises real source meshes and compares actual canvas screenshots for the legacy layer reveal operations. Existing combined-body and individual views were preserved. The final system/combined run includes the new prostate derivative. The isolated-model regression passed before this additive source was introduced; its established selection/recovery paths are unchanged.

## Supplementary asset evidence

- [Prostate preparation](evidence/prostate-preparation.json): retained source/header/archive identity, Blender 4.5.9 preparation, 223 vertices, 442 triangles, no measured boundary/non-manifold edges or zero-area faces. These topology measurements do not certify anatomy.
- [World-coordinate validation](evidence/prostate-coordinate-validation.json): all exported source points match registered source coordinates to within 2.9861e-8 m, below the 1e-6 m tolerance; source/archive fingerprints and triangle count match.
- [Compression records](evidence/compression.json) and [loader comparisons](evidence/compressed-validation.json): fourteen compressed derivatives. The prostate derivative is 8,652 bytes; the prior thirteen compressed outputs retain their earlier fingerprints.
- Editable preparation inputs and report remain under `third-party/bodyparts3d/prepared/systems-v4/`; original OBJ/archive bytes are preserved. No external anatomical asset was downloaded for this module.

The local Blender disk image was mounted read-only for preparation and unmounted afterwards. Blender initially crashed inside the sandbox; the approved local run completed successfully. No specialist review was simulated or recorded as approved.

## Layout and rendering observations

Desktop skeletal and 390px mobile screenshots were visually inspected. Main browser checks also use an 820px tablet viewport. Desktop navigation/information scroll independently, retaining the central viewer and camera toolbar. Screenshot artifacts are in `output/playwright/module-04-skeletal.png`, `module-04-mobile.png` and the existing `combined-*.png` series.

A manual draw-call probe on the idle skin preview observed **0 WebGL draw calls in 500 ms**, followed by **1 draw call after Rotate left**. The original WebGL methods were restored immediately after measurement. This supports on-demand rendering for that local view; it does not establish frame rate or memory budgets for complex muscle/combined scenes. The initial-model request assertion confirms one skin GLB rather than the full fourteen-model library. Hidden assets are retained for the systems session and disposed when that scene session exits; GPU memory/lifecycle instrumentation on actual devices is still needed.

The development-browser session retains the existing favicon 404 and Three.js Clock deprecation warning. Injected HTTP failures are expected recovery cases. No new unhandled page errors were observed in the passing suites.

## Remaining acceptance

Qualified scientific/content/rights review, full anatomical coverage and variation, unresolved muscle identities/lung surfaces, expert combined-placement/intersection review, actual screen readers, physical touch gestures/devices, cross-browser qualification, sustained load/frame-time/GPU-memory budgets and production deployment remain open. The system UI and provenance identify the previews as partial and unreviewed. No dissection planes, organ interiors, microscopic assets or clinical guidance were added.

## Colouration and lighting verification — 2026-12-20

The updated production build was served separately at `http://127.0.0.1:3211` for these checks. The appearance continuation passed:

- `npm run typecheck` and `npm run build`, including anatomy-data, systems and the new `verify:appearance` prebuild gates.
- Reproducible generation of 94 arterial/venous concept overrides from retained ISA groups. A separate actual-manifest resolution probe covered all 1,018 raw bindings, including 162 arterial and 109 venous bindings, eight unresolved components retaining neutral grey, a nonvascular liver retaining its organ colour, and a selection colour distinct from every base swatch. Counts include suppressed aliases; no new anatomical membership was introduced.
- `EXPLORER_URL=http://127.0.0.1:3211/ npm run verify:browser`: eleven system previews, source-backed shared visibility, one fetch per asset/session, partial recovery, keyboard/tablet/mobile layout, combined layer canvas changes, selection/focus/hide/restore, discovery, and subset switching passed with no unhandled page errors.
- `EXPLORER_URL=http://127.0.0.1:3211/asset-review npm run verify:asset-review`: individual model selection/camera/visibility, shared membership, referenced information, search, mobile overflow, and HTTP/corrupt-GLB/malformed-manifest recovery passed.
- Visually inspected `output/playwright/colour-muscles-front.png`, `colour-internals-front.png` and `colour-internals-back.png`. Bones, muscles and available organs are differentiated; the rear view remains illuminated. The source geometry's existing coverage/intersection limitations remain visible and unchanged. Opened the colour key and confirmed explanatory text and labelled swatches. Production browser console reported zero errors and the existing Three.js Clock deprecation warning.

These local Chromium checks do not establish anatomical acceptance, colour-vision accessibility, physical-device performance or production deployment. No third-party reference-repository code, model, texture or illustration was imported.

An idle combined-internals rear-view WebGL probe observed **0 draw calls over 500 ms** after the appearance change. The original `drawElements`/`drawArrays` methods were restored in `finally`. This supports retained demand rendering in that local view; it is not a frame-rate, memory or physical-device benchmark.

## Progressive batching verification — 2026-12-20

**This section supersedes earlier browser results for the new batching renderer.** Earlier production-browser passes above apply to the previous per-mesh renderer.

`npm run verify:batching` passes against all fourteen actual compressed GLBs. Evidence is emitted to `output/playwright/batching-geometry.json`. It verifies 1,016 canonical selectable components after alias suppression; all 3,551,602 canonical triangles/indices; world-space positions (maximum error 0 m); transformed normals (maximum error about 2.98e-8); actual-source nearest ray-hit identity from three directions per asset; synthetic transformed bounds; visible component selection slots; hidden-component rejection; no geometry/index rebuilding on visibility changes; shared picker buffers; unsupported material rejection; and exactly-once geometry/material/texture/picker disposal.

The geometry report records 81,023,052 bytes of input geometry attributes/indices and 100,113,048 bytes of merged geometry/state arrays, about 19.1 MB / 23.6% more. It excludes JS wrappers, GLTF parse intermediates, process memory and GPU allocations. Individual batch preparation timings in the report are Node measurements from one run, not browser frame/preparation budgets. The count of 14 render batches versus 1,016 canonical source components is structural evidence, not a measured GPU benchmark. Hidden components in a partly visible batch still consume vertex work; only fully hidden batches skip the draw.

`npm run typecheck` and the production build with existing anatomy/system/appearance prebuild gates passed during implementation. Final-source results are recorded below when completed.

**Historical browser blocker (resolved by the acceptance continuation below):** an elevated baseline browser command was not executed because automatic approval review failed with: “Your workspace is out of credits. Ask your workspace owner to refill in order to continue.” This was a review failure, not a determination that the command was unsafe. A subsequent ordinary sandboxed `npm run verify:browser` could not launch Chromium: macOS MachPortRendezvousServer bootstrap permission denied. It exited before navigating. No browser pass, WebGL shader compilation result, measured submission reduction, idle draw count or FPS improvement is claimed for the batched renderer.

Prepared follow-up: serve a fresh production build, then run `verify:browser`, `verify:asset-review` and `verify:batching-browser` with `EXPLORER_URL` pointing to that server (append `/asset-review` for the isolated suite). The targeted batching script checks initial skin-only loading, all 14 transfers, expected per-frame draw submissions (1/14/13/12 for skin/all/no-skin/bones+organs), actual canvas selection of a femur within the skeletal batch, hide/show, no selection refetches, idle rendering and GPU shader console errors. This script is prepared but unexecuted; its expected values are assertions, not reported observations.

Final-source completion: `npm run build` passed after the compact attribute/index allocation and material guards were finalized, including strict TypeScript and anatomy/system/appearance gates. The final `npm run verify:batching` rerun passed with the byte counts above, reflected-transform winding, hidden/deselected base-colour state, source-ray comparisons and disposal assertions. `node --check scripts/verify-batching-browser.cjs` passed syntax validation. Browser launch and performance acceptance remain blocked as described; a fresh server restart and browser rerun are required before preview or release acceptance.

## Browser and GPU acceptance continuation — 2026-12-20

**The earlier approval-credit/sandbox blocker is resolved. The batched renderer now passes local browser and GPU checks.** Tests used an isolated, fresh production build at `http://127.0.0.1:3213`, build ID `n8Ecwu566z5_k694tr16H`. This avoided concurrent workspace builds replacing `.next` assets during a browser run. The final source tree matched this tested snapshot at completion. [Build identity, source/test hashes and suite summary](evidence/batching-build.json) are retained.

### Passing checks

| Check | Result |
| --- | --- |
| Production build | Passed compilation, strict TypeScript, anatomy-data/system/appearance prebuild gates and static generation. |
| Full body/system regression, Chromium 161 + SwiftShader | All eleven systems, initial skin-only transfer, one fetch per asset, cached visibility, shared memberships, partial failure/scoped retry, keyboard/tablet/mobile layout, combined layer canvas changes, selection/focus/hide/restore, discovery/relationships/pending navigation and referenced no-WebGL fallback passed. No unhandled page errors. |
| Full body/system regression, native Chrome 159 + Apple M1/Metal | The same full suite passed using `ANATOMY_GPU=hardware`. No unhandled page errors. |
| Isolated-model regression, Chromium + SwiftShader | Selection, camera, visibility, search, shared memberships, references, mobile layout and HTTP/corrupt-GLB/malformed-manifest recovery passed. |
| Targeted GPU/browser suite, native Chrome 159.0.8154.108 | Passed with `ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)`, WebGL 2 and max texture size 16,384. [Native GPU evidence](evidence/batching-hardware-browser.json). |
| Targeted GPU/browser suite, Chromium 161.0.8219.4 | Passed using Vulkan SwiftShader, WebGL 2 and max texture size 8,192. [Software WebGL evidence](evidence/batching-browser.json). |

Both targeted suites measured these actual WebGL submissions per rendered frame:

| Scene/state | Native Apple GPU | SwiftShader |
| --- | ---: | ---: |
| Initial skin only | 1 | 1 |
| Earlier batches while final asset request is held | 13 | 13 |
| All available systems | 14 | 14 |
| Without skin | 13 | 13 |
| Without skin and muscles | 12 | 12 |
| Idle over 500 ms | 0 | 0 |
| Active skin after forced context loss and retry | 1 | 1 |

### Selection, appearance, progressive loading and recovery

Actual canvas picking selected **Left femur** within the 202-component skeletal batch. The selected canvas visibly differed from its unselected state. Hiding the femur changed the canvas and prevented it from intercepting another click at the same location. Showing it and clearing selection restored the exact original canvas PNG, verifying palette restoration through real GPU state changes. Selection and visibility did not refetch assets.

The targeted loading test held back the **actual final system-driven asset request** (spleen), rather than assuming catalog order. While that request remained pending, 1,015 canonical components were available and the existing 13 batches rendered. Releasing it completed the 14-asset/1,016-component view. The full regression separately verified layer toggles made during loading, partial-source failure/scoped retry and cached toggles.

On both renderers, forced `WEBGL_lose_context` loss showed the graphics-loss message. **Retry viewer** rebuilt the active skin asset, its buffers and state texture, rendered one draw/frame, and reloaded only that active model. Every sampled stage returned `NO_ERROR` from WebGL; captured shader/browser console errors and unhandled page errors were empty.

Live WebGL buffer/texture handles were **4 / 6** with skin alone, **56 / 19** with all fourteen assets loaded, and **4 / 6** again after skin → heart → skin switches. Counts came from instrumented create/delete calls and support resource-handle cleanup. They do not measure driver-resident bytes, process RSS or prove leak-free indefinite use. The existing ~19.1 MB CPU geometry/state-array overhead remains unchanged.

### Validation fixes and visual evidence

The renderer required no code changes during this continuation. The verification harness was corrected to wait for completed animation frames instead of a fixed 300 ms sampling delay, wait for the committed structure list, and derive the delayed request from the real system loading queue. It now records actual renderer/version/limits, checks WebGL error state and GPU resource-handle cleanup, tests hidden picking and exact palette restoration, saves failure diagnostics, and exercises context loss/retry. The full and isolated browser scripts accept `ANATOMY_GPU=hardware` to use installed Chrome; Chromium/SwiftShader remains the default. This prevents treating software-emulator load as native-device performance evidence.

Native-GPU muscle, front-internal and rear-internal screenshots were visually inspected: `output/playwright/batching-native-muscles.png`, `batching-native-internals-front.png` and `batching-native-internals-back.png`. The visual-inspection browser reported zero console errors and the existing Three.js Clock deprecation warning. Source anatomy coverage and intersections remain unchanged.

### Reproduction and remaining limits

Build first and keep its output stable while the preview is running. Point `EXPLORER_URL` to that preview and run `verify:browser`, `verify:asset-review` (URL ending `/asset-review`) and `verify:batching-browser`. Set `ANATOMY_GPU=hardware` for installed Chrome/native GPU checks; omit it for Chromium/SwiftShader. `BATCHING_BROWSER_OUTPUT` can select a separate targeted result JSON for each renderer. Avoid simultaneous rebuilds of the served `.next` directory. No application dependency or anatomical asset changed in this validation continuation.

These are passing local desktop browser/GPU correctness, submission-count and resource-handle checks. There is no measured pre-batching browser baseline and no sustained FPS/latency claim. Preparation responsiveness, peak CPU/GPU/driver memory, long-duration repeated use, lower-powered tablets/phones, Firefox/Safari qualification for this batching continuation, accessibility perception, specialist anatomical/content/rights acceptance and production deployment remain open.

## Richer appearance validation — 2026-12-20

The final source passes `npm run typecheck`, `npm run build` (including anatomy-data, systems, vascular appearance, prepared-dissection and microscopic gates), `npm run verify:batching` and `git diff --check`. The batching verifier now covers the prepared derivative in its own session with the production identity resolver; source-ID-only matching previously collapsed its split window/remainder pieces. It verifies all 1,016 body components plus the separate 85-component derivative, unchanged registered positions/normals and triangles, distinct per-component roughness, preserved selection/surface state, ray identities and disposal. No source model or anatomical manifest was changed for appearance.

Final production preview: `http://localhost:3221`. The final production build passed `verify:batching-browser` on Chrome 159 / Apple M1 Metal and Chromium 161 / SwiftShader. Evidence: `output/playwright/appearance-hardware-browser.json` and `appearance-software-browser.json`. Both recorded 1 skin draw/frame, 13 while the final asset was held, 14 with all systems, 13 without skin and 12 without skin/muscles. Exact rendered palette restoration, canvas selection, hidden picking, initial skin-only loading, resource cleanup and graphics-loss retry passed. Idle draw calls were zero; captured page/console errors and WebGL errors were empty. Live buffer/texture handles returned from 57/20 with all models to the 5/7 skin baseline after mode switches on both renderers. The one-time environment is retained across asset switches; these counts do not establish peak-memory or sustained-performance budgets.

Heart and brain screenshots were inspected after correcting the scene environment intensity to 0.18, which prevents studio illumination from washing out the palette. Files: `output/playwright/richer-heart.png` and `richer-brain.png`. The visual browser reported zero errors and the existing Three.js Clock deprecation warning. Colours are illustrative, cavity meshes remain space overlays, and the current source geometry cannot reproduce the reference app’s textured organ detail. Existing specialist, accessibility-perception, wider-device and production acceptance limits remain open.

## Surface texture and shading validation

The final working source passes `npm run typecheck`, `npm run build` with all existing prebuild gates, `npm run verify:batching` and `git diff --check`. The material verification adds shared-volume texture ownership, idempotent release, independent per-component texture strength and untextured space overlays. It retains all 1,016 canonical body components and the separate 85-component dissection session with unchanged source positions/normals/indices, source ray identities and selection/surface state. The geometry/state-array count is 104,646,654 bytes across both verification sessions, excluding the shared 1,048,576-byte base volume and its GPU mipmaps; this is not a peak GPU or process-memory measurement.

Final production browser checks passed on Chrome 159 / Apple M1 Metal and Chromium 161 / SwiftShader: `output/playwright/textures-hardware-browser.json` and `textures-software-browser.json`. Both measured 14 draws/frame with all systems and zero idle draws, preserved exact colour restoration after deselection and hidden-part picking exclusion, retained progressive skin-first loading, and recovered after graphics loss. Shader/page/console errors and sampled WebGL errors were empty. GPU resource handles returned from 70 buffers/21 textures with all models to the 5/8 skin baseline after model switches; the surface volume adds one shared GPU texture rather than one per model. This is local correctness/resource-handle evidence, not sustained FPS or wider-device qualification.

The heart/brain surface treatment was reviewed visually in Chromium; the side-by-side brain capture is `output/playwright/textured-app-vs-atelier-brain.png`. Surface grain, roughness and normal variation are original illustrative material treatments, not recovered tissue textures. Curvature shading follows existing geometry; no finer folds or vessels were generated. Atelier retains a finer source model and texture detail. Existing anatomical, accessibility-perception, long-duration performance and production acceptance limits remain open.
