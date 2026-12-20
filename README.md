# Human Anatomy Explorer

Interactive 3D anatomy foundation and partial body-system previews, built from the project instructions in AGENTS.md.

## Run

Use Node.js 22 and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3210. Run `npm run typecheck` and `npm run build` to verify the source.

## Current scope

Current core work and acceptance are tracked in [Modules 01–04 delivery](docs/core-body/STATUS.md), with an [exact review handoff](docs/core-body/REVIEW-HANDOFF.md). The modules are not medically accepted or a complete anatomical atlas.

The main screen opens **Body systems** with only the BodyParts3D skin preview requested. Eleven system categories have partial, unreviewed source previews. Select a system to explore it alone, or use independent checkboxes to combine systems. Shared components remain visible while any owning system is enabled. Selection, search, per-structure hide/show, focus and visible-system framing share the same viewer. **Reset systems** restores the skin-only default and clears individually hidden structures.

**Combined body** remains available explicitly. It loads fourteen registered skin, skeleton, muscle and organ bundles progressively. **Body layers** independently controls Skin, Muscles, Skeleton and Internal organs. Hide Skin and Muscles to reveal available internal geometry; Restore all restores the combined layers and individually hidden meshes.

The model selector also retains individual subset views. The `/asset-review` route starts with the isolated skin model and shares the same viewer. Selection, source-backed information, focus, camera controls, progress and load retry are available. Shared mesh IDs and declared aliases are suppressed to avoid rendering duplicate representations; this is not an exhaustive surface-intersection check.

Attribution and provenance are retained in the interface and `public/models/bodyparts3d`. Specialist anatomical acceptance, combined placement/intersection review, eight muscle identities and lung surface coverage remain open. Existing airway/vascular lung models are shown without invented parenchymal envelopes. Visibility reveals available geometry; prepared tissue planes, organ cutaways and microscopic anatomy are not implemented.

The muscle bundle remains about 36 MB compressed, and the combined view has millions of triangles. Loading is sequential and rendering is on demand. Physical-device performance and memory qualification remain open.

## Browser verification

Start the app and run `npm run verify:browser` for all eleven system previews, on-demand caching, shared membership, partial retry, and combined-model loading, canvas changes through layer removal, per-mesh selection/visibility, restore, subset switching and mobile layout. Screenshots are saved in `output/playwright/combined-*.png`. `npm run verify:asset-review` runs the isolated-model/content/recovery suite. Run `npm run typecheck` and `npm run build` for source validation.

Local validation on 2026-12-20: production build/TypeScript and anatomical manifest checks passed. Both combined-body and isolated-model Chromium suites passed with no page errors. The combined suite checks all four layers with actual canvas changes, toggles made during loading, 1,016 unique selectable components, mesh visibility/focus, restore, no model refetch on layer changes, subset switching, desktop camera control placement and mobile overflow. The isolated suite also checks failed-fetch, corrupt-model and malformed-manifest retry. Combined muscle, skeleton/organ and organ-only screenshots were visually inspected. These checks do not establish specialist anatomical acceptance or physical-device performance.

## Module plans

See the [module index](docs/modules/README.md) for eight focused work packages, their individual README/PLAN/TODO files, the five-phase delivery order and the MVP release checklist. All modules contribute to the same exploration workspace.

## Engineering asset review

The unaccepted BodyParts3D review route is `/asset-review`. It shares the main explorer and uses lossless Meshopt derivatives, one subset at a time. See the [Module 01 continuation](docs/modules/01-anatomical-assets/OPTIMIZATION-AND-INTEGRATION.md) for passing local checks and pending browser/anatomical acceptance. Run `npm run verify:compressed-assets` for loader validation and `npm run verify:asset-review` against a running local server for the prepared browser checks.

## Module 02 continuation

The shared explorer camera toolbar now includes explicit zoom and rotation buttons, aspect-aware bounds framing and viewer retry after graphics loss. Asset loading reports progress and supports HTTP/parse-error recovery. See the [Module 02 delivery record](docs/modules/02-explorer-foundation/README.md) for validation and remaining anatomical/device gates. Run `npm run verify:camera` for the camera projection checks (Node 22).

## Module 03 continuation

The asset-review information panel now resolves meshes through typed source records and shows references, relationships, review status and available pilot descriptions. Metadata is loaded per selected subset. Run `npm run verify:anatomy-data` to verify all 14 manifests and GLTFLoader mappings; production builds run this automatically. See the [Module 03 delivery record](docs/modules/03-anatomical-data/README.md) for source coverage and remaining review gates.

## Module 04 — Body systems

The main view now opens with on-demand Body systems navigation. Explore any of eleven partial previews, combine systems with checkboxes, select/hide structures and reset to the skin-only default. Shared components remain visible while any owning system is enabled. Combined body and individual model views remain available. Reproductive coverage is a single source prostate component, not a complete system. All previews remain pending specialist review.

`npm run verify:systems` checks coverage, shared visibility and supplementary source registration; `npm run verify:browser` exercises all eleven previews and combined-body interactions. See the [Module 04 delivery record](docs/modules/04-body-systems/README.md) for actual coverage and remaining acceptance gates.

## Whole-body appearance

Module 04 now owns the illustrative palette and colour key. Runtime materials use a richer tissue-inspired palette, per-component surface roughness and soft studio highlights. They distinguish model groups, source-confirmed arteries/veins and exact heart/brain components, keep unresolved identities neutral, and preserve mint selection. Cavity-space overlays are blue rather than tissue-coloured. These illustrative materials do not reproduce specimen textures. Source GLBs and scientific memberships are unchanged. `npm run verify:appearance` checks reproducible publisher-table colour mappings and runs before builds. See [Module 04](docs/modules/04-body-systems/README.md) for implementation, conventions and [local validation](docs/modules/04-body-systems/VALIDATION.md).

## Core discovery and evidence

Search all available anatomy queries a generated 738-concept index without downloading every GLB. Selecting a result loads/reveals/focuses its actual model; related structures and system memberships navigate in the same workspace. Referenced text remains available while a supported target loads or graphics are unavailable. Eight mesh-backed draft explanations and five distinct model-level overviews retain explicit review and coverage limitations.

Run `npm run audit:assets` for fingerprints, finite/index/transform checks, bounds, triangle/geometry-buffer counts and exact zero-area findings across every current GLB. Run `node scripts/inspect-lung-candidate.mjs` for the acquired, unintegrated HRA candidate. The [core status](docs/core-body/STATUS.md) records current checks, measured lifecycle behavior and remaining specialist/device gates.

Browser scripts accept `EXPLORER_URL` and `ANATOMY_BROWSER=chromium|firefox|webkit` for a running local production preview. `EXPLORER_URL` must include `/asset-review` for the isolated suite.

# anatomy-system

## Progressive rendering batches

The shared viewer now converts each arriving anatomical asset into one merged render batch while retaining source component IDs, palette, visibility, selection and focus. `npm run verify:batching` compares all actual GLB geometry and CPU ray identities; `npm run verify:batching-browser` adds actual canvas picking, shader diagnostics and WebGL submission checks against a fresh running production build. Geometry checks pass (1,016 canonical components / 14 batches); browser performance acceptance is pending because the sandbox cannot launch Chromium and elevated approval review ran out of workspace credits. See [Module 04 validation](docs/modules/04-body-systems/VALIDATION.md) for the memory trade-off and exact qualification limits.
