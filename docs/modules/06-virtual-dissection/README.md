# Virtual dissection

Module 06 provides a prepared **atrial-window engineering preview** in the shared explorer. Open **Dissection preview** from body exploration or the heart view. It uses dedicated source-derived geometry rather than treating whole-object hiding as a cutaway.

## Delivered

- Separate, lazily loaded `heart-dissection.glb`: **1,700,812 bytes**, 85 individually identifiable pieces, 40 source anatomical concepts. The fourteen original body bundles remain unchanged and system/combined views do not load this derivative.
- Two source atrial-wall surfaces partitioned into complementary window and remaining-wall meshes. Open both windows together, or independently show/restore left/right windows. The retained wall portions remain visible.
- Six prepared component groups: left window, right window, remaining atrial walls, valve/papillary components, coronary vessels and chamber-space overlays. Mixed groups have an indeterminate checkbox. Source-piece selection/hiding remains available.
- Undo, reset and coherent selection when a part is removed. Reset returns the prepared visibility to its starting state and preserves the camera/session. Every removed piece can be restored; reset leaves chamber-space overlays hidden initially.
- Four optional internal locators and named keyboard controls resolve existing source IDs to the shared information panel. Four new referenced leaflet explanations accompany the geometry. Deferred selection can show text through loading/failure and resolves on retry.
- Exit restores the prior model, layers, systems, hidden meshes, selection and camera. Entering from the organ view also retains its original body checkpoint, supporting body → heart → dissection → heart → body.
- Existing streaming progress, abort, retry, demand rendering and batch disposal are reused. Layer, undo/reset and label actions do not refetch the GLB.

## What the prepared asset means

This is **not a medically accepted dissection module**. Both windows are geometric partitions at the midpoint of each source wall's registered Z bounds. Their anatomical anterior/posterior orientation and teaching suitability are unaccepted; the interface does not describe these as surgical planes. Cut boundaries remain open. No cut-face caps, tissue thickness, missing ventricular wall or new anatomy were fabricated. The derivative retains the source bundle's incomplete coverage. Chamber cavity meshes represent spaces, not tissue, and are optional overlays.

The original heart/source assemblies were prepared in Blender. This continuation uses an offline Three.js triangle-partition pass so the exact derivative, mappings, fingerprints and lossless compression can be reproduced and checked automatically; no additional runtime dependency was introduced. An editable Blender review/preparation pass for anatomical publication remains open.

Publisher identity and licensing do not substitute for specialist inspection. A qualified anatomist must review the source surfaces, window locations, labels, relationships and explanations before this can be presented as validated anatomy. Physical-device, assistive-technology and learner acceptance also remain open. Whole-body tissue-plane dissection and broader organ cutaways are not delivered here.

## Provenance and references

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. The publisher's [license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) allows derivatives with attribution; checked 2026-12-20. Adaptation details, source/output SHA-256 values, exact planes, component groups and pending review status are retained in [prepared provenance](../../../public/models/bodyparts3d/HEART-DISSECTION-PROVENANCE.json). Original files are preserved.

The four draft leaflet explanations reference [OpenStax 19.1 — Heart Anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy), consulted 2026-12-20, and source identity records. These explanations do not imply a simulated valve mechanism or specialist content approval.

## Reproduction and checks

- `npm run prepare:dissection` regenerates the dedicated GLB, manifest and public/runtime preparation records from the existing heart asset.
- `npm run verify:dissection` checks reproducibility, licensing/provenance fingerprints, GLTFLoader/manifest identities, actual geometry, source-area/bounds preservation, reveal rays and state transitions. It runs automatically before production builds.
- `npm run verify:organs` checks Module 05 remains functional. `npm run build` includes TypeScript and all anatomy, systems, appearance and dissection gates.

See [validation](VALIDATION.md) for browser results, measurements and their limits.

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)
