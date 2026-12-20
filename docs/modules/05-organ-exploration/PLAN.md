# Organ exploration — plan

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Implementation sequence

1. Choose one organ based on licensed asset availability and review readiness.
2. Connect whole-body selection to a lazily loaded detailed organ model.
3. Add reviewed hotspots and labels tied to shared IDs.
4. Populate overview, location, anatomy, functions, blood supply, related structures and common diseases only when referenced and applicable.
5. Provide a predictable return to the whole body and restore its camera and visibility context.

## Verification

- A user selects an organ, inspects its detailed model and identifies supported parts.
- Hotspots and navigation update the same information panel.
- Returning to the body preserves a usable exploration context.

Record the changed assets/content, checks performed, results and unresolved limitations in this module’s README when work is delivered. Mark todos complete only with supporting implementation or review evidence.

## Delivery decision — 2026-12-20

Use the existing licensed, multi-component BodyParts3D heart bundle as the first organ preview. It supplies named source parts without introducing unreviewed replacement geometry. The new workflow isolates and inspects this bundle; it does not claim increased resolution or a certified cutaway. Four component-bound locators are explicitly draft navigation aids. Their specialist review remains open.

Implementation and local checks are recorded in [README](README.md) and [validation](VALIDATION.md). Referenced drafts accompany the supported parts. Broader clinical and disease lessons await appropriate content preparation and review.
