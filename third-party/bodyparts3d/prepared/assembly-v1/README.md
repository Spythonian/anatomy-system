# BodyParts3D evaluation assembly v1

**Technical evaluation only. Incomplete anatomy; not approved for medical education or production.**

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html

License: https://creativecommons.org/licenses/by/4.0/

Acquisition: 2026-12-20 from the official archive, using the retained current CC BY 4.0 evidence. This notice applies to these BodyParts3D-derived files only.

## Files

- `assembly.blend`: editable assembly of the 15 existing source samples.
- `assembly-baseline.glb`: all samples, exported with normals and metadata.
- `assembly-compact.glb`: all samples, with unused UV export disabled; this produces identical bytes because the baseline has no UV data.
- `skin.glb`: independently loadable skin surface.
- `internal-samples.glb`: other 14 samples; incomplete bones/muscles/organs.
- `PROVENANCE.json`: per-source identifiers, fingerprints, transforms, material handling, validation status and prepared-file fingerprints.

Both progressive bundles retain shared coordinates and may be loaded under the same scene origin. Their source mesh sets are disjoint. Group names are explicitly sample groups; they must not be displayed as complete anatomical systems.

## Processing history

Prepared with Blender 4.5.9 LTS through `scripts/assemble-bodyparts3d.py`. Read original OBJ positions, faces, custom normals and material-slot names. Convert millimeters (declared by source headers) to meters through a uniform 0.001 coordinate multiplier. Do not recenter individual meshes. Preserve source XYZ in Blender; the standard glTF exporter produces Y-up coordinates. No decimation, retopology, hole filling, speculative repositioning or quantization was applied.

The OBJ samples reference `mtl1` but no original MTL/texture files were acquired. Preserve that material-slot assignment with a documented neutral gray fallback. The fallback is a processing change, not recovered source appearance or reviewed anatomical coloring.

Parent grouping separates skin, bone samples, muscle samples, organ samples and other substructure samples using actual mesh labels. Original publisher memberships are preserved as metadata and flagged for review; they are not automatically accepted as anatomical truth.

## Reproduce and validate

From the project root, using an installed or temporary Blender executable:

```sh
blender --background --factory-startup --disable-autoexec --python scripts/assemble-bodyparts3d.py
blender --background --factory-startup --disable-autoexec --python scripts/check-assembly-intersections.py
node scripts/benchmark-asset-assembly.cjs
node scripts/verify-asset-layers.mjs
python3 scripts/verify-prepared-assets.py
```

The benchmark uses isolated loopback HTTP and local headless Chromium/SwiftShader. It does not modify or qualify the product viewer. Results and validation renders are in `docs/modules/01-anatomical-assets/evidence/assembly-v1`. Retain this notice, the license link and the processing history with any redistributed files. No endorsement by DBCLS is implied.
