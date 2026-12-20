# Module 01 — anatomical reviewer checklist

Status: pending. No specialist sign-off is recorded. Review the source-defined subsets and preparation history in SUBSET-ASSEMBLY.md, then the engineering preview at `/asset-review`. Do not infer approval from successful rendering.

Record reviewer name/qualification, date, exact artifact fingerprint, scope, pass/fail, observations and required changes for each item. Source snapshots remain unchanged; any correction must be a separate versioned record with evidence.

- [ ] Verify bilateral bone coverage, nomenclature, proportions, alignment and exclusions from the bone-organ category.
- [ ] Review muscle attachment geometry and regional coverage; identify the eight anonymous components using original source IDs and the candidate group evidence in `evidence/completion-v3/muscle-identity-audit.json`.
- [ ] Resolve each muscle’s individual name, laterality and anatomical ID; membership in a broader muscle group alone is insufficient.
- [ ] Verify complete major-organ surface and internal coverage, especially the absent/unverified lung envelopes.
- [ ] Review the two exact duplicate-alias pairs. Source IDs and geometries are retained; duplicate aliases are not drawn in the engineering preview.
- [ ] Examine full-subset crossings, boundaries, seams, normals, thin structures and cavities. Record which intersections are intentional versus defects. Earlier sample-only intersection checks do not cover the whole set.
- [ ] Define which prepared layers may be revealed in a meaningful sequence. Record cutaway/interior surfaces that are still required. Current visibility controls are not a dissection certification.
- [ ] Review any supplementary lung model independently for source/license, orientation, coordinate registration and anatomical compatibility before combining it with BodyParts3D.
- [ ] Review proposed lossy LOD changes against anatomical landmarks before any decimation/quantization. Current compression is lossless.
- [ ] Confirm learners can identify limitations and return to an intact view.

Sign-off record: **not provided**. Approval requires a completed evidence record for the intended teaching use; this checklist does not grant approval.
