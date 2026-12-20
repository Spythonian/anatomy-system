# Whole-body systems — delivery checklist

[Plan](PLAN.md) · [Readme](README.md) · [Module index](../README.md)

## Engineering delivered

- [x] Skeletal preview with publisher bone-organ memberships.
- [x] Muscular preview, preserving eight unresolved identities explicitly.
- [x] Nervous preview using the available brain subset.
- [x] Cardiovascular preview and shared vessel memberships.
- [x] Respiratory preview with unresolved surface coverage disclosed.
- [x] Digestive preview with source-supported membership.
- [x] Urinary preview with two available kidneys.
- [x] Reproductive preview with the retained prostate derivative and provenance.
- [x] Endocrine preview limited to the available pancreas organ mesh.
- [x] Lymphatic/immune preview limited to the spleen.
- [x] Integumentary preview limited to skin.
- [x] System selection/isolation, independent show/hide, search, framing, structure selection and reset.
- [x] Shared-system OR visibility, unique component rendering/listing and synchronized selection.
- [x] On-demand asset queue, cached toggles, partial failure recovery and scoped retry.
- [x] Coverage-driven unavailable-system handling without placeholder models.
- [x] Validate all meshes, memberships, references and source/provenance; preserve existing asset fingerprints.
- [x] Verify each available system independently, shared combinations, keyboard navigation and desktop/tablet/mobile layout in Chromium and WebKit.
- [x] Preserve combined-body and individual-review interactions and document limitations.

## Acceptance still open

- [ ] Qualified anatomical review for all eleven previews, source relationships, combined placement and intersections.
- [ ] Resolve the eight unidentified muscle components and lung surface coverage.
- [ ] Expand each partial preview to reviewed, appropriate system coverage, including missing reproductive anatomy and anatomical variation.
- [ ] Complete scientific/content/rights review for publication.
- [x] Measure local Chromium idle draws and three repeated skeleton/skin WebGL buffer-disposal cycles.
- [ ] Qualify physical desktop/tablet/mobile frame/peak-memory budgets, touch gestures and screen readers. Firefox startup remains blocked; actual Safari/device qualification is still required.
- [ ] Production acceptance and deployment.

A checked engineering preview is not an accepted complete anatomical system. See the coverage table in [README](README.md).

## Colouration and lighting continuation

- [x] Centralize the illustrative palette and retain neutral unresolved components.
- [x] Derive arterial/venous overrides using publisher ISA groups and stable concept identities; check reproducibility before builds.
- [x] Apply viewer-only matte materials and balanced front/fill/rear illumination; preserve source assets and demand rendering.
- [x] Add a labelled, collapsible colour key explaining the educational conventions.
- [ ] Qualified anatomical/appearance review of the palette and vascular mappings, accessibility perception and physical-device rendering qualification.
- [x] Production build/prebuild validation, both existing Chromium interaction suites, front/back colour inspection and a local idle draw-call probe passed; evidence recorded in VALIDATION.md.

## Progressive renderer batching

- [x] Add one merged render batch per arriving asset, GPU palette/visibility/selection state and compact per-vertex component IDs.
- [x] Retain canonical source records, suppress aliases, preserve registered geometry and use shared-buffer CPU picking with per-component bounds.
- [x] Keep the existing on-demand queue and retry/cache/abort behavior in the shared scene; dispose decoded originals and batch-owned resources.
- [x] Validate actual source geometry/ray identity, hidden picking, selection state and idempotent disposal across 14 assets / 1,016 canonical components.
- [x] Run the final-source browser suites and `verify:batching-browser`: actual canvas selection, highlight restoration, visibility, progressive transfers/retry, shader errors and measured WebGL draw counts.
- [ ] Measure real-device frame times, preparation responsiveness, peak CPU/GPU memory and repeated-session resource lifecycle before performance acceptance.

The prior sandbox/approval-credit blocker is resolved. Native Apple M1 GPU and SwiftShader draw counts, clean shader/WebGL diagnostics, actual canvas picking, palette restoration, partial loading and live resource-handle cleanup now pass. See the acceptance continuation in VALIDATION.md for exact coverage and remaining sustained/device limits.
- [x] Final-source production build (including strict TypeScript/data/system/appearance gates) and final `verify:batching` rerun passed. Sustained frame-time/peak-memory and wider device acceptance remain open above.
- [x] Native Apple M1/Metal and SwiftShader targeted suites passed, including `NO_ERROR`, exact palette restoration and forced context-loss/retry recovery.
- [x] Live WebGL buffer/texture handles returned from the full-body allocation to the initial skin baseline after mode switches; retain measured evidence with build identity.
- [x] Full body/system regression passed in both native Chrome and Chromium/SwiftShader; isolated-model Chromium regression passed against the same stable production build.
