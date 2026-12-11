import {localizePage, t, loadLocaleOverride} from './i18n.js';
import {PLATFORMS} from './platforms.js';

// Renders the platform access manager. Runs inside the popup — a trusted
// extension page — so chrome.permissions.request is a valid user gesture
// here (it is not available to content scripts at all).
const renderPlatformAccess = async () => {
  const section = document.getElementById('platformsSection');
  if (!section) return;
  section.innerHTML = '';

  const titleRow = document.createElement('div');
  titleRow.style.cssText = 'display:flex;align-items:center;margin:0 2px 6px;';
  const title = document.createElement('div');
  title.style.cssText = 'flex:1;font-size:11px;font-weight:700;color:#666;';
  title.textContent = t('platformsTitle');
  const refresh = document.createElement('button');
  refresh.style.cssText = 'font-size:13px;border:none;background:transparent;color:#666;cursor:pointer;padding:0 2px;line-height:1;';
  refresh.textContent = '↻';
  refresh.title = t('platformRefresh');
  refresh.addEventListener('click', () => renderPlatformAccess());
  titleRow.appendChild(title);
  titleRow.appendChild(refresh);
  section.appendChild(titleRow);

  const enableAll = document.createElement('button');
  enableAll.style.cssText = 'width:100%;font-size:11px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:7px;padding:6px 10px;cursor:pointer;margin-bottom:7px;';
  enableAll.textContent = t('platformEnableAll');
  enableAll.addEventListener('click', async () => {
    enableAll.disabled = true;
    try {
      const ungranted = [];
      for (const pl of PLATFORMS) {
        if (!(await chrome.permissions.contains({origins: pl.hostPatterns}))) {
          ungranted.push(...pl.hostPatterns);
        }
      }
      if (ungranted.length) {
        await chrome.permissions.request({origins: ungranted});
      }
    } catch {}
    renderPlatformAccess();
  });
  section.appendChild(enableAll);

  // Mandatory hosts are checked for real: users can withhold even required
  // site access in Chrome settings, and then the row must offer re-enabling.
  for (const platform of PLATFORMS) {
    let granted = false;
    try {
      granted = await chrome.permissions.contains({origins: platform.hostPatterns});
    } catch {}

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;background:#fff;border:1px solid #e5e7eb;margin-bottom:5px;';

    const chip = document.createElement('div');
    chip.style.cssText = `width:22px;height:22px;border-radius:6px;background:${platform.color};color:#0d1017;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;`;
    chip.textContent = platform.letter;

    const label = document.createElement('div');
    label.style.cssText = 'flex:1;font-size:12px;font-weight:600;color:#333;min-width:0;';
    label.textContent = platform.name;

    row.appendChild(chip);
    row.appendChild(label);

    if (platform.mandatory && granted) {
      const on = document.createElement('span');
      on.style.cssText = 'font-size:10px;font-weight:700;color:#16a34a;flex-shrink:0;';
      on.textContent = t('platformAlwaysOn');
      row.appendChild(on);
    } else if (granted) {
      // Grant-only by design: revoking is possible in Chrome's own site
      // settings, and offering it here too made state display confusing.
      const on = document.createElement('span');
      on.style.cssText = 'font-size:10px;font-weight:700;color:#16a34a;flex-shrink:0;';
      on.textContent = t('platformEnabled');
      row.appendChild(on);
    } else {
      const enable = document.createElement('button');
      enable.style.cssText = 'font-size:10px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:6px;padding:4px 8px;cursor:pointer;flex-shrink:0;';
      enable.textContent = t('platformEnable');
      enable.addEventListener('click', async () => {
        enable.disabled = true;
        try {
          // Direct call inside the click handler — required for Chrome to
          // treat this as a user gesture and show the approval prompt.
          await chrome.permissions.request({origins: platform.hostPatterns});
        } catch {}
        renderPlatformAccess();
      });
      row.appendChild(enable);
    }
    section.appendChild(row);
  }

  // Collapsible fallback: how to grant access manually through
  // chrome://extensions when the in-app flow fails or confuses.
  const manualToggle = document.createElement('button');
  manualToggle.style.cssText = 'display:flex;align-items:center;gap:5px;width:100%;border:none;background:transparent;color:#666;font-size:10px;font-weight:700;cursor:pointer;padding:5px 2px 0;text-align:left;';
  const manualArrow = document.createElement('span');
  manualArrow.style.cssText = 'font-size:8px;transition:transform .15s;';
  manualArrow.textContent = '▶';
  const manualLabel = document.createElement('span');
  manualLabel.textContent = t('platformManualTitle');
  manualToggle.appendChild(manualArrow);
  manualToggle.appendChild(manualLabel);

  const manualSteps = document.createElement('ol');
  manualSteps.style.cssText = 'display:none;margin:6px 0 0;padding-left:18px;font-size:11px;line-height:1.5;color:#555;';
  ['platformManualStep1', 'platformManualStep2', 'platformManualStep3', 'platformManualStep4', 'platformManualStep5'].forEach((key) => {
    const li = document.createElement('li');
    li.style.marginBottom = '4px';
    li.textContent = key === 'platformManualStep2' ? t(key, t('extensionName')) : t(key);
    manualSteps.appendChild(li);
  });

  let manualOpen = false;
  manualToggle.addEventListener('click', () => {
    manualOpen = !manualOpen;
    manualSteps.style.display = manualOpen ? 'block' : 'none';
    manualArrow.style.transform = manualOpen ? 'rotate(90deg)' : 'none';
  });

  section.appendChild(manualToggle);
  section.appendChild(manualSteps);
};


