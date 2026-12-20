# Architecture and development status

Next.js App Router and TypeScript host a single exploration environment. Tailwind handles the styling pipeline; a small shadcn-style button primitive uses class-variance-authority and tailwind-merge. React Three Fiber and Drei handle rendering and orbit controls. Zustand holds shared selection, visibility and camera commands. Search remains local React state.

3D code lives in `src/anatomy-engine`, interface code in `src/features/body-explorer`, and fixture metadata in `src/data`. The renderer is loaded client-side on demand. No backend, authentication or database is needed.

The main page and `/asset-review` share the explorer and the existing asset-review Zustand store. The main page selects `combined`; the review page selects `skin`. Combined mode loads all 13 BodyParts3D subsets sequentially into one scene root, preserving exported transforms without centering or scaling individual subsets. Skin renders as soon as ready. Later subsets do not reset the camera. Isolated views still load just one subset.

Each mesh keeps a validated manifest mapping and one display layer: skin, muscles, skeleton or organs. These are visibility controls, not new scientific parent relationships. Shared mesh IDs and declared aliases are suppressed. Layer switches and individual mesh visibility are applied together, preserving source materials and camera position; a hidden layer clears selection. The navigation lists structures in enabled layers. Restore resets both visibility levels. Pending layers respect toggles set before loading completes.

One effect owns each assembly: switching modes aborts fetches, rejects stale parse results and disposes all owned geometry/materials. Failures retain a reported partial assembly until retry reloads the current mode. Loading and error states are shared with the interface. Demand rendering and capped pixel ratio remain in use; the full muscle set and combined draw count still require physical-device qualification.

Specialist anatomical review, combined spatial/intersection acceptance, unresolved source muscle identities, lung coverage and prepared dissection remain open. No geometry is generated to fill missing structures. The old procedural fixture remains in source but is not used by either page.

## Delivery phases

The [module index](modules/README.md) follows the latest requested five-phase plan:

1. 3D foundation and verified full-body asset.
2. Anatomical systems.
3. Organ exploration and prepared virtual dissection.
4. Tissues, cells and organelles.
5. Learning resources.

Each module has its own README, PLAN and TODO. Modules share one viewer, data model and interface; these are delivery boundaries, not independent applications. This sequence combines the original brief’s separate organ and dissection phases. Accurate basic information is required alongside earlier assets.

Production builds explicitly use Next.js Webpack because Turbopack's CSS worker encountered local port-binding restrictions in this execution environment. Development retains the default Turbopack server. Agent rule generation is disabled so Next.js preserves the supplied AGENTS.md unchanged.

## Anatomical record foundation

The shared anatomical explorer consumes one mesh manifest per requested subset from `public/data/anatomy`. `src/data/anatomy` defines typed records, cited pilot content, validation and source-ID resolution. GLTFLoader may sanitize node labels; retained source identifiers resolve identity. Source collection membership is not interpreted as anatomical parentage. `prebuild` verifies generated metadata, references, relationships, asset existence and actual loader mappings. Publication and specialist acceptance remain pending; source-only records do not carry invented educational explanations.

## Body systems

`src/data/anatomy/system-definitions.json` records eleven source system definitions and `system-coverage.json` is generated from exact source-table/mesh intersections. Anatomical manifests now carry per-mesh `systemIds`; concept records retain the union of source-supported memberships. The main workspace defaults to skin-only systems mode. A session retains requested asset groups, adds newly enabled groups progressively, retries failed enabled sources without rebuilding successes, and disposes groups on session exit. Visibility combines system membership with independent mesh hiding; legacy combined layers remain a separate view. No geometry is independently recentered. See Module 04 for qualified acceptance and coverage limits.

## Illustrative anatomy appearance

Module 04 owns `src/data/anatomy/appearance.ts`, generated source-backed artery/vein concept overrides, and the viewer colour key. Runtime palette entries include tissue-inspired colours and per-component roughness. Exact retained heart/brain concept IDs distinguish atrial walls, valve leaflets, cerebral white matter, cerebellum and cavity-space overlays; these are display conventions, not recovered tissue appearance. Source GLBs and anatomical memberships remain intact. `verify:appearance` checks the retained ISA-derived vascular mappings during prebuild.

