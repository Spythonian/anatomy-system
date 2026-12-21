# Lung candidate inspection outcome

**Decision: do not integrate this package as lung tissue surfaces at this checkpoint.** The requested anatomy and alignment conditions have not been established. The candidate is retained, unmodified, outside the runtime library; the explorer still accurately reports missing lung surfaces.

## Package and license

User supplied `third-party/lungs-normal-study.zip` after the official Sketchfab download was requested. Both ZIP CRC checks passed. The outer ZIP contains `source/lung2.zip`, which contains only `lung2.stl`. There are no license, units, anatomical mapping or laterality documents in either archive. The original package and extracted STL remain retained; SHA-256 values are recorded in [geometry-inspection.json](geometry-inspection.json).

The live model page and download dialog identify **Lungs – normal study**, by **valchanov**, and link CC Attribution to **CC BY 4.0**. The author's additional comment describes conversion of a CT-derived intrapulmonary air segmentation into STL. [Publisher model page](https://sketchfab.com/3d-models/lungs-normal-study-79149850d98842f981a1c60e7498413b).

The extracted original has a separate [attribution record](../../third-party/lung-candidate/ATTRIBUTION.md), preserving title, author, source, license and unchanged status. It has not been assigned BodyParts3D attribution or a new FMA identity. This is publisher licensing evidence, not an independent warranty of all underlying rights.

## Geometry and anatomical representation

- Binary STL, exported from Blender 2.79; 905,468 triangles and 452,588 unique exact-coordinate vertices.
- One connected component after exact vertex welding; no separate named right/left lung or lobe objects.
- Finite coordinates; no zero-area triangles, boundary edges or edges with incidence greater than two detected. These are limited technical checks, not a self-intersection or anatomical validation.
- Source-unit extents: approximately 341.36 × 213.30 × 293.13. STL supplies no length-unit declaration.
- Diagnostic projections show paired lung-shaped volumes connected through a proximal airway. This agrees with the publisher's air-segmentation description. The model is not evidence of independently segmented pleural tissue or five independently selectable lobe surfaces.

The expected anatomical distinctions include separate lungs, their lobes, bronchial connections and pleural coverings. [OpenStax lung anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs).

The candidate could potentially support a separately labeled CT-derived air-volume lesson after further review. That is not the surface integration authorized here. No disease diagnosis or assertion of anatomically normal tissue has been made from these meshes.

## Alignment assessment

Compared actual STL vertex coordinates against the retained original BodyParts3D lung-bundle and proximal-airway OBJ coordinates. BodyParts3D source coordinates are in millimetres and retain the project's established `(x,z,-y)` glTF conversion.

| Measure | Candidate STL, unspecified units | BodyParts3D reference, mm |
|---|---|---|
| Minimum XYZ | −167.40, −93.98, −135.15 | −116.54, −177.87, 1014.59 |
| Maximum XYZ | 173.96, 119.32, 157.97 | 125.43, −20.31, 1395.44 |

The native coordinate frames do not overlap. This alone is **not** a rejection criterion: imported models commonly require registration. However, this package provides no declared units, coordinate orientation, labeled carina/hilar/apical landmarks, or source-to-body transform. An anatomical rigid/similarity registration has therefore **not been established**. The reference set also includes airways/vessels, not a validated enclosing lung surface, so matching bounding boxes would not validate surface fit. No arbitrary axis scaling, mirror operation, invented lobe separation, or guessed transform was applied.

![Actual source-coordinate projections](source-coordinate-comparison.png)

These projections use independently scaled axes and show raw coordinates, not a registered overlay. They must not be read as a fit validation. Different source specimens would also require review of bronchial entry, cardiac/diaphragmatic relationships and enclosure of existing structures before combining them.

## Preservation and reproduction

[Preservation check](preservation-check.json) confirms all **38** baseline runtime meshes, anatomical manifests, identity-index and attribution files remain hash-identical. No application code, runtime asset catalog or system coverage was changed for this candidate. Existing airways remain intact.

Run `python3 scripts/inspect-lung-candidate.py` with NumPy and Matplotlib to reproduce archive, topology, source-coordinate and diagnostic projection checks. The script does not modify runtime assets. No build or browser regression test was needed because runtime code/data was not changed.

To reconsider this package, obtain explicit anatomical semantics and source/landmark information, establish a measured registration, and review the resulting relationships. Otherwise use a candidate that actually supplies the missing tissue surfaces and documented anatomical identities.
