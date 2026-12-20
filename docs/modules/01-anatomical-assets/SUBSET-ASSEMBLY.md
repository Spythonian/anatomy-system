# Complete-source-subset acquisition and assembly

Date: 2026-12-20. This continuation preserves the initial samples and assembly-v1. The application architecture and product viewer are unchanged. All newly prepared assets remain outside `public`.

## Mapping audit

The initial suspicion that IS-A/PART-OF archive selection explained the skeletal mismatch was tested and rejected. `FJ1282` identifies the anterior chamber of the left eyeball (`FMA58082`) in **both** official archives. Their header metadata differs by tree, so acquisition identity is still preserved separately. The PART-OF `FMA23881` membership includes this eye chamber; that compound list is unsuitable as an exclusive bone layer without further clarification. No vendor table is rewritten, and no unverified upstream explanation is asserted.

The raw tables newly acquired during this pass are byte-identical to the retained earlier snapshots. [Decisive header and membership evidence](evidence/subsets-v2/mapping-mismatch-evidence.json) and [audit result](evidence/subsets-v2/mapping-audit.json) retain the evidence. Use the IS-A `FMA5018` bone-organ set and `FMA5022` muscle-organ set instead of deriving a bone layer from the questionable PART-OF aggregate. This is an explicit asset-selection decision, not an ontology correction.

Every prepared mesh retains its archive tree, archive fingerprint, original file ID and own concept ID where present. A concept ID and a mesh identity are different keys: one concept may have multiple component meshes. Names alone are not identities.

## Acquisition and completeness scope

Both official ZIP archives were fully acquired through conditional byte ranges, joined in range order and CRC-verified. Requests used `If-Match` with the archive ETag to avoid combining archive revisions. Whole-archive SHA-256 fingerprints, sizes, ETags, timestamps and every extracted mesh fingerprint are recorded in the acquisition manifests. Raw source files live under separate `acquisitions/isa-v1` and `acquisitions/partof-v1` directories. The original 15 samples are untouched.

“Complete” below means **every member named by the selected publisher group has been acquired and included**, with no missing files. It does not certify a medically complete skeleton, all human muscles, all anatomical variation or a validated dissection model. The bone-organ set excludes any structures not represented by that category, including separately modeled cartilage/ligament content. Qualified review must determine educational omissions.

Eight muscle-source files contain blank concept, representation and English-name header fields: `FJ1450`, `FJ1451`, `FJ1454`, `FJ1455`, `FJ1525`, `FJ1543`, `FJ1547`, `FJ1548`. Their inclusion in the publisher muscle group is retained, but their individual anatomical identity is **unresolved**. No unique one-element concept mapping was found for these files. They receive explicit unresolved source identities and generic labels, not invented anatomical names. These are blockers to final educational acceptance, not missing downloads.

## License and provenance

Use the retained current official BodyParts3D **CC BY 4.0** license evidence for this acquisition. No license is inferred for supplementary datasets. Source geometry is unchanged; prepared derivatives record the mm-to-meter transform, standard glTF axis conversion, original material-slot names and the neutral fallback used because original appearance data is unavailable.

Credit:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