`anatomical-lighting.tsx` supplies warm key/rear and cool fill lights, restrained ambient illumination, and a locally generated, low-intensity RoomEnvironment for broad highlights. The environment is generated once per viewer, retained across asset switches and disposed/restored on exit. There are no remote textures, shadow maps, postprocessing or continuous lighting passes. Microscopic diagrams keep their separate schematic appearance.

## Progressive batch renderer (Module 04)

`asset-scene.tsx` converts each validated arriving asset into one `AnatomyBatch`. This supersedes per-source-mesh rendering described earlier. A compact component-index attribute and per-asset floating-point state texture retain palette, individual visibility and mint selection without geometry rebuilding. The first texture row holds linear RGB and hidden/visible/selected state; a second row holds roughness. Both are sampled in the vertex shader and passed to the standard material, retaining one draw per arriving asset and the existing vertex buffers. Selection leaves roughness intact. Off-scene CPU pickers share the merged attributes/indices and restrict ray tests by source component bounds/ranges. R3F intersections return the batch and component slot, resolving the original selection record. Camera focus uses component bounds. Source geometry/materials are disposed after conversion and batch-owned resources on scene-session exit. The loading queue, stores, source GLBs and manifests remain unchanged. See Module 04 validation for measured counts, memory cost and the remaining sustained-performance/device limits.


## Module 06 — Prepared derivatives

A dedicated dissection asset registry stays separate from the fourteen body-system assets, preserving system coverage and combined-body loading. The shared loader validates its own manifest, builds the same selection/visibility batch, and disposes it on exit. `prepare-heart-dissection.mjs` reproducibly partitions source triangles, retains their source concept IDs and emits a derivative GLB plus provenance. Its gate runs before builds.

The Zustand dissection checkpoint retains the parent organ/body context and camera. Layer changes use mesh identities, while information/related navigation uses existing anatomical IDs; split wall pieces share their source concept. Undo stores prior visibility, and reset restores the prepared defaults without leaving the session. Source cavity volumes remain optional overlays. See [Module 06](modules/06-virtual-dissection/README.md) for actual coverage and unaccepted anatomical boundaries.

## Module 07 microscopic preview

The heart navigation lazily opens the microscopic workspace. Referenced data and explicit relationships live in `src/data/anatomy/microscopic.ts`; `src/stores/microscopic.ts` holds only the active level, labels, camera command and originating camera pose. It leaves the heart/body store checkpoint intact. The existing viewer boundary and camera toolbar host a small on-demand procedural scene. Geometry is original schematic teaching material, visibly unreviewed and not to scale; no external microscopic assets are requested. Label textures are explicitly disposed. Further tissues and organelles require their own referenced, reviewed increments.

## Surface detail and depth

Anatomical batches use a shared, original 64³ RGBA volume texture. Its channels supply smooth colour mottling, fine roughness variation and micro-height for derivative-based normal perturbation without UV seams or source displacement. Registered coordinates keep prepared windows and remainders consistent. The generated pattern has no anatomical landmarks or vessel paths and is not scanned or measured tissue. Per-palette surface strength leaves cavity overlays and unresolved identities untextured. Selection bypasses the illustrative colour/normal variation.

The texture replaces repeated fragment-shader multi-octave noise calculations with two mipmapped volume samples. One 1 MiB CPU pixel cache survives model switches; batches reference-count the shared GPU texture, which is disposed on last release. Existing signed-byte mesh-curvature shading emphasizes available creases, while a restrained physical clearcoat gives broad highlights. No geometry detail, anatomical relationships or external textures are introduced. The local studio gradient interpolates in linear light and encodes to sRGB before upload; stronger directional contrast avoids flat ambient fill. TypeScript extension imports let the same material helper run in browser builds and Node verification.
