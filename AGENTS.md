# GPT_mic project notes

- Plain JavaScript Chrome extension (MV3), not a React/TypeScript app.
- Validate JavaScript with `for f in content.js modal.js popup.js background.js changelog.js generate-store-listing.mjs; do node --check "$f" || exit 1; done`.
- Validate manifest and locale JSON with `python3 -m json.tool manifest.json` and `python3 -m json.tool _locales/<locale>/messages.json`.
- Run `git diff --check` before finishing changes.
- After editing `changelog.js` or store-listing copy, run `node generate-store-listing.mjs` to regenerate the generated `STORE_LISTING.md`.
- Site-specific composer selectors/adapters live in `content.js`; keep width adjustment ChatGPT-only.