[Official license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [Official downloads](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)

## Remaining validation

Full-subset technical results and previews are recorded below after export and loading checks. Source-defined membership completeness does not close the original anatomical, intersection, material, dissection, physical-device performance or product-integration gates. Earlier assembly-v1 intersection flags apply to that sample set only and must not be represented as an exhaustive scan of these larger subsets.

## Completed assembly and technical verification

Blender 4.5.9 LTS assembled the selected subsets in their shared source coordinates, converting millimeters to meters uniformly. The combined assembly deduplicates by `(tree, element ID)` and contains **1,016 unique mesh nodes / 3,349,336 triangles**. Member sums exceed the unique count because some components belong to multiple organ groups. Per-organ exports preserve all their members, while combined nodes carry explicit multiple-group metadata and one primary scene parent. A scene parent must not be mistaken for exclusive anatomical membership.

| Subset | Source group | Acquired / expected members | Triangles | GLB bytes |
| --- | --- | --- | --- | --- |
| Bone organ set | isa / FMA5018 | 203 / 203 | 505,532 | 10,086,420 |
| Muscle organ set | isa / FMA5022 | 323 / 323 | 2,086,974 | 52,021,528 |
| Heart | partof / FMA7088 | 83 / 83 | 102,802 | 2,212,732 |
| Liver | partof / FMA7197 | 60 / 60 | 191,622 | 3,894,684 |
| Brain | partof / FMA50801 | 59 / 59 | 322,262 | 6,333,440 |
| Right lung | partof / FMA7309 | 156 / 156 | 73,312 | 1,789,212 |
| Left lung | partof / FMA7310 | 124 / 124 | 41,438 | 1,079,636 |
| Stomach | partof / FMA7148 | 1 / 1 | 1,810 | 36,992 |
| Right kidney | partof / FMA7204 | 1 / 1 | 2,310 | 45,992 |
| Left kidney | partof / FMA7205 | 1 / 1 | 2,982 | 58,036 |
| Spleen | isa / FMA7196 | 1 / 1 | 1,330 | 28,684 |
| Pancreas | partof / FMA7198 | 4 / 4 | 16,962 | 420,932 |

The combined evaluation GLB is **77,991,060 bytes**. The 52 MB muscle bundle and 3.35 million combined triangles need optimization and physical-device evaluation before product use. No new browser FPS claims are made; [loading validation](evidence/subsets-v2/glb-validation.json) uses Node’s Three.js GLTFLoader and is a format/structure check rather than WebGL performance qualification.

All 13 GLBs passed: exact expected membership, unique mesh identities, source and archive fingerprints, anatomical IDs (including explicitly unresolved IDs), preserved triangle counts, world-space bounds after standard glTF axis conversion within 1e-6 m, and independent object visibility restoration. Each source fingerprint was checked against the downloaded raw bytes. Per-mesh topology counts, dimensions and headers are retained in the [Blender report](evidence/subsets-v2/blender-inspection.json). Original normals and material-slot assignments are retained; missing source MTL appearance remains a documented neutral fallback.

[Prepared files and reproduction](../../../third-party/bodyparts3d/prepared/subsets-v2/README.md) · [Full provenance](../../../third-party/bodyparts3d/prepared/subsets-v2/PROVENANCE.json)

## Visual assessment and remaining anatomical gaps

Front renders were inspected for the isolated skeleton, muscle collection and organs. The skeleton now visibly spans skull, spine, ribs, pelvis and bilateral limbs in one consistent pose. The muscle collection spans the trunk and limbs but needs named-region and left/right coverage review, including the eight unidentified components. These views support coherent engineering assembly; they do not certify anatomical proportion or every attachment.

The major-organ render includes recognizable brain, cardiac and abdominal structures in shared coordinates. **The lung groups are dominated by airway and vascular trees and do not display complete parenchymal lung envelopes in this render.** A search of both archive header-label inventories did not identify explicit lung/lobar/parenchymal surface labels, apart from airway/vessel labels. This establishes an unresolved coverage gap in the acquired labeled data, not a claim that no usable lung surface could exist under another identity. No lung envelope is generated or silently substituted. Resolve the source mapping/geometry coverage with the supplier or a qualified reviewer; a separately licensed surface source may be necessary after verification.

Complete-source membership therefore does not satisfy the stronger goal of medically complete major-organ anatomy. Stomach/kidney surfaces, for example, do not imply prepared internal anatomy. Full-subset intersections, duplicate spatial representations across archive variants, tissue planes, dissection readiness, anatomical proportions and organ placement still need review. Do not reuse assembly-v1’s seven intersection results as an exhaustive check of these 1,016 nodes.

## Recommendations

1. Review the 203 bone and 323 muscle members region by region with a qualified anatomist; resolve the eight blank identities before publishing labels.
2. Review all ten organ groups, prioritizing lung parenchymal coverage and source-group semantics. Document accepted exclusions and any separately licensed additions.
3. Audit shared organ members and possible cross-tree geometric duplication before product grouping. Multiple membership is valid data and should not force one clinical parent.
4. Inspect full-subset surface crossings/topology and define meaningful layer or cutaway preparation. Do not perform automatic repairs based only on bounds or membership.
5. Optimize selected models progressively, beginning with the muscle bundle; preserve landmarks and compare before/after anatomy. Measure actual browser/device performance and resource lifecycles.
6. Integrate only reviewed assets through the existing viewer. Keep Module 01 open until its anatomical and technical acceptance gates pass.

![Source-defined bone set assembled in Blender](evidence/subsets-v2/skeleton-front.png)

![Source-defined muscle set assembled in Blender](evidence/subsets-v2/muscles-front.png)

![Selected major-organ groups; lung coverage limitation remains](evidence/subsets-v2/organs-front.png)
