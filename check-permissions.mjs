// Permission regression gate: compares the release-candidate manifest against
// the approved baseline (manifest-baseline.json) and fails on any mandatory
// permission escalation. Optional permissions are the sanctioned growth path
// and are intentionally not compared.
//
// Usage: node check-permissions.mjs   (exit 1 = escalation found)
import {readFileSync} from 'node:fs';

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
const baseline = JSON.parse(readFileSync('manifest-baseline.json', 'utf8'));

const failures = [];

const diffList = (label, current = [], approved = []) => {
  for (const entry of current) {
    if (!approved.includes(entry)) {
      failures.push(`New mandatory ${label}: ${entry}`);
    }
  }
};

diffList('permission', manifest.permissions, baseline.permissions);
diffList('host permission', manifest.host_permissions, baseline.host_permissions);

const staticMatches = (manifest.content_scripts || []).flatMap((cs) => cs.matches || []);
diffList('content script match pattern', staticMatches, baseline.content_script_matches);

const widening = [...(manifest.host_permissions || []), ...staticMatches]
  .filter((pattern) => pattern.includes('<all_urls>') || pattern === '*://*/*');
for (const pattern of widening) {
  failures.push(`Overly broad mandatory access pattern: ${pattern}`);
}

if (failures.length) {
  console.error('PERMISSION ESCALATION DETECTED — release blocked:\n');
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error('\nNew platforms must go to optional_host_permissions with dynamic');
  console.error('content-script registration. If a mandatory permission is truly');
  console.error('unavoidable, update manifest-baseline.json deliberately and');
  console.error('document why — existing users will be asked to re-approve, and');
  console.error('Chrome may disable the extension until they do.');
  process.exit(1);
}

console.log('Permission check passed: no mandatory escalation vs baseline.');
