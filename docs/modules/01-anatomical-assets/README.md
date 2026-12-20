# Module 01 — Anatomical assets

**Current status, 2026-12-20:** source preparation, lossless compression and shared-explorer integration implemented for 14 BodyParts3D subsets. Anatomical, complete-coverage and target-device acceptance remain open.

The main explorer now displays actual source models, not the procedural fixture. The same renderer supports combined body, eleven partial system previews and individual subsets. The original source coordinates, IDs and provenance are retained. Two exact duplicate aliases are suppressed without removing their source records. These technical properties do not certify anatomy.

Delivered: skin, bone-organ and muscle-organ subsets; heart, liver, brain, bilateral lung components, stomach, bilateral kidneys, spleen, pancreas and prostate. BodyParts3D attribution and source/derivative provenance accompany the assets. All 14 compressed GLBs pass decoded-buffer, transform, source-identity and material-color comparisons.

A complete technical audit covers 58,005,876 compressed bytes, 81,011,496 decoded geometry-buffer bytes and 3,553,160 triangles. These sums include retained aliases and exclude textures, renderer/driver allocations and transient decoder memory. Five exactly zero-area faces remain recorded for specialist disposition rather than silently repaired.

The supplementary official HRA lung candidate, license and README are now acquired and fingerprinted. Its 58 meshes and 224,765 triangles were inspected with Three.js. It remains outside public assets because registration to the different BodyParts3D subject and creator-specific attribution are unaccepted.

Remaining: eight unidentified muscle leaves, lung outer-surface completeness, full-subset anatomy/topology/intersection review, supplementary-source registration, target-device budgets and publication acceptance. Prepared organ interiors and dissection planes are not supplied by ordinary visibility controls.

Use the [core delivery record](../../core-body/STATUS.md), [review handoff](../../core-body/REVIEW-HANDOFF.md), [technical audit](../../core-body/evidence/asset-audit.json) and [TODO](TODO.md) as current status. Earlier assessment, subset-assembly and optimization reports preserve milestone-scoped history; their references to an unexecuted browser suite or default fixture are superseded by the current delivery record.

[Asset register](ASSET-REGISTER.md) · [Subset assembly](SUBSET-ASSEMBLY.md) · [Reviewer checklist](REVIEW-CHECKLIST.md) · [Module index](../README.md)
