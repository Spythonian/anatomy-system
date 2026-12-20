# Module 01 — strategy review and assembly validation

Date: 2026-12-20. **Decision: retain BodyParts3D as the primary preparation candidate, with conditional technical suitability. Module 01 is not complete.** The source files, prior inspection evidence, data stack and product viewer are preserved.

## Work performed

Reviewed the module README, plan, todo, asset register, license snapshots, archive mappings, 15 source meshes, existing geometry reports and Three.js OBJLoader test. Reverified original source fingerprints and parsing. Ran Blender 4.5.9 LTS from a temporary official Apple Silicon disk image, with factory startup and automatic scripts disabled. The tool is used for offline asset preparation; no new runtime framework or product dependency was added.

Assembled all 15 available samples, preserving relative positions and source identifiers. Saved an editable `.blend`, four GLBs and three Blender render views. Visually inspected the skin/front, internal/front, internal/side and Chromium assembly images. This is an engineering inspection, not a qualified anatomical sign-off.

## Structures actually assembled

| Source mesh | Actual source-header label | Stable anatomical ID | Triangles | Boundary edges |
| --- | --- | --- | --- | --- |
| FJ1282 | Anterior chamber of left eyeball | bp3d:FMA58082 | 3,064 | 4 |
| FJ1512 | Short head of right biceps brachii | bp3d:FMA37684 | 1,856 | 1,294 |
| FJ1730 | Third ventricle | bp3d:FMA78454 | 3,870 | 136 |
| FJ1883 | Caudate lobe tributary of left hepatic biliary tree | bp3d:FMA71889 | 428 | 150 |
| FJ1895 | Pancreas | bp3d:FMA7198 | 4,890 | 52 |
| FJ2041 | Right anterior segmental artery | bp3d:FMA8620 | 290 | 32 |
| FJ2417 | Left anterior cusp of pulmonary valve | bp3d:FMA7247 | 1,272 | 126 |
| FJ2441 | Inferior lingular bronchial tree | bp3d:FMA68227 | 1,134 | 114 |
| FJ2561 | Spleen | bp3d:FMA7196 | 1,330 | 58 |
| FJ2564 | Stomach | bp3d:FMA7148 | 1,810 | 22 |
| FJ2810 | Skin | bp3d:FMA7163 | 203,382 | 1,512 |
| FJ3145 | Left kidney | bp3d:FMA7205 | 2,982 | 10 |
| FJ3147 | Right kidney | bp3d:FMA7204 | 2,310 | 22 |
| FJ3259 | Left femur | bp3d:FMA24475 | 3,204 | 60 |
| FJ3365 | Right femur | bp3d:FMA24474 | 3,102 | 66 |

Total: 15 meshes, 119,437 source vertices, 234,924 triangles. Several files are components rather than complete organ models. Boundary counts are measured on the untouched source-index topology; coincident but separately indexed vertices/seams can produce apparent boundaries. These counts require investigation, not automatic hole filling. No zero-area faces were found at the script’s 1e-14 m² threshold. Non-manifold counts and dimensions are recorded per object in [Blender evidence](evidence/assembly-v1/blender-inspection.json).

## Coordinate, scale and orientation findings

- OBJ headers explicitly declare bounds in **millimeters**, resolving the earlier sampling report’s unit uncertainty. Conversion to Blender meters uses one uniform factor of 0.001 for every source coordinate. No individual mesh was recentered, rescaled differently or repositioned.
- The skin bounds span approximately 1.719 m vertically. Both femurs span approximately 0.466 m vertically. These are measurements, not confirmation of normal human proportions.
- The source-labeled right femur and right kidney have negative X; the left equivalents have positive X. Blender front views from negative Y show face/anterior surface features, consistent with this viewing convention. This establishes sampled coordinate consistency, not a universal atlas orientation guarantee.
- Source XYZ is retained in Blender. The standard glTF exporter changes Z-up to Y-up; round-trip world-space bounds matched the expected `(x, z, -y)` conversion within 1e-6 m. Triangle counts, anatomical IDs, source IDs, material-slot names and original source fingerprints also passed round-trip checks.
- Front and side renders show a coherent skin envelope with sparse internal structures in shared coordinates. Complete organ positioning, anatomical proportions and alignment need a qualified reviewer and a less incomplete collection.

## Mapping defects and incomplete anatomy

