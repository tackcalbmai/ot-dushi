# Photo batch import

Only separately generated original ChatGPT photos. Human/assistant visual review is required before setting approved:true; the scripts cannot judge composition, visible text, or subject fidelity. Never add generated memes. Do not upscale originals.

1. Write manifest.json with batch, items: id, file (relative to manifest), action add/replace, approved, card metadata (RU/LV names and caption variants, section, category/categories, style, edition, collection, format, color, captionBox, keywords; invitationTags for design).
2. Run `python scripts/photo-batch/prepare.py manifest.json out` (Pillow required). It preserves source dimensions, rejects native short edge below 1000 px and likely near duplicates in the current batch, produces WebP, SHA-1 Git blob checksum, prepared.json and per-photo transfer files. Visual duplicates against existing gallery must be reviewed separately.
3. Run `node scripts/photo-batch/apply.cjs catalog.js out/prepared.json catalog.next.js`. It validates metadata, unique IDs and asset paths, enforces non-meme sections, updates catalog counts and distinguishes add/replace. Replacements retain card ID.
4. Copy WebP to paths in prepared.json, replace catalog.js, bump catalog cache version in index.html, update smoke-test expected counts and commit all together. For connector-only work, transfer base64 as Git blobs and verify SHA before creating the tree.
5. Confirm Production READY, validate public asset hashes and run tests/browser-smoke.cjs on the live deployment. No claim of successful generation until visual review and upload complete.

Every new or replacement photo must include `card.photoTags`: non-empty array of actual visible subjects from `topicKeys` exported by `search.js`. Tag the image, not its wish. Review visually before approving; update the bilingual topic lexicon for new motifs. Replacements must refresh the tags. Run `node tests/search.cjs` after applying.
