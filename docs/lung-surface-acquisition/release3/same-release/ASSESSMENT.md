# Same-release respiratory cohort investigation

**Yes: using one BodyParts3D release removes the need for cross-release organ registration.** Release 3 provides five lobe surfaces, a trachea, a bronchus tree and a diaphragm in a common native source frame. The lungs and airway tree are a promising coherent cohort. However, the same-release diaphragm still raises geometry concerns, so sharing a release does not by itself establish anatomically correct contact or collision-free surfaces.

No runtime integration was requested for this investigation, and none was performed. The current explorer remains unchanged.

## Source and license verification

Eight original OBJ entries from the official Release 3.0 / 20110915 archive were checked against the retained acquisition SHA-256 fingerprints. The original FMA name table identifies:

| Identity | Source name |
|---|---|
| FMA7333 | upper lobe of right lung |
| FMA7383 | middle lobe of lung |
| FMA7337 | lower lobe of right lung |
| FMA7370 | upper lobe of left lung |
| FMA7371 | lower lobe of left lung |
| FMA7394 | trachea |
| FMA7409 | bronchus |
| FMA13295 | diaphragm |

The cohort uses the original source XYZ coordinates for every object. The Three.js viewer applies only the same global `(x,z,-y)` display-axis conversion to all objects. No organ is independently translated, fitted, resized or deformed.

The preserved official [release README](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/README_e.html) provides CC BY 4.0 licensing evidence; the local README and attribution record are retained with the source OBJs. The [release notes](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/release_3.0_e.html) acknowledge incomplete parts. Publisher/source membership is not specialist anatomical acceptance.

## Geometry and relationship checks

All eight objects have finite positions and triangular faces. Exact-coordinate vertex welding **for analysis only** produces zero boundary and non-manifold edges for all eight meshes. This corrects a limitation of the earlier index-only lobe edge check: seams with duplicate positions appeared as boundaries when source indices alone were counted. The source OBJ files have not been welded or changed. This is not an exhaustive self-intersection check. Details are in [cohort.json](cohort.json).

The isolated Three.js scene loads **134,812 triangles** and supports front/back/side views, orbit/zoom, and independent lobe, airway and diaphragm visibility.

For containment screening, deterministic unique-vertex samples were tested using three oblique Three.js ray directions. Duplicate triangle hits were deduplicated. All directions agreed for every sample in these tests; the volumes were first checked for closed topology. These are sampled geometric classifications, not complete collision tests or clinical validation.

- **Bronchus tree:** 585/600 sampled vertices were inside at least one lobe volume. The remaining 15 do not automatically indicate a defect: extrapulmonary bronchial portions can lie outside the lobes. This result supports native lung/bronchus coherence but does not identify or certify every airway branch.
- **Diaphragm:** sampled lobe vertices were classified inside the diaphragm's closed mesh as follows: right upper 0/350; middle 65/350; right lower 109/350; left upper 1/350; left lower 81/350. These counts indicate source-mesh volume overlap in the tested samples. They do not establish clinical penetration depth, and their fractions are not tissue-volume percentages.

The diaphragm finding is stronger than the earlier vertical “below top surface” flag because it tests closed-volume parity in three directions. Nevertheless, anatomical interpretation of what the source diaphragm volume represents still requires review. It should not be silently treated as a validated collision-free anatomical boundary. [OpenStax lung anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs) describes the lung bases and their diaphragm relationship; it does not validate these source meshes.

Full results: [volume-probes.json](volume-probes.json).

## Practical recommendation

Use **same-release lungs and airways as a coordinated representation**, rather than fitting Release 3 surfaces around Release 4 airway branches. Keep the Release 3 diaphragm optional and clearly qualified until its geometry/semantics are reviewed or a suitable same-frame alternative is established. Do not cut or warp the lobes merely to make the diaphragm overlap disappear.

The smallest future integration would be an explicit **Release 3 respiratory organ view**, separate from the current Release 4 whole-body representation. It would preserve the current system by default and avoid displaying two airway trees simultaneously. This is a recommended next implementation, not a change made in this investigation.

A Release 3 respiratory cohort would still need to be qualified against the current Release 4 skeleton, heart and other thoracic structures before appearing as an interchangeable whole-body layer. Internal cohort coherence does not establish cross-release whole-body registration.

## Identity and attribution preservation

One permanent anatomical identity should remain in use for each concept (`bp3d:FMA…` in the current project). Release 3 and Release 4 geometries should be distinct **representations**, not duplicate anatomical concepts. For example, a possible future `release3:FMA7394` mesh binding would resolve to the existing `bp3d:FMA7394` tracheal record. The aggregate FMA7409 source bronchus mesh must retain its aggregate identity; it cannot be relabeled as the individual existing main-bronchus or segmental-tree identities. Such detail is available only in the current representation and must not be claimed for the aggregate mesh.

Do not load both airway representations as if they were independent anatomical structures. The same principle applies to the existing diaphragm identity and the five lobe concept identities already used by source component groups. Keep original source labels, release-specific provenance and attribution attached to each representation.

All **38** baseline runtime meshes, manifests, identity-index and attribution files remain hash-identical; see [preservation.json](preservation.json). No current assets, stable identities, system membership, completeness counts or attribution records were replaced. The unmodified source cohort remains outside `public/`.

## Review artifact and reproduction

[Open the isolated same-release Three.js viewer](http://127.0.0.1:3280/output/same-release-respiratory.html). The viewer is a local investigation tool, not part of the main explorer.

![Same-release native cohort](../../../../output/same-release-respiratory-front.png)

Reproduce with `python3 scripts/inspect-same-release-respiratory.py` (NumPy) and `node scripts/verify-same-release-respiratory.mjs` (existing Three.js). Viewer source: `scripts/same-release-respiratory-inspector.html`, copied to `output/same-release-respiratory.html` and served locally from the project root. Browser checks exercised the three layer toggles and front/side views. No application build was needed because runtime application code/data was not changed.
