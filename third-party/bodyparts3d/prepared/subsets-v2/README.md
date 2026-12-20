# BodyParts3D source-defined subset assembly v2

**Evaluation assets only; anatomical acceptance pending.**

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html

License: https://creativecommons.org/licenses/by/4.0/

Acquired 2026-12-20 from the official archives under the retained current CC BY 4.0 evidence. Each raw archive has an ETag, full SHA-256 and successful ZIP CRC check in `docs/modules/01-anatomical-assets/evidence/subsets-v2`.

`assembly.blend` is the editable Blender assembly. `assembled-subsets.glb` contains all selected unique source nodes. Other GLBs isolate the source-defined bone, muscle and ten organ groups. `PROVENANCE.json` records every selected source, tree, ID, archive fingerprint, original source hash, group, transformation, material handling, validation result and output fingerprint. Source/header IDs remain unchanged; blank anatomical IDs remain explicitly unresolved.

Processing: Blender 4.5.9 LTS; shared source XYZ coordinates retained, uniform millimeter-to-meter conversion, standard Z-up to glTF Y-up export, source normals/face material slots retained, neutral fallback for unavailable original material appearance. No decimation, welding, speculative relabeling, per-mesh repositioning, hole filling or anatomy generation was performed. Group overlap is retained as metadata and deduplicated by tree+file ID in the combined assembly. No dataset other than BodyParts3D is included.

These sets are complete against the selected publisher membership lists. They are not certified as all human bones/muscles, complete organ volumes or prepared dissection models. Eight muscle components have blank source identities; lung parenchymal coverage remains unresolved. See the project’s `SUBSET-ASSEMBLY.md` for the audit, exact counts and remaining gates.

## Reproduce from project root

```sh
python3 scripts/acquire-bodyparts3d-subsets.py partof
python3 scripts/acquire-bodyparts3d-subsets.py isa
python3 scripts/audit-bodyparts3d-subsets.py
blender --background --factory-startup --disable-autoexec --python scripts/assemble-bodyparts3d-subsets.py
node scripts/verify-bodyparts3d-subsets.mjs
```

Acquisition uses mutable upstream LATEST endpoints; preserve evidence for each run and inspect any revision changes before replacing accepted data. Keep this attribution, source/license links and processing history with derived files. No endorsement by DBCLS is implied. These files remain outside the product public directory.
