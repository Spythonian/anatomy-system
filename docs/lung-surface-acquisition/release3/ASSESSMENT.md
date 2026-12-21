# Better lung surface candidate: BodyParts3D Release 3

**Outcome: downloaded and inspected; not integrated because whole-organ alignment has not been established.** The isolated Three.js review does not alter the explorer.

## Why this is a better candidate

The official 20110915 archive provides actual surface meshes with five documented FMA identities, rather than the previously rejected single air-segmentation STL. The downloaded name table identifies FMA7333 (right upper lobe), FMA7383 (middle lobe), FMA7337 (right lower lobe), FMA7370 (left upper lobe), and FMA7371 (left lower lobe). The middle lobe label itself is not side-specific; its right-lung association is an anatomical interpretation consistent with the three-right/two-left lobe organization, not a renamed source record. All five source names are retained verbatim in the inspection JSON.

The official release-specific [README](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/README_e.html) explicitly specifies **CC BY 4.0** when retrieved for this acquisition. The corresponding local HTML and attribution record are frozen in `third-party/bodyparts3d/acquisitions/release3-lungs/`. This uses current primary release-specific license evidence; it does not rely on a third-party license summary. Existing licensing records have not been rewritten.

The [release notes](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/release_3.0_e.html) describe its anatomical hierarchy and acknowledge incomplete parts. Publisher labeling is not independent specialist approval.

## Download and geometry verification

The initial complete-archive download was slow and was stopped; its `.zip.partial` file is explicitly not an accepted archive. Conditional HTTP ranges with the server ETag retrieved the official ZIP directory and nine selected mesh entries: five lobes plus trachea, bronchial tree, diaphragm and a kidney control. Python's ZIP reader validated each selected entry CRC. The complete archive SHA-256 is not claimed. `ACQUISITION.json` records entry SHA-256 fingerprints and the archive URL/ETag.

The lobe meshes contain 6,078 / 4,694 / 13,118 / 8,130 / 8,860 triangles respectively. All positions are finite and all faces are triangles. Source bounds and edge-incidence diagnostics are in [surface-inspection.json](surface-inspection.json). No surface repair, decimation, remapping, joining or lobe invention was performed. The source OBJs remain unmodified.

## Alignment experiment

The releases do not have identical geometry or positions. For example, the independently named kidney control has different bounds, and the trachea is displaced between releases. Assuming that two BodyParts3D releases automatically share precise registration would be incorrect.

A diagnostic trimmed rigid ICP fitted Release 3 tracheal vertices to existing Release 4 tracheal vertices. It used rotation and translation only, with no reflection, scaling or deformation. The resulting transform was held fixed for independent checks; the bronchial tree and diaphragm were not used to train that transform.

| Surface-distance diagnostic | Median | 95th percentile |
|---|---:|---:|
| Trachea fit, candidate → existing | 0.91 mm | 6.11 mm |
| Independent bronchial tree, candidate → existing | 8.19 mm | 28.17 mm |
| Independent bronchial tree, existing → candidate | 5.50 mm | 17.79 mm |
| Independent diaphragm, candidate → existing | 5.74 mm | 22.04 mm |
| Independent diaphragm, existing → candidate | 4.71 mm | 12.20 mm |

These are nearest-vertex distances, using deterministic samples of up to 2,500 vertices for independent checks. They are not landmark correspondence errors or clinical acceptance limits. Different mesh density and coverage affect them. The trachea fit alone therefore cannot validate the lobes against the rest of the body. The complete transform and measurements are in [registration.json](registration.json).

A Three.js overlay displays the five translucent lobes against the unchanged current proximal airways and diaphragm. Front, back and side controls and a transform checkbox allow comparison of the raw and fitted positions. The inspected front view shows lobe/diaphragm intersection under the tested tracheal fit. Combined with the independent discrepancies, this is insufficient evidence for integration. No arbitrary nonuniform scaling or deformation was used to conceal mismatches.

![Three.js diagnostic overlay](../../../output/release3-lung-overlay.png)

This rejects the **tested registration**, not every possible use of the source model. A measured multi-landmark registration with independent anatomical review could reconsider this candidate. Its source anatomy and license are materially better documented than the previous STL.

## Review and preservation

Live local review: [Three.js registration inspector](http://127.0.0.1:3280/output/lung-registration.html). The source is retained at `scripts/lung-registration-inspector.html`; copy it to `output/lung-registration.html` and serve the project root locally to reproduce. `scripts/align-release3-lungs.py` reproduces the diagnostic registration and independent distances with NumPy. `scripts/acquire-release3-lungs.py` reproduces selected-entry acquisition.

All **38** existing baseline runtime mesh, manifest, anatomical identity-index and attribution files remain hash-identical; see [preservation-check.json](preservation-check.json). No candidate model is in `public/`, no runtime surface identity has been added, and no application completeness count has been changed. The live explorer's original airways, identities and attribution remain intact. No application build was required because runtime code/data was not modified.


## Multi-landmark follow-up

The subsequent 11-region centroid-proxy experiment tested balanced rigid and uniform-similarity fits, held-out vertex validation and Three.js diaphragm rays with a native-source control. None established a suitable fit; runtime assets remain unchanged. See [the full follow-up](multilandmark/ASSESSMENT.md) and [interactive comparison](http://127.0.0.1:3280/output/lung-multilandmark.html).


## Same-release cohort investigation

An isolated native Release 3 lungs/airways/diaphragm cohort has now been tested. Lung/bronchus containment is promising, but the diaphragm still shows sampled closed-volume overlap in native coordinates. This separates internal source-mesh concerns from cross-release registration. See [the investigation and integration recommendation](same-release/ASSESSMENT.md). Runtime assets remain unchanged.
