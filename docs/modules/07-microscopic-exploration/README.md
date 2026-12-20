# Tissues, cells and organelles

Module 07 now provides the first referenced microscopic learning path in the existing exploration workspace:

**Heart → Cardiac muscle tissue → Cardiomyocyte → Mitochondrion / Nucleus / Sarcolemma**, with explicit relationships and navigation back through the heart to the body.

## Status and scope

Implemented as an **unreviewed schematic teaching preview**, not medically accepted microscopic anatomy. Enter through **Explore heart → Microscopic view**. The five records have stable identifiers, functions, references, scale context and per-view simplifications. The sarcolemma is classified as a cellular structure, not an organelle.

The same three-panel workspace and camera toolbar support rotation, zoom, pan, presets, 3D picking, optional labels, keyboard-accessible equivalent controls, related-structure navigation, back navigation and reset. Returning restores the originating heart camera and retains selection, hidden meshes, organ labels, filters and the body's existing checkpoint. Microscopic reset does not discard that checkpoint.

## Geometry, rights and scientific limits

The diagrams are original procedural geometry in `src/anatomy-engine/microscopic-scene.tsx`. No third-party microscopic geometry, images, textures or illustrations are incorporated. Primitive geometry is deliberately presented as schematic rather than as a replacement for a missing specimen asset. No model URLs or clinically validated geometry are claimed. The initial diagrams are small enough to generate on demand; adding GLB acquisition/compression infrastructure would not improve this teaching slice. Future realistic specimens still require provenance, licensing and specialist review.

Every view states **Not to scale**. Levels enlarge independently; there is no calibrated magnification, scale bar or quantitative morphometry. Tissue diagrams omit supporting tissue and detailed junctions; cell diagrams omit T tubules, sarcoplasmic reticulum and resolved sarcomeres; organelle symbols omit membrane ultrastructure. Colours, component counts, shape and placement are illustrative. The cell is a representative contractile cardiomyocyte, not every cardiac cell type. This is not dissection or clinical guidance.

References were checked on 2026-12-20. Text is separately authored and paraphrased; no source illustrations were adapted:

- [OpenStax Anatomy and Physiology 2e, 19.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity): myocardium, cardiomyocytes, striations, nuclei, mitochondria and sarcolemma.
- [OpenStax 3.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-2-the-cytoplasm-and-cellular-organelles): mitochondrial function and internal membrane folds.
- [OpenStax 3.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/3-3-the-nucleus-and-dna-replication): nucleus and nuclear envelope.

## Engineering and verification

- Data and relationships: `src/data/anatomy/microscopic.ts`.
- Isolated Zustand interaction state and heart camera checkpoint: `src/stores/microscopic.ts`.
- Lazy workspace: `src/features/microscopic-explorer/microscopic-explorer.tsx`.
- Shared viewer loading, graphics failure/retry and on-demand rendering; no new dependencies or backend.
- React Three Fiber disposes primitive geometries/materials; label textures are explicitly disposed. Labels stay within WebGL to avoid DOM-portal cleanup races during graphics loss. Sidebar controls provide their keyboard equivalents.
- `npm run verify:microscopic` validates record/reference targets, classification, guarded/repeated entry, traversal, reset, camera/state preservation and nested body return; it also runs before production builds.

See [validation](VALIDATION.md) for actual local evidence. Specialist review, learner/accessibility acceptance and sustained physical-device performance qualification remain open. Other tissue classes, additional human cell types and further components (including ribosomes, endoplasmic reticulum and Golgi apparatus) are future increments.

## Completion criteria

- Users navigate one complete referenced path from organ to cellular components and back.
- Scale, representative models and simplifications are clear.
- No unsupported structures or relationships are implied.
- Scientific acceptance requires qualified review of both geometry and explanations; passing engineering checks does not close that gate.

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)
