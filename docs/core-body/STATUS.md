# Modules 01–04 — Core body delivery

Updated 2026-12-20. Work is local; no production deployment or specialist approval is claimed.

## Outcome

The source-based core explorer works across combined body, eleven partial systems and individual subsets. This continuation adds full-library discovery, related/system navigation, expanded referenced information, text fallback while graphics/assets are unavailable, reproducible asset auditing, a supplementary lung assessment and measured resource-lifecycle evidence. Concurrent illustrative colour/lighting work was preserved; its appearance-mapping gate passes.

**Modules 01–04 are not fully accepted.** Eight ambiguous muscle identities, incomplete system/lung coverage, anatomical alignment/intersection review, educational publication review and physical-device/assistive-technology acceptance remain unresolved. Engineering controls cannot supply those approvals or missing anatomy.

## Delivered in this continuation

| Module | Implemented / verified scope | Remaining acceptance and content |
| --- | --- | --- |
| 01 — Assets | Audit all 14 registered compressed GLBs: source fingerprints, finite attributes, index ranges, transforms, bounds, triangles and exact zero-area findings. Retain and inspect official HRA lung candidate with its license, source revision and fingerprints. | Eight muscle leaf identities; lung completeness; supplementary-source creator credit/registration; full topology/anatomy/intersections; physical-device budgets; publication acceptance. |
| 02 — Foundation | Search/reveal/focus unloaded structures; preserve loaded body context; retain pending selection through retry; keep selected focus during progressive loading; provide referenced/source text while graphics are unavailable. Measure idle draws and disposal. | Screen-reader, physical touch/learner walkthroughs; supported-device load/frame/peak-memory qualification; Firefox currently blocked before page launch. |
| 03 — Data | Generate/check a 738-concept discovery index from actual canonical bindings. Add five mesh-backed educational drafts to the original three, and five separate bundle-level organ overviews. Navigate referenced parents, related structures and memberships. | Remaining educational atlas, scientific/rights review, ambiguous identities and reviewed memberships. |
| 04 — Systems | Preserve all eleven partial previews, OR membership visibility, independent hiding, scoped retry, initial skin-only loading and combined views. Exercise discovery and navigation between structures/systems in the same workspace. | Expand partial coverage and anatomical variation; expert membership, placement and teaching acceptance. |

No generic geometry, inferred muscle names or fabricated review approvals were added. Organ bundle overviews do not replace the identities of contained vessels, ducts or regions. Prepared dissection planes/cutaways and microscopic features remain outside this work.

## Library and measurements

- 14 GLB subsets; 738 unique source concepts; 1,018 raw bindings; two aliases retained/suppressed; 1,016 canonical selectable components.
- All eleven systems have a partial preview. Some contain only a single component; availability does not establish complete system anatomy.
- Total compressed transfer: **58,005,876 bytes**. Decoded geometry-buffer storage: **81,011,496 bytes**. Source triangle total including aliases: **3,553,160**.
- Five exactly zero-area faces: `isa:FJ3199` (2) and `partof:FJ2820` (3). No source geometry was silently repaired. Numeric audit does not classify near-degeneracy, manifoldness or anatomical intersections.
- Initial system view requests only the 2,733,904-byte skin GLB. Remaining assets load on demand; cached system toggles do not refetch.
- Final local Apple M1 / Chromium 159 probe: skin ready in 1,080 ms in that run; **zero draws over 500 ms idle**. Three skeleton-to-skin replacements each return from **606 active WebGL buffers to 3**, deleting the replaced buffers. The report records interaction samples and environment. Browser scheduling/automation duration is not GPU frame time; buffer counts are not total GPU memory.
- HRA lung candidate: **58 meshes / 224,765 triangles**, retained outside `public/`. Different subject/frame and unreviewed registration prevent integration as a BodyParts3D lung surface.

## Checks

| Check | Result |
| --- | --- |
| `npm run build` | Passed final production build, TypeScript and anatomy-data/system/appearance prebuild gates. |
| `npm run typecheck` | Passed. |
| `npm run verify:anatomy-data` | Passed all 14 GLTFLoader mappings, content/reference/relationship checks, 738 discovery targets, five separate model overviews and malformed-data cases. |
| `npm run verify:systems` | Passed eleven partial previews, source-backed coverage, shared visibility, aliases, unchanged original fingerprints and prostate registration. |
| `npm run verify:compressed-assets` | Passed all 14 lossless decoded-buffer/ID/transform/material comparisons. |
| `npm run verify:camera` | Passed scales/aspect ratios, framing, presets, zoom, rotation and pole safety. |
| `npm run verify:appearance` | Passed 94 source-backed artery/vein concept overrides; concurrent appearance work preserved. |
| `npm run audit:assets` | Passed all current fingerprints/numeric/index/transform checks; recorded five degenerate faces for review. |
| `node scripts/inspect-lung-candidate.mjs` | Candidate loaded; identity, metadata, bounds and geometry counts retained. No integration/registration approval. |
| Chromium core-body suite | All eleven previews, shared visibility, caching, scoped partial retry, layers/canvas changes, selection/focus/restore, unloaded discovery, relationship navigation, retry and model-overview checks passed. The final no-WebGL text-fallback extension also passed. |
| Chromium isolated-model suite | Passed progressive loading, selection/camera/hide/restore, search, references and HTTP/GLB/manifest recovery. |
| WebKit isolated-model suite | Passed the same isolated-model suite on final source. |
| WebKit core-body suite | Passed all eleven previews, combined layers/canvas changes, shared membership, cached visibility, partial retry, discovery/relationship navigation, pending-selection retry, text fallback and desktop/tablet/mobile layout, with no unhandled page errors. |
| Firefox | Unverified: browser exits before page launch with `Could not find profile folder`; reproduced with both default and explicit `/private/tmp` profiles. This is not a passing application check. |
| GPU-backed Chromium lifecycle probe | Passed idle draw and three repeated buffer-disposal cycles, with no unhandled page errors. |

Both main browser suites include desktop/tablet/mobile layout checks. Chromium automation uses software WebGL; the separate lifecycle probe identified the Apple M1 Metal renderer. Headless WebKit is not certification of a shipped Safari/device combination. Actual screen readers, physical gestures/devices and learner walkthroughs remain open. A Three.js Clock deprecation warning originates in the current rendering stack; no API migration is attempted here. The new application icon removes the earlier missing-icon route in the final build.

## Evidence and review

- [Asset audit](evidence/asset-audit.json): exact current fingerprints and per-mesh geometry findings.
- [Measured browser lifecycle](evidence/browser-lifecycle.json): renderer, timings, draw and buffer counts.
- [Lung candidate inspection](evidence/lung-candidate-inspection.json) and [source assessment](../../third-party/hra/lung-candidate/ASSESSMENT.md).
- [Exact specialist/device handoff](REVIEW-HANDOFF.md): review scope and required decisions.
- Screenshots under `output/playwright/`, including `core-body-heart-overview.png` and `combined-*.png`. The heart information panel and combined views were visually inspected.

The workspace has no Git repository, so no commit or push was created. Local review preview: `http://127.0.0.1:3220/` while its server is running. Normal `npm run dev` still uses port 3210.
