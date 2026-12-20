# Virtual dissection — plan

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Implementation sequence

1. Inventory reviewed asset layers and supported cutaways before designing interactions.
2. Define meaningful reveal operations for the first prepared body or organ asset.
3. Connect hide/show, selection highlight, restore and reset controls to those layers.
4. Add internal-structure information using module 03 records.
5. Verify every reveal preserves understandable anatomical relationships and can be reversed.

## Verification

- A learner reveals meaningful underlying structures on prepared assets.
- Visible cutaways and internal labels match the asset and reviewed records.
- Every removal can be restored and reset without losing the exploration session.

Record the changed assets/content, checks performed, results and unresolved limitations in this module’s README when work is delivered. Mark todos complete only with supporting implementation or review evidence.

## Delivery decision — 2026-12-20

The source library has no accepted tissue-plane asset. Prepare a separate geometric atrial-window preview from the existing licensed heart surfaces, retaining the original GLB and source concept IDs. Partition actual triangles into two removable window pieces and two complementary remnants; do not invent cut-face tissue or silently replace missing anatomy. Keep cavity-volume overlays distinct from tissue and hidden initially.

The derivative is an engineering preview pending qualified review, not a certified surgical plane or medical teaching asset. Reproducibility, source geometry conservation and actual rays through the windows provide technical evidence; they cannot establish anatomical correctness. See [delivery](README.md) and [validation](VALIDATION.md).
