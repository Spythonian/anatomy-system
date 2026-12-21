# Lossless model delivery

The shipped GLBs already use lossless Meshopt compression. A local trial of
Meshopt attribute encoding at level 3 (version 0, preserving EXT compatibility)
did not improve the muscle payload. Model geometry, normals, indices, materials,
identifiers and source/provenance files remain unchanged.

Model requests now pass through a Next.js rewrite to a streaming Node API that
negotiates Brotli or gzip. Browsers decompress HTTP responses automatically before
the existing GLTFLoader receives them. Unsupported encodings fall back to the
original bytes. ETag revalidation avoids retransferring unchanged cached models.
No compressed copies or dependencies are added.

The application continues using App Router. This binary endpoint uses Next's Node
API response in `src/pages/api/models/[file].ts`: the installed Next.js App Router
response adapter strips Content-Encoding from responses, which makes it unsuitable
for this pre-encoded stream. Do not move this endpoint to an App Router Response
without verifying encoded HTTP headers and body together.

Measured locally on 2026-12-20, Brotli quality 6 with the input size supplied:

| Models | Original | HTTP transfer |
| --- | ---: | ---: |
| All 15 GLBs, including prepared heart dissection | 56.94 MiB | 47.26 MiB |
| Muscles | 34.30 MiB | 27.70 MiB |
| Skeleton | 7.11 MiB | 6.23 MiB |
| Skin | 2.61 MiB | 2.39 MiB |

Combined savings: 17%, or 9.68 MiB when all models are downloaded. Metadata is
excluded from these totals. On-demand model loading remains in place.

This improves transfer size, with server CPU spent compressing each uncached
response. Local model storage, browser decoded geometry and GPU memory stay the
same. A production CDN can cache encoded variants using `Vary: Accept-Encoding`;
this change has not been deployed or load tested. Hosting must run Next.js with
Node API support and include `public/models/bodyparts3d`; a static export will
need equivalent compression configured at its web server. Restart existing local
previews to load the new rewrite.

With the app running, validate using:

```sh
MODEL_TEST_URL=http://127.0.0.1:3210 npm run verify:model-delivery
MODEL_TEST_URL=http://127.0.0.1:3210 npm run verify:model-delivery-browser
```

The HTTP check decompresses all 15 models and compares every byte with the
original. It also covers gzip, identity, encoding preferences, rejection of
unsupported encodings, missing models and ETag revalidation. The focused browser
check covers all 14 whole-body assets, initial on-demand loading, structure
selection and reset. The older `verify:browser` suite currently stops on an
outdated expectation for eleven visible “Partial preview” labels; this is
independent of model compression.
