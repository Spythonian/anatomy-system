# Module 03 — Anatomical data and references

**Current status, 2026-12-20:** typed identity/reference/discovery infrastructure implemented. Educational records remain drafts pending qualified scientific and publication review.

Delivered: fourteen reproducible lazy-loaded manifests, 738 unique source records, 1,018 raw bindings and 1,016 canonical selectable components with two retained aliases. Eight unresolved identities remain explicitly unresolved. Counts describe source identities and meshes, not complete anatomical coverage.

Stable concept IDs remain separate from mesh/representation IDs and bundle names. The schema supports names, optional descriptions/location/functions, multiple system memberships, explicit parents/related structures, references, simplifications and reviewer status. Unknown content stays absent. Source collection membership is never converted into anatomical parentage.

Eight mesh-backed educational drafts cover stomach, pancreas, pancreatic duct, skin, spleen, both kidneys and prostate. Eleven system summaries include explicit coverage limitations. Five separate model-level overviews cover heart, liver, brain and bilateral lungs; these are not applied to every constituent vessel, duct or region. OpenStax references were checked and linked; concise original summaries do not import textbook illustrations or passages. All reviews remain pending.

The generated discovery index covers all 738 source concepts. Search supports names, multiple words and stable IDs across unloaded assets; results load/select/reveal/focus the actual target. Parent, related-structure and system references are navigable when supported.

`npm run generate:anatomy-data` regenerates manifests, coverage and discovery metadata from actual prepared assets and retained source tables. `npm run verify:anatomy-data` checks reproducibility, references/relationships, all meshes through GLTFLoader, search targets, model overviews and malformed-data rejection. Validation runs before production builds. Content remains in `src/data/anatomy/content.ts`; presentation contains no anatomical descriptions.

Remaining: author and review the rest of the educational atlas; resolve ambiguous identities; review source memberships, scientific claims, rights and publication scope. A source-only identity registry is not a finished atlas.

[Core delivery record](../../core-body/STATUS.md) · [Review handoff](../../core-body/REVIEW-HANDOFF.md) · [TODO](TODO.md) · [Module index](../README.md)
