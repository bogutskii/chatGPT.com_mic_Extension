import {localizePage, t, loadLocaleOverride} from './i18n.js';

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const {uiLanguage} = await chrome.storage.local.get('uiLanguage');
    await loadLocaleOverride(uiLanguage);
  } catch {}
  localizePage();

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
