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
