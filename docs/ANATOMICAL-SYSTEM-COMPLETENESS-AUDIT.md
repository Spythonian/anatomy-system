# Respiratory and urinary completeness audit

Date: 2026-12-20. Engineering/source audit, not specialist anatomical acceptance.

Follow-up: external nose skeleton and five lung-lobe component groups are now exposed. See [implementation and licensed asset candidates](RESPIRATORY-ASSET-CANDIDATES.md). Counts below document the initial audit checkpoint; the follow-up adds four cartilage identities and shares two existing nasal bones. Missing surfaces remain tracked.

## Findings and correction

The apparent incompleteness was real. System membership was generated only for the fourteen selected browser bundles, not every downloaded archive mesh. Respiratory selection used the two compound lung bundles (280 mesh fragments); urinary used only the two kidney bundles. The full retained ISA and PART-OF archives contain additional meshes that had never been assembled for browser use. This was not evidence of missing downloads or incorrect kidney membership.

Added two supplementary bundles through the existing source-hash → prepared GLB → lossless Meshopt → manifest pipeline: `respiratory-airways` (trachea, left main bronchus, right main bronchus proper) and `urinary-tract` (both ureters, bladder, source urethra). No replacement anatomy was created. Added physiological respiratory membership to existing diaphragm and external/internal/innermost intercostal identities; their muscular membership remains. Existing original GLBs remain byte-identical, checked by the system verifier against retained baseline hashes.

Current respiratory coverage: **82 unique anatomical identities / 287 mesh components** in four bundles. Current urinary coverage: **6 identities / 6 meshes** in three bundles. Numbers describe integrated assets, not anatomical completeness. Lung vessels contribute to the respiratory component count; it is not a count of airway structures.

## References and expected scope

Reviewed [OpenStax respiratory structures](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system), [lungs](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs), [breathing](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing), and [NIDDK urinary tract](https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works). These establish the expected upper/lower airways, gas-exchange structures, lung coverings, breathing muscles and six urinary structures. Archive identity is reported as publisher-mapped FMA, not independent validation of that mapping against a current FMA release.

## Respiratory inventory

“Absent” below means no exact named mesh identified in the retained 4.0 ISA/PART-OF mesh headers. It does not establish absence from every BodyParts3D release. Source compound definitions and partial components are considered separately.

| Expected structure/group | Retained source evidence | Before / correction / remaining gap |
|---|---|---|
| External nose | PART-OF FMA59515 has six components; nasal cartilages and nasal bones also have individual headers | Partial skeletal components exist; no integrated complete external nose surface. Review and assemble the six-component source group before seeking external assets. |
| Nasal cavity | Nasal bones/conchae/cartilages are present | No exact cavity mesh identified; skeletal components do not establish a cavity lining or navigable airspace. |
| Paranasal sinuses | No exact respiratory sinus mesh identified | Additional source search or assets required; coronary sinus is unrelated and excluded. |
| Pharynx | ISA pharyngeal constrictors and other pharyngeal muscle components exist | Complete pharynx absent as an integrated structure; do not substitute a muscle for the entire organ. |
| Larynx | No exact larynx mesh identified | Additional source investigation/assets required. |
| Trachea | PART-OF FJ2541 → FMA7394 | Downloaded but omitted; now assembled and mapped. |
| Right main bronchus | PART-OF FJ2539 → FMA68418, **right main bronchus proper** | Downloaded but omitted; now integrated with its exact publisher identity. Does not certify an entire right main bronchus composite. |
| Left main bronchus | PART-OF FJ2450 → FMA7396 | Downloaded but omitted; now integrated. |
| Bronchial branches | Multiple segmental bronchial tree FMA concepts, FJ2441–FJ2540 components | Already assembled in lung bundles; keep source fragment identities and deduplicate by canonical mesh identity. |
| Bronchioles | No explicit bronchiole header identified | A branching bronchial tree does not establish bronchiolar resolution; additional assets/review required. |
| Right lung | PART-OF FMA7309 compound, 156 members | All compound members assembled; members are bronchial/vascular components, no explicit enclosing lung surface identified. Source-group completeness is not organ completeness. |
| Left lung | PART-OF FMA7310 compound, 124 members | Same limitation as right lung. |
| Right superior/middle/inferior lobes | FMA7333 / FMA7383 / FMA7337 compound groups, 62 / 25 / 69 members | Components occur in right-lung bundle; no independent lobe surfaces/identities in renderer. Expose source-backed component grouping in a future step; surface anatomy needs further assets or evidence. |
| Left superior/inferior lobes | FMA7370 / FMA7371, 68 / 56 members | Components occur in left-lung bundle; same limitation. |
| Alveoli | No explicit alveolar mesh identified | Requires microscopic assets; do not infer from lung group name. |
| Pleura | Pulmopleural compartment groups exist; no explicit pleura tissue mesh identified | A compartment is not a pleural membrane. Further source investigation/assets required. |
| Diaphragm | FJ3131 → FMA13295 in existing muscle bundle | Previously muscular only; now shared muscular/respiratory identity and visibility. |
| Intercostal muscles | ISA FMA9756 / FMA9757 / FMA9758 in muscle bundle | Previously muscular only; now shared membership, without new mesh copies. |
| Accessory respiratory muscles | ISA sternocleidomastoids FJ1573/FJ1595 → FMA13409/FMA13408 present | Available under muscular coverage; accessory/forced-breathing associations remain a follow-up curated content task. This is not an exhaustive respiratory-muscle inventory. |

