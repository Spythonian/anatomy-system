# Organ exploration

Module 05 now provides an engineering heart exploration preview in the existing workspace. Open **Explore heart**, or select a heart component through body-system navigation, search or canvas picking and choose **Explore this organ**.

## Delivered scope

- Reusable organ registration, entry and return flow; the first registered organ is the heart.
- On-demand loading of the existing 1,677,244-byte Meshopt BodyParts3D heart GLB and its validated anatomical manifest: 83 source meshes representing 40 concepts.
- Four numbered, optional locators linked to stable source IDs: left/right atrial walls and left/right ventricular cavities. All 83 components retain selection, focus and hide/show through the shared viewer and source list.
- Keyboard-operable named alternatives to the canvas locators. Featured-part text remains accessible during loading or graphics failure; its pending selection resolves when geometry arrives.
- Heart overview and four original, referenced educational drafts use the shared information panel. Related structures and system links navigate in the same workspace.
- **Return to body** restores model/system mode, enabled systems, active system, hidden layers, hidden meshes, selection, and the camera position/target/clipping/distance limits. Body and organ list filters remain separate.
- **Organ overview** fits the visible organ; **Restore organ** restores hidden parts without discarding the saved body context. Failed loading uses the existing retry control. Leaving the organ aborts outstanding requests and disposes its render batches.

## Assets, content and acceptance

No new geometry or external dependency was added. The organ view reuses the licensed, registered heart bundle; it does **not** introduce a new higher-resolution asset or prepared cutaway. BodyParts3D attribution and provenance remain visible. See [asset register](../01-anatomical-assets/ASSET-REGISTER.md) and [published provenance](/models/bodyparts3d/PROVENANCE.json).

The publisher provides the source component identities. The four locator positions are computed from component bounds, can include internal spaces, and are navigation aids rather than reviewed anatomical landmarks. They can overlap at some angles; named controls remain available. Cavity meshes represent spaces, not independent tissues. Source mesh hiding is not virtual dissection.

The new summaries reference [OpenStax 19.1 — Heart Anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy), consulted 2026-12-20, and [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html). No disease, clinical-management or complete blood-supply lesson is claimed. Most components still have publisher identity only.

**Specialist anatomical/content/locator review, publication acceptance, assistive-technology review and physical-device qualification remain open.** This is a working implementation preview, not a medically accepted module. No prepared dissection or microscopic work is included.

## Verification

`npm run verify:organs` checks actual asset/manifest availability, featured identities and references, selected-component organ registration, deferred text selection, entry, repeated entry, part reveal/focus, label preference, reset, retry, body/camera checkpoint restoration and exit through related system links. Run alongside `npm run typecheck` and `npm run build`.

See [validation](VALIDATION.md) for local browser checks and their limits.

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)