document.addEventListener('DOMContentLoaded', async () => {
  try {
    const {uiLanguage} = await chrome.storage.local.get('uiLanguage');
    await loadLocaleOverride(uiLanguage);
  } catch {}
  localizePage();
  renderPlatformAccess();
  renderContextualPlatformPrompt();

  // Access can change outside the popup (Chrome settings, toolbar menu) —
  // reflect it immediately instead of showing stale statuses.
  chrome.permissions.onAdded.addListener(() => renderPlatformAccess());
  chrome.permissions.onRemoved.addListener(() => renderPlatformAccess());

  // When the popup is opened on an optional platform the user has not enabled
  // yet, show a prominent contextual prompt. activeTab — already granted —
  // exposes the active tab URL because opening the popup is a user invocation.
  async function renderContextualPlatformPrompt() {
    try {
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      if (!tab?.url) return;
      const hostname = new URL(tab.url).hostname.toLowerCase();
      const platform = PLATFORMS.find((pl) => !pl.mandatory
        && pl.domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)));
      if (!platform) return;
      const granted = await chrome.permissions.contains({origins: platform.hostPatterns});
      if (granted) return;

      const banner = document.createElement('div');
      banner.style.cssText = 'margin:10px 12px 0;padding:10px 12px;border-radius:10px;background:#e8f2ff;border:1px solid #9ec5fe;color:#0b3d91;font-size:12px;line-height:1.4;';
      const text = document.createElement('div');
      text.style.cssText = 'font-weight:600;margin-bottom:8px;';
      text.textContent = t('platformContextPrompt', platform.name);
      const enable = document.createElement('button');
      enable.style.cssText = 'width:100%;font-size:12px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:7px;padding:6px 10px;cursor:pointer;';
      enable.textContent = t('platformEnable');
      enable.addEventListener('click', async () => {
        enable.disabled = true;
        try {
          const ok = await chrome.permissions.request({origins: platform.hostPatterns});
          if (ok) banner.remove();
        } catch {}
        enable.disabled = false;
        renderPlatformAccess();
      });
      banner.appendChild(text);
      banner.appendChild(enable);
      document.body.insertBefore(banner, document.body.firstChild);
    } catch {}
  }

  const manifest = chrome.runtime.getManifest();
  if (manifest) {
    const versionEl = document.getElementById('version');
    if (versionEl) {
      versionEl.textContent = 'v' + manifest.version;
    }
  }

  function sendTabMessage(action) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab) return;
      // The content script only runs on supported chat sites — don't message
      // unrelated tabs (they would fail with "receiving end does not exist").
      const SUPPORTED_DOMAINS = [
        'chatgpt.com',
        'chat.deepseek.com',
        'kimi.com',
        'kimi.moonshot.cn',
        'kimi.ai',
        'chat.qwen.ai',
        'grok.com',
        'z.ai',
        'perplexity.ai',
      ];
      let isSupportedTab = false;
      try {
        const hostname = new URL(tab.url || '').hostname.toLowerCase();
        isSupportedTab = SUPPORTED_DOMAINS.some((domain) =>
          hostname === domain || hostname.endsWith(`.${domain}`)
        );
      } catch {
        // Unparseable URL — treated as unsupported below.
      }
      if (!isSupportedTab) {
        alert(t('notSupportedSiteAlert'));
        return;
      }
      chrome.tabs.sendMessage(tab.id, { action: action }, () => {
        if (chrome.runtime.lastError) {
          console.warn('Action failed:', chrome.runtime.lastError.message);
          alert(t('reloadPageAlert'));
        }
      });
    });
  }

  const centerMicBtn = document.getElementById('centerMic');
  const centerPanelBtn = document.getElementById('centerPanel');

  if (centerMicBtn) {
    centerMicBtn.addEventListener('click', () => sendTabMessage('centerMic'));
  }
  if (centerPanelBtn) {
    centerPanelBtn.addEventListener('click', () => sendTabMessage('centerPanel'));
  }

  // Update notification card — shown once per version: closing it dismisses
  // the badge and the card until an even newer release appears.
  try {
    const stored = await chrome.storage.local.get(['pendingUpdateVersion', 'dismissedUpdateVersion']);
    const pending = stored.pendingUpdateVersion;
    const dismissed = stored.dismissedUpdateVersion;
    if (pending !== undefined && pending !== dismissed) {
      const card = document.createElement('div');
      card.style.cssText = 'position:relative;margin:10px 12px;padding:10px 28px 10px 12px;border-radius:10px;background:#fff4e5;border:1px solid #f5c076;color:#7a4a00;font-size:12px;line-height:1.4;';
      const title = document.createElement('div');
      title.style.cssText = 'font-weight:700;margin-bottom:4px;';
      title.textContent = t('updateAvailableTitle') + (pending ? ` (v${pending})` : '');
      const text = document.createElement('div');
      text.textContent = t('updateAvailableText');
      const close = document.createElement('button');
      close.textContent = '\u00d7';
      close.style.cssText = 'position:absolute;top:4px;right:6px;border:none;background:none;font-size:16px;cursor:pointer;color:#7a4a00;line-height:1;padding:2px 4px;';
      close.addEventListener('click', () => {
        chrome.runtime.sendMessage({action: 'dismiss-update'});
        card.remove();
      });
      card.appendChild(close);
      card.appendChild(title);
      card.appendChild(text);
      document.body.insertBefore(card, document.body.firstChild);
    }
  } catch {}

  // Manual update check — reports whether a new version was found.
  const checkBtn = document.createElement('button');
  checkBtn.textContent = t('updateCheckButton');
  checkBtn.style.cssText = 'margin:6px 12px 10px;padding:6px 10px;border-radius:8px;border:1px solid #ccc;background:#f6f6f6;font-size:12px;cursor:pointer;';
  const checkResult = document.createElement('div');
  checkResult.style.cssText = 'margin:0 12px 8px;font-size:11px;color:#666;display:none;';
  checkBtn.addEventListener('click', () => {
    checkBtn.disabled = true;
    checkResult.style.display = 'none';
    chrome.runtime.sendMessage({action: 'check-for-updates'}, (response) => {
      checkBtn.disabled = false;
      if (chrome.runtime.lastError || !response) {
        checkResult.textContent = t('updateCheckError');
      } else if (response.status === 'update_available') {
        checkResult.textContent = t('updateAvailableTitle') + (response.version ? ` (v${response.version})` : '') + '. ' + t('updateAvailableText');
      } else if (response.status === 'no_update') {
        checkResult.textContent = t('updateCheckNone');
      } else {
        checkResult.textContent = t('updateCheckError');
      }
      checkResult.style.display = 'block';
    });
  });
  document.body.appendChild(checkBtn);
  document.body.appendChild(checkResult);

  const openSettingsBtn = document.getElementById('openSettings');
  if (openSettingsBtn) {
    openSettingsBtn.addEventListener('click', () => sendTabMessage('openSettings'));
  }
});
