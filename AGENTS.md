# GPT_mic project notes

- Plain JavaScript Chrome extension (MV3), not a React/TypeScript app.
- Validate JavaScript with `for f in content.js modal.js popup.js background.js changelog.js generate-store-listing.mjs; do node --check "$f" || exit 1; done`.
- Validate manifest and locale JSON with `python3 -m json.tool manifest.json` and `python3 -m json.tool _locales/<locale>/messages.json`.
- Run `git diff --check` before finishing changes.
- After editing `changelog.js` or store-listing copy, run `node generate-store-listing.mjs` to regenerate the generated `STORE_LISTING.md`.
- Site-specific composer selectors/adapters live in `content.js`; keep width adjustment ChatGPT-only.

## Permission architecture (critical — do not regress)

- Mandatory `host_permissions` are frozen: only chatgpt.com and chat.deepseek.com (the original approved set). Chrome disables the extension on update when mandatory hosts grow — users never come back.
- New platforms go ONLY into `optional_host_permissions` + `platforms.js` registry (`mandatory: false`). Content scripts for them register dynamically in background.js after the user grants access.
- Before any store release run `node check-permissions.mjs` — it must pass. It compares mandatory permissions/hosts/static content-script matches against manifest-baseline.json.
- `chrome.permissions` API is unavailable in content scripts. Permission requests happen in the popup or in access.html (extension pages, valid user gesture). Revokes may go through background.js messages.

### Adding a new AI platform (procedure)

1. Add entry to `PLATFORMS` in platforms.js with `mandatory: false`, hostPatterns, domains, url, color, letter.
2. Add its host patterns to `optional_host_permissions` in manifest.json — never to `host_permissions`.
3. Add the composer/input selectors adapter in content.js; whitelist the site URL in the open-site-tab allowlist and voice-stop-other-tabs query in background.js; add badge entry in modal.js.
4. Verify `node check-permissions.mjs` passes and content script registers after a manual grant test.
