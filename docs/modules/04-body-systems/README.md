# Whole-body systems

Module 04 engineering scope delivered on 2026-12-20 in the shared explorer. All eleven system categories have selectable **partial, unreviewed source previews**. This is not complete anatomical coverage or medical/production acceptance.

[Latest core delivery](../../core-body/STATUS.md) · [Review handoff](../../core-body/REVIEW-HANDOFF.md)

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Available coverage

Counts describe canonical source mesh components, not a count of unique anatomical concepts or proof of completeness. Shared components occur in several system counts but are drawn and listed once.

| System | Components | Current coverage |
| --- | ---: | --- |
| Skeletal | 202 | Source bone-organ set; joints/cartilage and complete coverage are not certified. |
| Muscular | 323 | Source muscle-organ set; eight leaf identities remain unresolved. |
| Nervous | 59 | Brain subset; no spinal cord or peripheral-nerve coverage. |
| Cardiovascular | 318 | Heart and available vessel components in liver/lung bundles; no complete vascular tree. |
| Respiratory | 280 | Available lung components; surface coverage unresolved and upper airways absent. |
| Digestive | 64 | Available stomach/liver/pancreas components; incomplete tract coverage. |
| Urinary | 2 | Kidneys only. |
| Reproductive | 1 | Prostate only; remaining male and female anatomy absent. |
| Endocrine | 1 | Pancreas organ mesh; no islet microanatomy or other glands. |
| Lymphatic and immune | 1 | Spleen only. |
| Integumentary | 1 | Skin surface only. |

The fourteen asset bundles supply 738 source records, 1,018 raw mesh bindings and 1,016 canonical selectable mesh components, retaining two exact duplicate aliases. Source counts do not certify educational shape, organ completeness or spatial intersections.

## Behavior

- The main page opens in Body systems with the skin visible. Initial model transfer is just the 2,733,904-byte compressed skin GLB, rather than all anatomical models. The navigation lists all eleven systems and their partial coverage.
- Selecting a system explores it alone and shows its referenced overview/coverage. Checkboxes independently combine or hide systems. List visible systems removes the active navigation filter; Show all available explicitly requests all available systems.
- The selected structure is highlighted and resolves to Module 03 records. Per-structure hide/show, focus, camera presets/zoom/rotation, visible-system framing and search work in the same scene.
- Shared membership uses an OR rule: a component remains visible while any owning system is enabled. Hiding its last system clears that structure's selection. Per-structure hiding overrides all memberships. Selecting a different system clears the prior selection; per-structure hide state is retained until reset.
- Reset systems restores the skin-only default, clears selection/per-structure hiding and resets the camera. It does not request the whole library. Cached hidden models remain available until leaving the current workspace session; changing model/view or restarting the viewer disposes that session.
- Downloads and parsing run on demand, one asset at a time. Enabled systems are reevaluated between requests, so unneeded queued assets are skipped. Hiding/showing already loaded systems does not refetch. Bundles retain their original registration and are not independently centered.
- A failed system asset leaves successfully loaded components usable, reports the missing source, and offers Retry unavailable models. Retry preserves successful models and requests only missing/failed enabled assets. An empty selection reports No systems visible. Systems without assets are disabled and labeled unavailable by the same coverage-driven controls.
- Combined body retains the existing four layer controls and explicitly loads all fourteen bundles. Individual model review remains available under the same view selector and `/asset-review`.

## Membership and references

`system-definitions.json` records the exact publisher compound groups and explicit supplementary concept associations. `generate-anatomy-data.mjs` reads the retained tables under `docs/modules/01-anatomical-assets/evidence/subsets-v2/`, intersects them with actual loaded mesh identities in the same ISA/PART-OF namespace, and emits mesh-level memberships and a reproducible coverage index. No substring/name guessing or invented parentage is used.

Bone-organ (`FMA5018`) and muscle-organ (`FMA5022`) ISA sets supply the skeletal/muscular previews. PART-OF system compounds supply nervous (`FMA7157`), cardiovascular (`FMA7161`), respiratory (`FMA7158`), alimentary (`FMA7152`), urinary (`FMA7159`) and genital (`FMA7160`) membership. The publisher includes some organ vessels in multiple compounds; the UI identifies these as source groupings, not a claim that every component performs that system's principal physiological function.

Pancreas (`FMA7198`), spleen (`FMA7196`) and skin (`FMA7163`) supply explicit, referenced endocrine, lymphatic/immune and integumentary associations. Pancreatic ducts are not automatically assigned an endocrine role from their organ bundle. Record-level memberships combine source-supported associations; scene visibility uses the precise mesh binding.

Short system explanations and these supplementary organ associations are referenced to [OpenStax Anatomy and Physiology 2e, §1.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-2-structural-organization-of-the-human-body). Publisher table semantics are documented in the [BodyParts3D README](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html). Both were checked on 2026-12-20. No textbook figures or copied passages were imported; publication/content rights review remains open.

