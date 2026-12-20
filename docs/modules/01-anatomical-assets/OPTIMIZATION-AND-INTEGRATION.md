# Module 01 — optimization and engineering integration

Date: 2026-12-20. Module remains incomplete. Original archives, mappings, source meshes and previous prepared assets are preserved.

## Lossless preparation

Prepared 13 Meshopt-compressed GLBs using the already available meshoptimizer library (now an explicit pinned dependency). No decimation, quantization, anatomical geometry alteration or material recoloring is performed. Each encoded bufferView is decoded and compared byte-for-byte with its source before output. A second Three.js GLTFLoader pass checks source nodes, names, user data, positions, normals, indices, transforms and material color against the original files.

| Asset | Original bytes | Compressed bytes | Reduction |
| --- | --- | --- | --- |
| skin | 4,902,776 | 2,733,904 | 44.2% |
| skeleton-bones | 10,086,420 | 7,458,020 | 26.1% |
| muscles | 52,021,528 | 35,967,864 | 30.9% |
| heart | 2,212,732 | 1,677,244 | 24.2% |
| liver | 3,894,684 | 2,773,188 | 28.8% |
| brain | 6,333,440 | 4,620,932 | 27.0% |
| right-lung | 1,789,212 | 1,429,176 | 20.1% |
| left-lung | 1,079,636 | 900,200 | 16.6% |
| stomach | 36,992 | 29,104 | 21.3% |
| right-kidney | 45,992 | 34,904 | 24.1% |
| left-kidney | 58,036 | 43,660 | 24.8% |
| spleen | 28,684 | 22,604 | 21.2% |
| pancreas | 420,932 | 306,424 | 27.2% |

The muscle bundle remains large. Lossless compression reduces transfer size without reducing decoded geometry or draw calls; no improved rendering FPS or decoded memory claim is made. Physical-device budgets and reviewed LODs remain open.

Outputs are in `public/models/bodyparts3d`, with embedded attribution and accompanying PROVENANCE, SOURCE-PROVENANCE, SKIN-SOURCE-PROVENANCE and ATTRIBUTION files. Source histories remain separate by archive/version. These are pre-release engineering assets, not medically accepted educational content. No deployment was performed.

## Shared viewer integration

Added `/asset-review` within the existing Next.js application, using the same R3F/Three/Drei viewer and CSS layout. The default `/` fixture experience remains available. The review route explicitly identifies unreviewed anatomy.

Implementation loads one requested compressed subset at a time, supports canvas and keyboard/list selection, source-name filtering, selected-mesh highlight, focus, camera presets, hide/restore and fetch retry. No organ information or anatomical relationships were invented. Asset switching aborts pending fetches, drops stale parse results and explicitly disposes owned geometry/materials. Rendering remains on demand with capped device pixel ratio. These are implementation properties; actual browser/device behavior and resource lifecycle measurements remain unverified for this new route.

A browser regression script was prepared at `scripts/verify-asset-review.cjs`, covering progressive requests, selection, focus, visibility/restore, keyboard selection, search, mobile overflow and failed-fetch recovery. It has not been executed in this continuation; do not mark it passing. An attempt to access the existing preview through the computer-use connector returned “Local browser access is unavailable for this chat.” Earlier sample benchmark results do not validate the new route.

## Identity and duplication audit

The eight anonymous source components cannot be assigned unique leaf identities from retained metadata. The smallest supported publisher group memberships narrow review as follows:

- `FJ1450`: perineal muscle (FMA9623, 4 components); superficial perineal muscle (FMA19728, 4 components); external anal sphincter (FMA21930, 4 components).
- `FJ1451`: external intercostal muscle (FMA9756, 2 components).
- `FJ1454`: innermost intercostal muscle (FMA9758, 2 components).
- `FJ1455`: internal intercostal muscle (FMA9757, 2 components).
- `FJ1525`: thoracic rotator (FMA23083, 2 components).
- `FJ1543`: spinalis (FMA77179, 4 components).
- `FJ1547`: lateral lumbar intertransversarius (FMA22850, 2 components).
- `FJ1548`: medial lumbar intertransversarius (FMA22851, 2 components).

These are source-supported group memberships, not resolved individual anatomical names or laterality. Raw headers and IDs remain untouched. Reviewer evidence is required to resolve each component.

An exact geometry-text comparison across all 1,016 selected identities found two duplicate pairs: `isa:FJ2772` / `isa:FJ3201` (same hyoid concept), and `partof:FJ1916` / `partof:FJ2386` (same hepatic arterial-branch concept). Source headers, positions, normals, indices and material slots match for each pair. The preview retains the nodes/provenance but suppresses the second alias from rendering and the selection list, avoiding coincident surfaces without deleting sources. This is exact-duplicate handling, not a general spatial-overlap repair. No tolerance-based equivalence or complete intersection scan is claimed.

## Lung candidate and approval blocker

Identified the official Human Reference Atlas male lung v1.4 at:

- [Official model repository entry](https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/VH_Male/v1.4/3d-vh-m-lung.glb)
- [Official repository license](https://github.com/hubmapconsortium/ccf-3d-reference-object-library/blob/main/LICENSE) — CC BY 4.0.

The retained official repository-tree snapshot identifies an approximately 10.9 MB file. Asset bytes, creator-specific credit, embedded metadata and spatial registration have not been inspected. It is a candidate only and is not integrated or given BodyParts3D’s license/attribution.

Automatic approval review rejected the attempted external acquisition because workspace credits were exhausted. The action was not executed; this was a review failure, not an unsafe-action judgment. No alternate download path was used to bypass that rejection. Restore workspace credits before retrying this approval-dependent acquisition. Do not claim lung coverage has been resolved.

## Acceptance and next steps

1. Execute the prepared review-route browser suite, verify failed/canceled/stale loads and repeated-switch disposal, and measure physical devices and mobile/tablet interaction.
2. Acquire the supplementary lung candidate after the approval blocker is resolved; retain its own license and credits, inspect actual files, and validate registration before any combined-body use.
3. Complete [qualified anatomical review](REVIEW-CHECKLIST.md), including the anonymous muscles, full-subset intersections, coverage and meaningful dissection layers.
4. Prepare validated organ interiors/cutaways. Current hide/show is only visibility testing.
5. Apply any additional lossy optimization only after anatomical landmark review, then rerun technical and specialist validation.

Module 01 cannot be declared complete from compression or a compiling engineering preview alone.

## Final local validation

The final production build (Next.js Webpack, including `/` and `/asset-review`) and strict TypeScript checks passed. The 13 compressed models passed byte-exact buffer and Three.js loader comparisons. Browser UI, physical-device performance and disposal measurements for the new route remain unverified. Local browser access through the computer-use connector was unavailable. The local server port was already occupied, so no new server instance was started or existing process terminated.
