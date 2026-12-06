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

  const openSettingsBtn = document.getElementById('openSettings');
  if (openSettingsBtn) {
    openSettingsBtn.addEventListener('click', () => sendTabMessage('openSettings'));
  }
});