The retained PART-OF table lists `FJ1282` under `FMA23881` (skeletal system), yet that file’s own header identifies `FMA58082`, anterior chamber of the left eyeball. The earlier numeric coverage join remains reproducible but **does not validate system membership or a complete skeleton**. Preserve the publisher tables as evidence; do not silently rewrite them or derive production groups from them without review.

The supposed representative heart sample is a pulmonary-valve cusp; the liver sample is a biliary-tree tributary; the brain sample is the third ventricle. The right/left lung samples are an arterial segment and a bronchial tree. They are correctly labeled as these components in the prepared assembly. Their presence does not establish complete heart, liver, brain or lung geometry.

Missing from this **local assembly**: skull and the remainder of the skeleton beyond two femurs; almost all muscles beyond one right biceps head; whole heart, liver, lungs and brain; the complete cardiovascular tree; and prepared internal organ cutaways. This describes acquisition/preparation gaps, not proof that all those structures are absent from the upstream atlas. Stomach, spleen, pancreas and kidney surface meshes are present by their own source labels, but completeness and internal anatomy remain unreviewed. Publisher membership mappings and component-count expectations need semantic auditing before acquiring larger groups.

## Intersections and topology

The initial broad phase found 23 overlapping bounding-box pairs. A subsequent Blender BVH plus segment/triangle test flagged **7 mesh pairs** with non-coplanar surface crossings. The flagged pairs are:

- `FJ1282` / `FJ2810`: 174 crossing triangle pairs.
- `FJ1512` / `FJ2810`: 70 crossing triangle pairs.
- `FJ1895` / `FJ2561`: 38 crossing triangle pairs.
- `FJ1895` / `FJ2564`: 39 crossing triangle pairs.
- `FJ2041` / `FJ3147`: 32 crossing triangle pairs.
- `FJ2561` / `FJ2564`: 39 crossing triangle pairs.
- `FJ2561` / `FJ3145`: 66 crossing triangle pairs.

[Intersection evidence](evidence/assembly-v1/surface-intersections.json) records the method and counts. Investigate each pair with an anatomist: some contacts/intersections may be representational or intentional. No clinical judgment or automatic repair is made. Coplanar overlap, tangency, full containment and self-intersections are outside this detector’s coverage. Numeric bounds and clean parsing cannot substitute for this review.

## Dissection readiness

| Capability | Technical result | Educational limitation |
| --- | --- | --- |
| Skin visibility | Independent skin node/bundle hides and restores | Single skin surface; no incision mesh, thickness or validated tissue plane |
| Muscle visibility | One muscle sample independently selectable/hideable | Major muscle groups and superficial/deep layers missing |
| Skeletal visibility | Two femur samples independently selectable/hideable | Not a full skeleton; publisher system membership needs audit |
| Organ visibility | Available organ/component nodes independently hide/restore | Whole-organ and system completeness unverified |
| Individual organ selection | Stable IDs retained; runtime ray selection tested on the right femur; each Blender mesh independently selected | Organ-specific canvas hit tests and complete organ anatomy still needed |
| Restoration | All five Three.js sample groups hide/restore their descendants; all 15 object visibility states restore | Product dissection UI and guided layer sequences not implemented |
| Internal dissection | Not ready | Requires prepared cutaways, interior surfaces, reviewed layers and meaningful reveal sequences |

Groups are `skin`, `bone-samples`, `muscle-samples`, `organ-samples`, and `other-substructure-samples`. Grouping uses actual mesh labels; original, unaccepted publisher memberships remain metadata. Mechanical visibility is verified; anatomically meaningful dissection is not.

## GLB preparation and performance

Outputs are in [prepared assembly](../../../third-party/bodyparts3d/prepared/assembly-v1/README.md). Source mesh names/IDs, anatomical IDs, representation IDs, group membership, normals, source fingerprints, license, attribution and processing notes are retained in node extras and the provenance manifest. The original `mtl1` face assignment is preserved. Original MTL files/textures were not acquired, so a neutral gray material is an explicit fallback; source appearance cannot be claimed as preserved.

Binary export preserves geometry without decimation, quantization, welding, retopology or anatomical repair. Disabling unused UV export produced **no further savings**: baseline and compact files are byte-identical. The combined GLB is approximately 66.5% smaller than the original 16,457,049 bytes of sampled OBJ text, which is a format-size comparison rather than evidence of better anatomical quality.

