# Anatomical assets — plan

[Readme](README.md) · [Todo](TODO.md) · [Asset register](ASSET-REGISTER.md) · [Module index](../README.md)

## Current decision

Use the official BodyParts3D 4.0 archive for the first preparation trial. It offers a consistent source and publisher identifier/assembly tables. Z-Anatomy remains an alternative with component-specific license questions. See the register for primary sources and the inspection report for the limits of verification.

## Work sequence

1. **Source and rights assessment:** retain official licensing and attribution, compare candidates and record acquisition details. Separate image references from downloadable asset evidence.
2. **Technical sampling:** inventory the archive and map requested anatomical targets to actual OBJ entries. Download representative skin, bone, muscle and organ components; check parsing, indices, finite coordinates, bounds and checksums. Do not infer full-organ integrity from one sampled component.
3. **Blender inspection:** open source geometry with scripts disabled; confirm coordinate orientation and units, assembly alignment, normals, topology, materials and visual coverage. Review a complete skeleton and major muscle groups, not only sample structures. Blender 4.5.9 LTS has now been run from a temporary official build for the 15-source-sample assembly; complete-system and specialist checks remain open.
4. **Anatomical review:** have a qualified reviewer assess each proposed teaching structure, omissions, proportional accuracy, internal surfaces and any claimed dissection sequence. Record findings by asset/version.
5. **Delivery preparation:** assemble approved subsets using the source element tables, retain shared coordinates, choose stable IDs with module 03, and export independently selectable meshes to GLB. Record export settings and preserve source files.
6. **Browser verification with module 02:** validate GLB loading, click-to-ID mapping, visibility, focus, missing-asset recovery and disposal. Measure transfer size, decoded memory and frame time on target devices; choose compression after checking anatomy.
7. **Release evidence:** include attribution and change history with distributed models. Keep unapproved samples outside `public`. Treat prepared cutaways as separate deliverables requiring explicit verification.

## Completion gate

A complete-body GLB must render and support anatomical selection in the shared viewer. Rights, mapping, performance and anatomical review evidence must be attached. Discovery, a successful download or a valid OBJ alone does not complete Module 01.

## Assembly review update

The [assessment](ASSESSMENT.md) supersedes initial assumptions about unit uncertainty and untested GLB delivery. Units are declared in source headers; sample GLBs and layer restoration passed scoped technical checks. Next, audit mismatched system membership, acquire complete subsets, investigate surface-crossing/topology flags, review source materials and validate anatomy before compression or integration. Keep sample groups explicitly incomplete.

## Current continuation — archive namespace audit

Compare the same element filename across the IS-A and PART-OF archives before changing any publisher mapping. Acquire both archives separately, pin their ETags/checksums, and assemble each requested group only from its matching table/archive namespace. Preserve previous samples and reports. Verify expected versus acquired members and report source-defined completeness separately from anatomical acceptance.

## Current result and next work

[SUBSET-ASSEMBLY](SUBSET-ASSEMBLY.md) records the completed acquisition and source-defined assemblies. Both archives identify the disputed file as an eye chamber, so archive selection was not the cause. Preserve that finding and the quarantined PART-OF aggregate. Next resolve eight unidentified muscle components and lung parenchymal coverage, review complete-subset anatomical alignment/intersections, and optimize measured heavy bundles before product integration. Publisher-membership completeness is verified; anatomical completeness is not.

## Optimization and integration continuation

Lossless derivatives and the shared-viewer review route are implemented. See [current evidence](OPTIMIZATION-AND-INTEGRATION.md). Next execute browser/device and disposal checks, resolve the credit-blocked HRA acquisition, complete source-specific registration and obtain specialist anatomy/dissection review. Use the prepared reviewer checklist; do not infer anatomical acceptance from compilation or bit-exact compression.
