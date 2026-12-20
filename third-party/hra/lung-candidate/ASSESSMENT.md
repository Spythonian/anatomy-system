# HRA lung candidate — not integrated

The official repository's recorded tree revision was used to acquire the lung GLB, repository LICENSE and README. Acquisition verifies both recorded Git blob identity and a retained SHA-256 fingerprint. See `ACQUISITION.json`. The repository license is CC BY 4.0; creator-specific credit still needs confirmation before publication.

The source GLB loads with Three.js and contains 58 meshes / 224,765 triangles, with publisher labels and ontology annotations. Metadata identifies a Visible Human Male source entity. Bounds in source world coordinates are retained in `../../../docs/core-body/evidence/lung-candidate-inspection.json`. These differ from the BodyParts3D frame; a shared metric scale does not establish registration or subject compatibility.

No recentering, rescaling, anatomical repair, decimation or registration was performed. The candidate remains outside `public/` and is not selectable in the application. Lung completeness and medical suitability remain unaccepted. Use qualified landmarks and anatomy review before any combined-body derivative is prepared.

Reproduce the inspection with `node scripts/inspect-lung-candidate.mjs` from the project root.