## Supplementary prostate derivative

The retained PART-OF archive already contained `FJ3139`, publisher concept `FMA9600` (Prostate), listed under genital-system compound `FMA7160`. `scripts/prepare-prostate.py` prepared a separately retained GLB in Blender with source normals, millimeters-to-meters conversion and standard glTF axis conversion. No recentering, decimation, anatomical repair or new shape was introduced. Unavailable source appearance is represented by the same documented neutral fallback material.

The browser derivative is 8,652 bytes, preserving 223 source positions and 442 triangles. World-space point error is below 1e-6 m; checks also verify source/archive identity and all existing thirteen asset fingerprints. Source/provenance is retained in `third-party/bodyparts3d/prepared/systems-v4/` and served as `/models/bodyparts3d/PROSTATE-PROVENANCE.json`. Existing archives, source meshes and earlier prepared artifacts remain intact. The original thirteen compressed GLBs retain their previous fingerprints.

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Existing source/license attribution remains in the viewer, GLBs and provenance. This derivative is a limited source preview; specialist reproductive anatomy and placement/intersection acceptance remain pending.

## Validation and acceptance

See [validation evidence](VALIDATION.md). TypeScript, the production build, full data/system checks, fourteen-asset compression comparisons and Chromium interaction suites passed locally. Both anatomy-data and system validation run before production builds.

Completion of the engineering interactions does not close qualified anatomy/content/rights review, eight unresolved identities, wider anatomical coverage, actual screen-reader and physical touch/device qualification, cross-browser acceptance, sustained performance budgets or production deployment. None is represented as approved. Dissection planes, organ cutaways, microscopic models and learning exercises remain Modules 05 onward.

## Whole-body colouration and lighting — 2026-12-20

Module 04 owns illustrative colouration in `src/data/anatomy/appearance.ts` and the explanatory colour key in the shared explorer. Skin is warm tan, bones ivory, muscles muted red, brain ochre, respiratory components dusty pink, liver russet, stomach peach, kidneys burgundy, spleen violet, pancreas amber and prostate sage. Unresolved identities remain neutral grey. These are educational conventions, not recovered original MTL appearance or measured tissue colours. Colours stay stable across systems, combined mode and individual review, including meshes shared between systems.

`generate-appearance.mjs` derives 94 arterial/venous concept overrides from the retained publisher ISA element table: artery `FMA50720`, vein `FMA50723`. A concept qualifies only when its nonempty ISA element set lies wholly within one group, with ambiguous classification rejected. Actual meshes resolve through their stable FMA concept IDs; FJ identifiers are never transferred between ISA and PART-OF namespaces. This avoids treating broad overlapping cardiovascular compound membership as vessel identity. Concepts without a confirmed override retain their bundle colour. The generated `appearance-overrides.json` is checked by `npm run verify:appearance`, also a production prebuild gate.

Appearance is applied to viewer-owned cloned materials; source GLBs, geometry, normals, registration, manifests, source memberships, attribution and asset fingerprints are unchanged. Matte surfaces use roughness 0.72 and zero metalness. Mint selection temporarily replaces the base colour and deselection restores it. A restrained ambient/hemisphere light plus warm key, cool fill and rear light reveal shape from either side without adding shadow maps, textures, postprocessing or dependencies. Rendering remains on demand with the existing pixel-ratio cap and progressive loading.

The collapsible **Illustrative colour key** supplies text labels alongside swatches and explains the colour conventions. Specialist appearance/anatomical review and real-device performance acceptance remain open; this continuation does not resolve missing anatomical coverage or create prepared dissection surfaces. See [validation](VALIDATION.md) for executed checks.

## Core body continuation

Full-library discovery and related/system navigation now select, reveal and focus supported targets without loading the whole library initially. Module 03 supplies expanded referenced drafts and model overviews. Current audit and browser/device evidence are linked in the core delivery record above. Existing partial coverage and qualified anatomical acceptance gates remain open.

## Progressive anatomy batching — 2026-12-20

The shared asset scene now converts each successfully decoded/validated GLB into one `AnatomyBatch` (`src/anatomy-engine/batching/anatomy-batch.ts`). It follows the first reference repository's merged-geometry/GPU-state approach while retaining this application's Next.js/R3F integration and on-demand queue. No reference-repository code or assets were imported and no dependency was added.

Each component keeps a stable source selection record, source-backed colour and a triangle range in the merged buffers. Registered transforms are baked into positions and normals without recentering; aliases are excluded before batching. One float RGBA texture per asset stores each component's linear base colour and hidden/visible/selected state. A compact integer vertex attribute identifies its texture slot. The matte material and existing lighting remain intact; mint selection replaces only that component's base colour. Hidden components are clipped before rasterization and rejected in the fragment shader; an entirely hidden batch is removed from rendering. Individual hidden components still incur vertex processing when other members of their batch remain visible.

