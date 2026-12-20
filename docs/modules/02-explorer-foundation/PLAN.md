# Explorer foundation — plan

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Implementation sequence

1. Retain the existing shell and camera/selection controls.
2. Integrate the first verified full-body asset from module 01 using identifiers from module 03.
3. Add explicit zoom and rotation controls alongside current gestures and camera presets; connect visibility and later dissection actions to the same toolbar.
4. Check keyboard, screen-reader, tablet, touch and small-screen behavior.
5. Measure frame time, memory and load time on agreed target devices; document budgets and optimize measured bottlenecks.

## Verification

- A visitor sees a complete human body and can rotate, zoom, select and reset without instructions.
- Selection works through both the canvas and navigation.
- Loading and renderer failures preserve usable navigation and clear recovery actions.

Record the changed assets/content, checks performed, results and unresolved limitations in this module’s README when work is delivered. Mark todos complete only with supporting implementation or review evidence.

## First delivered slice — 2026-12-20

Added accessible zoom and rotation actions to the existing asset-review toolbar. A focused camera utility handles presets, selected-structure focus, bounded incremental actions and framing based on viewport aspect ratio. Resize triggers framing rather than replaying the last incremental action. The utility does not alter anatomical source geometry.

Fourteen numerical camera tests and TypeScript checks passed. Browser/touch verification is not inferred from those tests.

## Next coherent slice

Add explicit download/decode progress and test canceled/stale loads, failed/corrupt models and retry in the existing loader. Then verify keyboard and screen-reader flows, narrow/tablet/touch layouts, repeated-switch disposal and measured device performance. Promote a reviewed full-body experience only after Module 01/03 acceptance; do not add a backend, additional application or dissection simulation to work around those gates.
