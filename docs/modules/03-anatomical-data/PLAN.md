# Anatomical data and references — plan

[Plan](PLAN.md) · [Todo](TODO.md) · [Module index](../README.md)

## Implementation sequence

1. Define a small typed record for systems, organs, structures, tissues, cells and organelles.
2. Support multiple system memberships, parent IDs and explicit related-structure IDs.
3. Add reference and review metadata and an asset/mesh mapping.
4. Populate only records corresponding to integrated assets using credible scientific references.
5. Validate unique IDs, relationship targets and asset mappings before integration.

## Verification

- Every selectable anatomical mesh resolves to exactly the intended record.
- Scientific claims have traceable references and review status.
- Relationships support multiple memberships without invented parentage.

Record the changed assets/content, checks performed, results and unresolved limitations in this module’s README when work is delivered. Mark todos complete only with supporting implementation or review evidence.