One off-scene CPU picker per component shares the merged position/normal/index attributes and limits ray tests to that component's triangle range and precomputed bounds. Only visible components can produce hits. Hits identify the rendered batch plus a component slot, allowing R3F to bubble events to the shared selection handler and resolve the original anatomical record. Focus/fit uses visible component bounds instead of the full batch. The source meshes do not remain in the render tree or retain duplicate picking buffers.

Skin-first initial loading, enabled-system asset selection, sequential transfer, per-asset progress, cached system toggles, partial-failure retry, stale-response handling and the existing camera/store API remain in place. Each arriving asset creates its own batch without rebuilding already loaded assets. Decoded source geometries/materials are disposed after conversion; batch geometry, CPU picker wrappers, materials and state textures are disposed once on session exit. Unsupported textured, transparent, multi-material, skinned or morphing assets fail explicitly rather than silently losing their appearance; they need a separate rendering path before future integration.

**Engineering validation:** all 1,016 canonical components fit into 14 render batches, retaining 3,551,602 canonical triangles. The local source-comparison test observed zero world-position error and maximum normal component error below 3e-8 from Float32 rounding after normalization. Synthetic and actual-source CPU rays, hidden picking, colour/selection state, shared buffers and idempotent disposal pass. Positions/normals are not decimated or quantized; the on-disk GLBs, metadata and source fingerprints are unchanged.

**Local browser/GPU validation passed:** native Chrome on Apple M1/ANGLE Metal and Chromium/SwiftShader both measured 14 draws per frame with all systems, 13 without skin, 12 without skin and muscles, and zero idle draws over 500 ms. Earlier batches rendered at 13 draws/frame while the final system-driven asset request was deliberately held. Actual canvas selection, visible highlighting, exact palette restoration, hidden-part picking exclusion and GPU resource cleanup passed. The full system/combined and isolated-model browser suites passed against a stable isolated production build. See [validation and retained evidence](VALIDATION.md#browser-and-gpu-acceptance-continuation--2026-12-20) for renderer versions, context recovery and test scope.

CPU geometry/state allocations remain 81,023,052 source bytes versus 100,113,048 merged bytes (about 19.1 MB / 23.6% extra), mainly from merged indices and per-vertex component identity. These are array byte counts, not GPU/process/peak memory; input and output briefly coexist during conversion. Actual sustained frame rates, peak driver/process memory, lower-powered devices and wider browser qualification remain open. The measured submission counts do not establish an FPS improvement.
## Richer material appearance — 2026-12-20

The shared viewer now adapts Anatomy Atelier’s richer colour direction to our existing BodyParts3D meshes. Deep crimson, rose, coral and blue-violet replace flatter heart/vessel colours; the brain uses pink-beige with pale cerebral white matter and a muted-rose cerebellum. Exact concept IDs retained in the heart/brain manifests supply these display distinctions. Cavity meshes use a separate slate-blue space-overlay colour, including the existing ventricular spaces that occupy much of the heart preview; no missing ventricular wall is created or implied. Unresolved identities remain grey. The colour key explains the illustrative appearance.

Each palette entry now carries roughness (0.44–0.72). The merged standard material reads this from a second row in the existing per-asset state texture, preserving component selection and visibility with no new vertex attributes or draw calls. A locally generated RoomEnvironment supplies low-intensity broad highlights; warm key/rear lights and a cooler fill preserve depth and legibility on the existing dark background. The environment is owned by the shared asset viewer, retained across model switches and disposed on exit. Source GLBs, normals, transforms, identities, source system memberships and prepared geometry remain intact; microscopic diagrams keep their existing schematic treatment.

This is an original palette/material implementation inspired by the reference’s visual direction. No reference code, textures, models or dependencies are imported. It cannot reproduce the reference’s textured organ detail using our differently prepared meshes, and does not establish natural tissue appearance or specialist acceptance.

## Illustrative surface texture and shading continuation

The current material treatment adds original, UV-free surface grain for colour, roughness and normal variation, with mipmaps that soften detail at distance. Existing mesh curvature shades creases and ridges; physical materials provide restrained clearcoat and broad highlights. A per-component profile controls texture strength. Source cavity-space overlays and unresolved identities opt out, and selection remains legible without the grain. The source positions, normals, indices, component identities and prepared geometry are unchanged. Surface grain is expressly illustrative rather than scanned or medically validated tissue detail.

One shared 64³ RGBA volume replaces repeated procedural fragment-noise evaluation. It uses a 1 MiB base pixel cache, with GPU mip levels generated by Three.js; its reference-counted texture is released after the final batch exits. Prepared windows and their remaining surfaces sample the same registered coordinates. No external model, texture, dependency, anatomical landmark or vessel pattern was imported. These material changes cannot supply the finer anatomy absent from our source geometry.
