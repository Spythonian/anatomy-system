# Whole-body systems — plan

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Implementation sequence

1. Start with the available reviewed skeleton, major muscles and internal organs.
2. Build system navigation from the shared records.
3. Connect system and structure visibility to prepared meshes; keep selection state coherent when hiding structures.
4. Expand to all eleven systems as suitable assets and reviewed content become available.
5. Verify each system independently and in useful combinations.

## Verification

- Users can independently show, hide and select available systems and structures.
- Unavailable systems are clearly distinguished from available content.
- Selection, visibility and information remain synchronized.

Record the changed assets/content, checks performed, results and unresolved limitations in this module’s README when work is delivered. Mark todos complete only with supporting implementation or review evidence.

## Delivered engineering continuation — 2026-12-20

The implementation sequence is delivered for eleven partial source previews. Exact publisher memberships and explicit reference-backed supplementary organ associations feed the shared renderer. On-demand loading, cached visibility, shared components, isolated exploration and partial retry are implemented. The retained prostate component extends reproductive preview availability without acquiring unrelated assets. See README/TODO/VALIDATION for evidence and the separate anatomical/publication/device gates; no specialist approval is inferred.

## Whole-body colouration and lighting continuation — 2026-12-20

Module 04 owns the viewer's illustrative anatomy palette and colour key, supported by Module 01 asset provenance and Module 02 rendering. Keep appearance separate from scientific memberships and source GLB materials. Use model-group colours with source-backed arterial/venous concept overrides, preserve neutral unresolved components, and keep selection distinct. Tune matte materials and balanced front/fill/back lighting without new texture downloads, shadow passes or dependencies. Validate reproducible mappings, existing interaction journeys, visible layer combinations, selection restoration, mobile layout and idle rendering before recording delivery.

## Progressive renderer batching — 2026-12-20

Replace one render object/material per anatomical component with one merged batch per arriving asset. Keep the existing sequential on-demand queue and stable canonical identities. Bake registered transforms into the merged positions/normals, exclude aliases before allocation, and place component palette/visibility/selection state in a small GPU texture. CPU pickers share merged buffers with restricted triangle ranges; camera bounds remain per component. Dispose decoded originals after conversion and all batch-owned resources on session exit.

Verify source-position/index/normal equivalence, canonical membership, visibility/selection state, actual ray hits, hidden-component exclusion and idempotent disposal locally. Production/browser acceptance additionally requires progressive-transfer and retry regressions, actual canvas picking, shader diagnostics, per-frame WebGL submission counts, selection restoration and idle rendering. Treat fewer scene objects as an implementation property until actual browser performance is measured. Record memory and preparation costs alongside the draw-call objective.

## Browser/GPU validation delivered — 2026-12-20

Local acceptance now includes the full Chromium/SwiftShader and native Chrome/Apple M1 body/system regressions, isolated-model Chromium regression and targeted checks on both GPU backends. Actual canvas picking, exact palette restoration, hidden-part exclusion, partial-body rendering during a held final request, clean shader/WebGL diagnostics, measured draw submissions, idle rendering, live buffer/texture handle cleanup and forced context loss/retry passed. Frame synchronization, real loading-queue expectations and isolated build output corrected validation failures; no renderer code change was necessary. Retained JSON/build identity and remaining sustained/device/anatomy gates are in VALIDATION.md.