| Bundle | Bytes | Transfer ms | Parse ms | First render ms | Median / p95 frame interval ms |
| --- | --- | --- | --- | --- | --- |
| assembly-baseline.glb | 5,521,320 | 9.5 | 5.3 | 26.5 | 140.9 / 166.1 |
| assembly-compact.glb | 5,521,320 | 50.2 | 11.0 | 54.8 | 150.5 / 197.9 |
| skin.glb | 4,902,776 | 12.1 | 2.2 | 26.0 | 138.7 / 213.1 |
| internal-samples.glb | 619,980 | 49.7 | 1.0 | 3.3 | 26.8 / 31.6 |

The internal bundle contains 14 meshes / 31,542 triangles; skin contains 203,382 triangles. Loading internals alone avoids about 88.8% of the combined transfer. The split does not reduce total geometry when both bundles are loaded. The skin is the principal geometry/rendering cost in this sample set.

Measurements use one local Chromium/SwiftShader pass per file at 800×1000, DPR 1, loopback HTTP, without network throttling. They are not production download speeds, physical-device FPS, representative user latency or statistically stable comparisons. The all-mesh assembly remains slow in this software-rendered run; target-device smoothness is unqualified.

The combined geometry attribute/index arrays occupy 5,496,324 bytes (not total decoded memory or process RSS). Fifteen geometry objects are allocated. After explicit source geometry/material disposal, geometry count returns to zero; the renderer still reports one internally allocated texture before renderer teardown even though the GLB contains no images/textures. The renderer is then disposed. Total CPU/GPU memory and leak-free repeated product transitions still need measurement. No product lazy-loading or integration pass is claimed.

## Provenance and validation status

[PROVENANCE.json](../../../third-party/bodyparts3d/prepared/assembly-v1/PROVENANCE.json) records source URL, concept/representation/mesh IDs, source fingerprint, license URL, attribution, processing and unreviewed status for every node, plus GLB fingerprints. [Prepared README](../../../third-party/bodyparts3d/prepared/assembly-v1/README.md) contains the acquisition and processing history. [Artifact manifest](evidence/assembly-v1/artifact-manifest.json) fingerprints prepared files, evidence and preparation scripts.

These assets use the retained current official BodyParts3D CC BY 4.0 evidence. No such license is asserted for other datasets. The license was rechecked against the official page during this review. Attribution is embedded and supplied alongside prepared files; original sources remain unchanged.

## Required next steps

1. Audit publisher concept-to-element membership against each mesh’s own header, beginning with the skeletal mismatch. Preserve raw mappings and maintain explicit reviewed corrections separately.
2. Acquire verified complete anatomical subsets, rather than sampling the first element. Start with a complete skeleton, major muscles and complete major-organ surfaces in the shared coordinates.
3. Review the seven intersection flags, boundary/seam topology, normals, organ placement, proportions and missing structures with a qualified anatomist. Record decisions per source ID and intended teaching task.
4. Obtain source material definitions or commission reviewed anatomical materials; retain all processing changes and source rights.
5. Prepare/review dedicated internal and cutaway assets before offering dissection. Do not fill all boundaries automatically.
6. Evaluate lossless compression and, only after landmark review, skin LOD/decimation. Measure lower-powered physical devices and resource lifecycles in the actual explorer before setting a release budget.
7. Integrate accepted GLBs through the existing architecture and complete browser, accessibility, anatomical and learner acceptance. Keep this sparse evaluation assembly outside `public` until then.

## Reproduction and evidence

Run the preparation and checks in the order documented in the prepared README. Existing source parsing and fingerprints passed; Blender selection/visibility, grouped Three.js restoration, runtime ray selection, GLB round-trip checks and geometry disposal passed within the stated scope. Browser evidence reports no page errors. No frontend architecture was replaced and no runtime dependency was added.

![Blender source-coordinate assembly with skin](evidence/assembly-v1/front-skin.png)

![Sparse internal assembly; intentionally incomplete](evidence/assembly-v1/front-internal.png)

## Subsequent continuation

The [subset assembly report](SUBSET-ASSEMBLY.md) supersedes the earlier sampling-only acquisition status. It preserves this report as history, documents the completed source-defined sets, clarifies the skeletal mismatch audit and records newly observed identity/organ-coverage gaps. Anatomical acceptance remains open.
