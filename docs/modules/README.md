# Development modules

These are work packages for **one Human Anatomy Explorer**, not separate applications, dashboards or backend services. Each folder contains a README (scope/status/acceptance), PLAN (implementation sequence) and TODO (trackable work).

Status reflects the current source-based explorer on 2026-12-20. Modules 01–04 have working engineering foundations; anatomical/content acceptance and some coverage/device gates remain open. See the [current delivery and evidence](../core-body/STATUS.md).

## Module index

| Module | Delivery | Current state |
| --- | --- | --- |
| [Anatomical assets](01-anatomical-assets/README.md) | Phase 1 onward | Fourteen source subsets integrated and technically audited; lung candidate acquired. Identity, coverage, anatomy and target-device gates remain open. |
| [Explorer foundation](02-explorer-foundation/README.md) | Phase 1 | Shared viewer, camera, selection, loading/recovery and discovery implemented; target-device/accessibility acceptance remains open. |
| [Anatomical data and references](03-anatomical-data/README.md) | Phase 1 onward | 738-concept registry/discovery, validation, sixteen mesh-backed drafts and five model overviews implemented; content expansion and specialist review remain open. |
| [Whole-body systems](04-body-systems/README.md) | Phase 2 | Eleven partial system previews and illustrative colouration; progressive batching implemented with source/CPU validation. Local native Apple M1/Metal and SwiftShader shader/browser/submission checks passed; sustained-performance and qualified anatomy/coverage/device review remain pending. |
| [Organ exploration](05-organ-exploration/README.md) | Phase 3 | Heart preview implemented using the existing source bundle: lazy inspection, four draft locators, referenced parts and body/camera return. Specialist and device acceptance pending. |
| [Virtual dissection](06-virtual-dissection/README.md) | Phase 3 | Prepared atrial-window derivative with independent components, internal locators, undo/reset and nested return implemented as an unreviewed engineering preview. Anatomical/device acceptance pending. |
| [Tissues, cells and organelles](07-microscopic-exploration/README.md) | Phase 4 | Referenced heart → cardiac tissue → cardiomyocyte → selected components preview implemented with original schematic diagrams, scale notices and heart/body return. Scientific and device acceptance pending. |
| [Learning resources and discovery](08-learning-resources/README.md) | Phase 5; accurate basic information accompanies earlier assets | Basic source discovery, references and draft explanations exist; quizzes and advanced learning resources remain unimplemented. |

## Five-phase delivery plan

1. **3D foundation:** modules 01–03. Deliver a verified complete body with rotation, zoom, camera controls and anatomical selection in the existing three-panel workspace. Start with asset suitability and licensing.
2. **Anatomical systems:** module 04, supported by 01–03. Deliver selectable systems with independent visibility; expand coverage progressively.
3. **Organ exploration and dissection:** modules 05–06. Deliver detailed organs, hotspots, labels and meaningful reveal operations using prepared assets.
4. **Tissues and cellular exploration:** module 07. Deliver connected, reviewed exploration across biological scales.
5. **Learning resources:** module 08. Expand discovery, explanations, clinical context, related structures and quizzes. Basic accurate explanations accompany earlier assets.

The latest requested five-phase sequence combines the original organ/dissection phases. It supersedes the six-phase numbering in the original project brief without expanding its scope.

## Shared engineering rules

- Keep Next.js, TypeScript, Three.js, React Three Fiber, Drei, Tailwind, reusable shadcn-style components and Zustand. Prepare GLB assets in Blender; use Draco/Meshopt when measurements justify them.
- Store anatomical information and explicit relationships in TypeScript/JSON with stable IDs. Do not add a backend until actual requirements demand it.
- Use the same left navigation, central 3D viewer, right information panel and contextual toolbar for all four exploration modes: whole body, organs, dissection and microscopic exploration.
- Treat asset rights, scientific references, accessibility, loading/error behavior, resource disposal and measured device performance as part of each relevant module, not additional product modules.
- Integrate only available, suitable assets. Mark simplifications and review status clearly. Never present the current fixture as validated anatomy or its hiding controls as dissection.
- No accounts, subscriptions, AI tutor, VR/AR, surgery simulation, patient scans, multiplayer, LMS, Redis, workers or microservices in this scope. Vercel is the intended hosting target; deployment is not performed by this documentation work.

## MVP release checklist

- [ ] Complete interactive anatomical body with reviewed major systems.
- [ ] Individual organ selection, detailed inspection, rotation, zoom and camera controls.
- [ ] Clear anatomical navigation, search, labels and accessible hotspots.
- [ ] Independent layer visibility and reversible basic dissection on prepared assets.
- [ ] Accurate, referenced organ information and related-structure navigation.
- [ ] Responsive desktop/tablet/mobile interaction with verified loading, recovery and performance.
- [ ] Learner walkthrough: open → select an organ → understand its anatomy → reveal supported layers without instructions.

Microscopic content and advanced learning resources extend the MVP after its core experience works. No module is complete merely because its UI exists.

## Source ownership

The current code remains in `src/app`, `src/features/body-explorer`, `src/anatomy-engine`, `src/stores`, `src/data` and `src/components/ui`. These documentation folders define delivery boundaries without prematurely moving code or creating empty implementation folders. Add feature folders only as working code requires them.
