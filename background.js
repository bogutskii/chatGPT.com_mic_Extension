// Builds the context menus honoring the interface-language override: when
// the user picked a UI language in settings, menu titles come from that
// locale's messages.json instead of the browser UI language.
const buildContextMenus = async () => {
  let overrideMessages = null;
  try {
    const {uiLanguage} = await chrome.storage.local.get('uiLanguage');
    if (uiLanguage && uiLanguage !== 'auto') {
      const res = await fetch(chrome.runtime.getURL(`_locales/${uiLanguage}/messages.json`));
      if (res.ok) overrideMessages = await res.json();
    }
  } catch {}

  const title = (key) => overrideMessages?.[key]?.message || chrome.i18n.getMessage(key);

  // Avoid duplicate menu items after extension updates / language switches.
  await chrome.contextMenus.removeAll();

  chrome.contextMenus.create({
    id: 'centerMic',
    title: title('contextMenuCenterMic'),
    contexts: ['action'],
  });

  chrome.contextMenus.create({
    id: 'centerPanel',
    title: title('contextMenuCenterPanel'),
    contexts: ['action'],
  });
};

chrome.runtime.onInstalled.addListener(buildContextMenus);
chrome.runtime.onStartup.addListener(buildContextMenus);

// Rebuild menus when the interface language changes in settings.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.uiLanguage) buildContextMenus();
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;

  if (info.menuItemId === 'centerMic') {
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'centerMic' });
    } catch (_error) {
      console.log('Could not send message to tab');
    }
  } else if (info.menuItemId === 'centerPanel') {
    // Menu item is only enabled in custom mode, send center command
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'centerPanel' });
    } catch (_error) {
      console.log('Could not send message to tab');
    }
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.action === 'voice-get-tab-id') {
    sendResponse({ tabId: sender?.tab?.id ?? null });
    return true;
  }

  // Content scripts cannot always fetch extension resources (page CSP), so
  // the service worker serves locale files for the UI-language override.
  if (message?.action === 'getLocaleMessages') {
    const locale = String(message.locale || '');
    if (!/^[a-z]{2}$/.test(locale)) {
      sendResponse(null);
      return true;
    }
    fetch(chrome.runtime.getURL(`_locales/${locale}/messages.json`))
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => sendResponse(json))
      .catch(() => sendResponse(null));
    return true;
  }

  if (message?.action === 'voice-stop-other-tabs') {
    const currentTabId = Number(message.currentTabId);
    chrome.tabs.query({ url: [
      '*://chatgpt.com/*',
      '*://chat.deepseek.com/*',
      '*://kimi.com/*',
      '*://www.kimi.com/*',
      '*://kimi.ai/*',
      '*://www.kimi.ai/*',
      '*://kimi.moonshot.cn/*',
      '*://chat.qwen.ai/*',
      '*://grok.com/*',
      '*://www.grok.com/*',
      '*://z.ai/*',
      '*://www.z.ai/*',
      '*://chat.z.ai/*',
      '*://perplexity.ai/*',
      '*://www.perplexity.ai/*',
    ] }, (tabs) => {
      // Respond only after every other tab acknowledged the stop — the caller
      // delays its own recognition.start() until the audio session is free.
      const stops = tabs.map((tab) => new Promise((resolve) => {
        if (!tab?.id || tab.id === currentTabId) {
          resolve();
          return;
        }
        chrome.tabs.sendMessage(tab.id, { action: 'stopRecognitionIfActive' }, () => {
          void chrome.runtime.lastError;
          resolve();
        });
      }));
      Promise.all(stops).then(() => sendResponse({ success: true }));
    });
    return true;
  }

  if (message?.action === 'check-for-updates') {
    try {
      chrome.runtime.requestUpdateCheck((status, details) => {
        void chrome.runtime.lastError;
        if (status === 'update_available') {
          markUpdateAvailable(details?.version || '');
          sendResponse({status: 'update_available', version: details?.version || ''});
        } else if (status === 'no_update') {
          sendResponse({status: 'no_update'});
        } else {
          sendResponse({status: 'error'});
        }
      });
    } catch {
      sendResponse({status: 'error'});
    }
    return true;
  }

  if (message?.action === 'dismiss-update') {
    // One-shot notification: once dismissed, the badge and the card stay
    // hidden for this version (a newer release re-arms them via its key).
    chrome.storage.local.get('pendingUpdateVersion', (result) => {
      chrome.storage.local.set({dismissedUpdateVersion: result.pendingUpdateVersion ?? ''});
      chrome.action.setBadgeText({text: ''});
    });
    sendResponse({success: true});
    return false;
  }

  if (message?.action === 'open-site-tab') {
    const allowed = [
      'https://chatgpt.com/',
      'https://chat.deepseek.com/',
      'https://www.kimi.com/',
      'https://www.kimi.ai/',
      'https://chat.qwen.ai/',
      'https://grok.com/',
      'https://chat.z.ai/',
      'https://www.perplexity.ai/',
    ];
    if (allowed.includes(message.url)) {
      chrome.tabs.create({ url: message.url });
    }
    // Must respond synchronously: without it the port closes, the sender's
    // callback sees runtime.lastError and fires its window.open fallback —
    // which is what opened a second tab.
    sendResponse({ success: allowed.includes(message.url) });
    return false;
  }

  return false;
});

// --- Update availability notifier ---
// Chrome downloads store updates automatically but applies them only on
// browser restart — users who never restart sit on old versions. Nudge the
// check every 4 hours; when an update is staged, badge the icon and remember
// it for the popup card. No auto-reload: the user updates manually.
const UPDATE_CHECK_ALARM = 'vtt-update-check';

const markUpdateAvailable = async (version) => {
  await chrome.storage.local.set({pendingUpdateVersion: version || ''});
  chrome.action.setBadgeText({text: '!'});
  chrome.action.setBadgeBackgroundColor({color: '#e5484d'});
};

chrome.runtime.onUpdateAvailable.addListener((details) => {
  markUpdateAvailable(details?.version || '');
});

const runUpdateCheck = () => {
  try {
    chrome.runtime.requestUpdateCheck((status, details) => {
      void chrome.runtime.lastError;
      if (status === 'update_available') {
        markUpdateAvailable(details?.version || '');
      }
    });
  } catch {}
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(UPDATE_CHECK_ALARM, {periodInMinutes: 240});
  // A freshly updated extension matches the store version — clear stale flags.
  chrome.storage.local.remove('pendingUpdateVersion');
  chrome.action.setBadgeText({text: ''});
  runUpdateCheck();
});
chrome.runtime.onStartup.addListener(runUpdateCheck);
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === UPDATE_CHECK_ALARM) runUpdateCheck();
});
