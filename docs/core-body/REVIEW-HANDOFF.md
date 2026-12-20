# Core body: review handoff

Modules 01–04 share one explorer. Technical implementation and educational acceptance are tracked separately. No specialist approval has been recorded.

## Exact artifacts

Use `evidence/asset-audit.json` for all 14 browser GLB SHA-256 fingerprints, registered bounds, per-mesh IDs, triangle counts, decoded geometry-buffer measurements and exact zero-area face findings. `public/models/bodyparts3d/PROVENANCE.json` retains source and derivative history. The unchanged source archives and editable preparations remain in `third-party/bodyparts3d`.

The current library has 738 unique source concepts, 1,018 raw mesh bindings, two suppressed aliases and 1,016 canonical selectable components. These are identity counts, not evidence of complete anatomy. All eleven systems have partial, explicitly limited previews.

## Decisions needed from an anatomy reviewer

| Finding | Exact evidence | Required decision |
| --- | --- | --- |
| Eight unidentified muscle components | `../modules/01-anatomical-assets/evidence/completion-v3/muscle-identity-audit.json` | Establish individual identity and laterality from qualified evidence. Group membership alone is insufficient. |
| Missing/unverified BodyParts3D lung outer envelopes | `../modules/01-anatomical-assets/SUBSET-ASSEMBLY.md` | Confirm source coverage and whether a supplementary source is suitable. |
| Supplementary HRA lung candidate | `evidence/lung-candidate-inspection.json`, `../../third-party/hra/lung-candidate/ACQUISITION.json` | Confirm creator credit and suitability, identify landmarks, and review any registration to the different BodyParts3D subject. The candidate is not in public assets or combined views. |
| Five exactly zero-area faces | `evidence/asset-audit.json`: `isa:FJ3199` (2), `partof:FJ2820` (3) | Decide whether to retain or repair in a separately versioned derivative; then rerun source/geometry checks. No source geometry was silently changed. |
| Whole-body alignment and intersections | All current fingerprints and registered bounds in `evidence/asset-audit.json` | Visually examine proportions, orientation, organ placement, muscle attachments, seams and intersections. Numeric validity is insufficient. |
| Partial system coverage | `../../src/data/anatomy/system-definitions.json` | Review memberships and prioritize coverage additions; a prostate alone is not a reproductive atlas, and a pancreas surface does not display endocrine islets. |
| Educational drafts | `../../src/data/anatomy/content.ts` | Review eight mesh-backed descriptions, eleven system summaries and five model-level overviews against their linked references. |

Record reviewer name, qualification, date, exact artifact fingerprints, reviewed scope, decision and required corrections. Approval applies only to that scope/version. No reviewer or sign-off may be inferred from automated checks.

## Device and learner acceptance

Use `evidence/browser-lifecycle.json` for measured local renderer details, idle draws and three repeated replacement cycles. Browser automation is not physical touch, assistive-technology or GPU-memory certification.

On each supported physical device, record browser/OS/GPU, viewport and pixel ratio, initial load and slow-network experience, peak memory, interaction/frame timing, context-loss recovery, tablet gestures and accessibility observations. Verify open → choose a system → select a structure → read its explanation → reveal/hide → restore without instructions.

Prepared tissue planes and organ cutaways belong to Module 06 and are not delivered or certified by these layer controls. Production deployment is not part of this local delivery.
