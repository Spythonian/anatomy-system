# Multi-region / landmark-proxy alignment assessment

**Decision: do not integrate the five lobe surfaces under the tested transforms.** Multiple-region registration was performed, but a suitable combined-body fit was not established. Runtime meshes, identities and attribution remain unchanged.

## Landmarks and fitting

Eleven reproducible geometric region centroids were paired across the releases: superior/inferior tracheal ends; the bronchial tree's superior inlet and right/left lateral extents; and right/left diaphragm superior caps, lateral rims and anterior rims. Anatomical side follows the established source coordinate convention. These are **geometric proxies**, not expert-annotated homologous points such as confirmed carina or hilar insertions. Differences in mesh coverage can move a centroid without a corresponding anatomical displacement.

All regions are listed with coordinates and contributing vertex counts in [alignment.json](alignment.json). Each organ group receives equal total weight so the six diaphragm proxies do not overwhelm the trachea. Weighted Kabsch fits a rigid transform, followed by a separate uniform-similarity fit. No reflection, shear, per-lobe displacement, nonuniform scaling, or anatomical deformation is applied. The similarity scale is **0.961379**. Transform values are retained only as diagnostics; no accepted derivative was exported.

Before executing the fits, the script set a conservative engineering screen of maximum proxy residual <=5 mm and bidirectional sampled surface p95 <=5 mm, with permitted uniform scale between 0.9 and 1.1. These are project screening choices, **not a validated clinical accuracy standard**. Passing them alone would not establish anatomical suitability.

## Validation and results

Surface validation samples exclude every vertex used to calculate the centroid proxies. Samples are deterministic, up to 2,000 vertices per region per direction. They remain samples from the same source meshes, not independent patient data. Distances are nearest-vertex distances, not exact point-to-triangle distances or established anatomical correspondence errors. The bronchial comparison includes existing main bronchi and distal tree components. This differs from the earlier trachea-only experiment's sampling and coverage, so the table below uses a rerun of all three methods with the same procedure.

| Fit | Max proxy residual | Trachea p95 | Bronchial tree p95 | Diaphragm p95 |
|---|---:|---:|---:|---:|
| Prior trachea-only transform | 51.31 mm | 3.76 mm | 27.89 mm | 22.73 mm |
| Balanced multi-region rigid | 37.36 mm | 9.45 mm | 22.38 mm | 17.26 mm |
| Balanced multi-region uniform similarity | 37.98 mm | 8.82 mm | 23.25 mm | 16.43 mm |

Surface columns report candidate → existing p95. Reverse-direction metrics and full residuals are in the JSON. None passes the screen. Multi-region fitting improves diaphragm agreement but worsens the tracheal agreement and leaves substantial bronchial discrepancies. This is evidence against these fitted placements, not proof that a better registration is mathematically impossible.

## Three.js relationship checks and native control

`scripts/verify-lung-diaphragm-fit.mjs` casts vertical Three.js rays against the unchanged diaphragm, testing sampled vertices in the lower 30% of each fitted lobe, excluding the medial 20 mm strip. This detects vertices below the topmost diaphragm intersection within its XY footprint. It is a coarse screening proxy, not a signed tissue-volume penetration test.

The balanced rigid result flags 54/92 tested footprint samples of the right lower lobe and 61/110 of the left lower lobe more than 5 mm below that top surface. However, the **native Release 3 control also flags 65/88 and 48/96 samples**, respectively, with maxima around 42 and 36 mm. The control demonstrates that this proxy is not an independently reliable anatomical pass/fail measure for these atlas surfaces. It must not be used to claim clinical penetration depths or to drive artificial surface deformation. See [diaphragm-rays.json](diaphragm-rays.json).

The Three.js inspector shows candidate lobes, unchanged current proximal airways and diaphragm, red transformed-source proxies, green target proxies, and residual lines. It supports switching among the three fits, raw/fitted comparison, orbit/zoom and front/back/side views. The visualization provides a review aid, not medical validation. Expected airway and diaphragmatic relationships were checked against [OpenStax lung anatomy](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs).

![Multi-region rigid front view](../../../../output/lung-multilandmark-front.png)

![Uniform similarity side view](../../../../output/lung-multilandmark-side.png)

## Preservation, reproduction and next qualification

[Preservation check](preservation.json) confirms all **38 baseline runtime meshes, manifests, identity-index and attribution files remain SHA-256 identical**. Source lobe OBJ meshes and their original anatomy/name/license records are retained unchanged. No runtime integration or completeness change occurred. No application build was needed because application code/data was not edited.

Reproduce measurements with `python3 scripts/align-lungs-multilandmark.py` (NumPy), then `node scripts/verify-lung-diaphragm-fit.mjs` (existing Three.js). The standalone inspector source is `scripts/lung-multilandmark-inspector.html`, copied to `output/lung-multilandmark.html` and served from the project root. [Open live local comparison](http://127.0.0.1:3280/output/lung-multilandmark.html).

Browser checks loaded 123,002 triangles, exercised both multi-region modes, front/side views and raw/fitted switching, and produced no reported rendering errors. Source/target markers and surfaces were visually inspected. The rendering shows proximal airways; the numerical airway check covers the fuller bronchial set as described above.

To advance integration, obtain vetted corresponding anatomical landmarks across releases and an anatomical review of each lobe's hilum, fissures and diaphragmatic boundary. Reassess the fitting objective using those correspondences. The present geometric proxy experiment does not justify replacing those steps with arbitrary shape warping or declaring an accepted fit.