## Urinary verification

| Structure | PART-OF mesh | Publisher FMA | Result |
|---|---|---|---|
| Right kidney | FJ3147 | FMA7204 | Existing; urinary, excluded from respiratory |
| Left kidney | FJ3145 | FMA7205 | Existing; urinary, excluded from respiratory |
| Right ureter | FJ3146 | FMA15571 | Downloaded, previously omitted; integrated |
| Left ureter | FJ3144 | FMA15572 | Downloaded, previously omitted; integrated |
| Urinary bladder | FJ3149 | FMA15900 | Downloaded, previously omitted; integrated |
| Urethra | FJ3148 | FMA19667 | Downloaded, previously omitted; integrated |

This covers the requested six structures from one source body; it does not establish variant, sex-specific or microscopic completeness. System relations remain arrays. A shared structure retains one `bp3d:FMA…` identity; renderer deduplication retains tree-qualified mesh identity. ISA/PART-OF file IDs are never treated as interchangeable.

## Failure causes and rendering checks

- Archive mapping: frozen publisher tables and OBJ headers were inspected in both namespaces (2,234 ISA and 1,258 PART-OF mesh records). No incorrect FMA relabeling was needed for the seven integrated components.
- Downloading: all seven omitted meshes already existed; SHA-256 checks passed before preparation.
- Compound assembly: lung compound member counts match current bundles. The misleading assumption was that a compound labeled lung necessarily contains a lung surface. Full machine-readable component lists are retained separately.
- Membership/visibility: diaphragm/intercostals lacked respiratory association. Existing filtering correctly supports multiple memberships and canonical mesh deduplication. Kidneys were never added to respiratory.
- Loading: browser verification detected a new supplemental material compatibility problem; exporter corrected to the existing double-sided standard-material convention. Loading failure remains distinct from unavailable anatomy in the UI.
- Positioning: the seven added meshes preserve source coordinates using `(x,y,z) mm → (x,z,-y) m`, matching existing Blender glTF output. Source-coordinate error is below 1 micrometre; triangle counts and archive/source hashes verified. This proves retained registration, not anatomical acceptance.
- UI: selected systems show unique available, loaded and visible identity counts. Respiratory/urinary also show unavailable expected checklist entries, individually labeled “Missing asset.” Checklist entries include groups and are explicitly not an exhaustive total. Other systems say their expected inventory is unaudited.

## Reproduction and evidence

1. `python3 scripts/prepare-system-supplements.py`
2. `node scripts/prepare-browser-assets.mjs`
3. `node scripts/generate-anatomy-data.mjs`
4. `node scripts/verify-system-supplements.mjs`
5. `npm run build` and `npm run verify:compressed-assets`

Evidence: [source candidate inventory](anatomical-system-source-audit.json), [compound definitions](anatomical-system-compound-audit.json), [coordinate checks](anatomical-system-coordinate-validation.json), existing archive acquisitions/tables under `modules/01-anatomical-assets/evidence/subsets-v2`, and public `SYSTEM-SUPPLEMENTS-PROVENANCE.json`. Attribution and CC BY 4.0 links remain embedded in each new mesh and GLB. Existing licensing records are preserved.

Recommended next corrections: curate source-defined external nose assembly; expose lobe component collections with accurate labels; obtain/review true lung/lobe surfaces, upper airway and pleural anatomy; add microscopic respiratory assets separately. Review accessory muscle associations with anatomy content. Do not describe the respiratory system as complete until these explicitly tracked gaps and qualified review are resolved.

## Observed browser result

Verified the production build at local port 3277 using Playwright. Respiratory selection reported **82 available / 82 loaded / 82 visible**, with **15 unavailable expected checklist entries**. Urinary reported **6 / 6 / 6**, with zero missing entries in its six-item checklist. Both selected views rendered without browser errors. One existing Three.Clock deprecation warning remains. Screenshots: `output/respiratory-audit.png` and `output/urinary-audit.png` (local verification output). Rendering and UI counts do not constitute anatomical specialist approval. Whole-system live rendering was checked; individual click targets, tablet/mobile layouts and sustained performance were not exhaustively retested.
