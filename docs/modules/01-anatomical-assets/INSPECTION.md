# Initial technical inspection — BodyParts3D

Date: 2026-12-20. Candidate A01; evaluation only, not anatomical acceptance.

Historical sampling report retained. The later [assembly assessment](ASSESSMENT.md) supersedes unit/Blender/GLB uncertainties below and flags a semantic defect in publisher skeletal membership. Numeric coverage counts below remain inventory joins, not validated anatomical coverage.

## Acquisition

The full 142,717,267-byte OBJ ZIP was reachable but transferred slowly. The incomplete full transfer was stopped; individual entries were then acquired through HTTP byte ranges. Python’s ZIP reader checks each extracted entry’s CRC. The archive inventory records paths, uncompressed/compressed sizes and CRCs; extracted samples additionally have SHA-256 fingerprints.

The archive is publisher-labeled 4.0 with polygon reduction `99%`; this label is not a measured browser budget or proof that anatomy was preserved. Full download completion is not claimed.

## Publisher mapping and actual archive presence

Both IS-A and PART-OF tables were inspected. Concept IDs, representation IDs and element file IDs have different roles. The following counts are from joining the publisher’s assembly mappings against actual ZIP entries, deduplicating repeated concepts across the two tables. Counts show available components, not independently reviewed anatomical completeness.

| Publisher target | Concept ID | Mapped element IDs | Matching OBJ entries |
| --- | --- | --- | --- |
| stomach | FMA7148 | 1 | 1 |
| skin | FMA7163 | 1 | 1 |
| spleen | FMA7196 | 1 | 1 |
| pancreas | FMA7198 | 4 | 4 |
| right kidney | FMA7204 | 1 | 1 |
| left kidney | FMA7205 | 1 | 1 |
| right femur | FMA24474 | 1 | 1 |
| left femur | FMA24475 | 1 | 1 |
| short head of right biceps brachii | FMA37684 | 1 | 1 |
| heart | FMA7088 | 83 | 83 |
| liver | FMA7197 | 60 | 60 |
| right lung | FMA7309 | 156 | 156 |
| left lung | FMA7310 | 124 | 124 |
| skeletal system | FMA23881 | 138 | 138 |
| brain | FMA50801 | 59 | 59 |

The IS-A listing alone does not expose every whole-organ concept. The PART-OF assembly table supplies whole-organ groups such as heart and lungs. Avoid guessing group membership from filenames or using only the first element as a complete organ.

## Sample geometry checks

Completed inspection: **15 unique OBJ samples**, 119,437 vertices and 234,924 triangles in total. All sampled coordinates were finite and all sampled face indices were valid positive vertex references. These totals describe samples, not the full collection.


[mesh-inspection.json](evidence/mesh-inspection.json) records each downloaded sample’s source entry, byte size, fingerprint, vertex/face/triangle counts, bounds and finite-coordinate/index checks. For compound targets, one representative component is sampled; all mapped components have not been downloaded or assessed.

[three-loader-check.json](evidence/three-loader-check.json) records actual Three.js OBJLoader parsing and nonempty finite bounds. This checks format compatibility, not WebGL rendering or clinical suitability.

Reproduce from the project root:

```sh
python3 scripts/inspect-bodyparts3d.py
node scripts/verify-asset-samples.mjs
```

The Python inspection requires network access, uses the publisher’s mutable `LATEST` endpoint and can take several minutes. It downloads metadata and selected meshes only. Existing sample bytes must match the archive’s CRC before reuse. A future source revision can legitimately change counts and fingerprints; preserve acquisition-specific reports before rerunning.

## Unverified checks

- Blender is not installed at `/Applications/Blender.app`; no Blender import, visual inspection or GLB export was performed.
- Numeric bounds are in source coordinates. Units, anterior direction, up axis, physical scale and whole-collection alignment have not been independently verified.
- No texture quality, normals, manifold topology, self-intersections, watertightness or anatomical landmarks have been accepted.
- No complete assembled organ, full skeleton or major muscle-group collection has undergone visual/anatomical review.
- No prepared heart cutaway, tissue plane or dissection sequence has been verified.
- No browser asset integration, compression, transfer budget, decoded-memory measurement or device frame-time check was performed.

## Disposition

Proceed to Blender and qualified anatomical review using BodyParts3D as the first preparation candidate. Retain the current application fixture until reviewed subsets and a validated GLB manifest are available. Keep separate source mesh nodes so future selection and visibility can resolve to anatomical IDs.

## Subsequent continuation

The [subset assembly report](SUBSET-ASSEMBLY.md) supersedes the earlier sampling-only acquisition status. It preserves this report as history, documents the completed source-defined sets, clarifies the skeletal mismatch audit and records newly observed identity/organ-coverage gaps. Anatomical acceptance remains open.
