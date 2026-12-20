# Anatomical asset assessment

Assessment date: 2026-12-20. This register distinguishes publisher evidence, downloaded-file inspection, integration readiness and specialist anatomical review. Screenshots supplied in chat are visual references only: their creators, source files and reuse permissions have not been established.

## Candidate comparison

| Candidate | Intended use | License evidence | Decision |
| --- | --- | --- | --- |
| BodyParts3D 4.0, official LSDB archive | Consistent whole-body base, skeleton, muscles and major organs | Official license page and archive README currently specify CC BY 4.0 | Preferred source for the initial preparation trial; individual mesh coverage is recorded separately |
| Z-Anatomy, official Blender repository | Organized whole-body atlas with further anatomical detail | Headline CC BY-SA 4.0; credits also identify third-party NC components | Reserve candidate; do not import the entire collection without tracing included components |
| Human Reference Atlas | Possible later organ-detail supplement | Official reference library identified; individual asset/version/license not yet inspected | Discovery only; not cleared or selected |
| Commercial marketplace models / supplied screenshots | Visual quality comparison | No specific purchased files or browser redistribution permission verified | Not selected; no purchase or license acceptance performed |

## A01 — BodyParts3D 4.0

Creator: Kousaku Okubo / Database Center for Life Science. The publisher describes a whole-body adult male atlas; it does not provide representative coverage of all sexes, ages or anatomical variations. Source geometry is OBJ, so GLB conversion and a selection manifest are required. [Publisher description](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html).

Official [download listing](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html): `isa_BP3D_4.0_obj_99.zip`; the advertised archive is approximately 136 MB. The current endpoint is mutable (`LATEST`), so retain capture dates, HTTP metadata and individual file checksums rather than treating its URL as a version lock.

The current [license page](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), updated 2025-02-27, and downloaded README specify CC BY 4.0. Retained copies are in [evidence](evidence/). Older references to CC BY-SA 2.1 Japan should not substitute for this acquisition’s current primary-source terms; neither should these terms be applied to independently modified Z-Anatomy files.

CC BY 4.0 permits adaptation and redistribution, including commercial use, subject to its conditions. Preserve credit, link the source and license, indicate changes, and retain supplied notices. [License terms](https://creativecommons.org/licenses/by/4.0/).

Required publisher credit:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Use a namespace such as `bp3d:FMA…` for concepts; retain representation IDs and element file IDs separately. Names are display labels, not keys. An organ can comprise multiple element files; selecting one representative element does not establish a complete organ. The publisher’s assembly tables are necessary to build these groups. [Archive documentation](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html).

### Suitability boundaries

- Selection/visibility: separate element meshes and publisher mappings offer a practical preparation route; application behavior remains unverified until integrated.
- Full-body preparation: use one aligned source collection; do not independently recenter bones, muscles and organs before assembly.
- Rendering quality: supplied images express the desired finish; surface geometry, materials and lighting must be assessed locally rather than assuming equivalent quality.
- Cutaways/dissection: component separation does not prove watertight interiors, correct tissue planes or meaningful organ cutaways.
- Optimization: retain original samples. Choose decimation and compression only after checking thin structures and anatomical landmarks.
- Medical suitability: scientific provenance is useful evidence, not project-specific anatomical acceptance. A qualified reviewer must inspect the chosen structures and their intended teaching use.

## A02 — Z-Anatomy

The [official repository](https://github.com/Z-Anatomy/Models-of-human-anatomy) supplies a Blender atlas derived partly from BodyParts3D. Its credits name Gauthier Kervyn and Marcin Zielinski and state CC BY-SA 4.0, but also list an inner-ear source under CC BY-NC-SA 4.0 and a kidney source under CC BY-NC 4.0. Retain these distinctions; a headline license is insufficient evidence that every mesh supports unrestricted redistribution. No geometry was downloaded from this candidate. It needs a component provenance inventory before adoption. Source snapshot: [readme](evidence/z-anatomy-readme.md).

## A03 — Human Reference Atlas

The [official 3D reference library](https://humanatlas.io/3d-reference-library) is a discovery route for later organ models. No specific release, organ file, creator credit, license or coordinate compatibility was verified in this pass. Do not treat it as a cleared asset.

## Technical evidence

See [inspection results](INSPECTION.md) for actual acquisition results, coverage and remaining checks. Downloaded evaluation geometry stays in `third-party/bodyparts3d/source`, outside `public`; the application continues to use its explicitly labeled fixture until integration is separately completed.

## Assembly review update

See [ASSESSMENT](ASSESSMENT.md) for Blender sampling, prepared evaluation GLBs and benchmark evidence. BodyParts3D remains conditional: the skeletal mapping includes an eye-chamber component, source material appearance is unavailable, and incomplete organ samples cannot establish organ completeness. Raw evidence is preserved.

## Subsequent continuation

The [subset assembly report](SUBSET-ASSEMBLY.md) supersedes the earlier sampling-only acquisition status. It preserves this report as history, documents the completed source-defined sets, clarifies the skeletal mismatch audit and records newly observed identity/organ-coverage gaps. Anatomical acceptance remains open.
