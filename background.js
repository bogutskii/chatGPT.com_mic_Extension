import {PLATFORMS, OPTIONAL_PLATFORMS, platformScriptId} from './platforms.js';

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
  // Permission requests from in-page UI. The user gesture survives exactly
  // one sendMessage hop — but only for this synchronous turn — so
  // permissions.request MUST be invoked before any await in this listener.
  // If the gesture did not propagate (older Chrome), the call throws; the
  // content script then falls back to the access.html bridge page.
  if (message?.action === 'request-platform-access') {
    // Mandatory platforms are included as well: the user can withhold even
    // required host permissions in Chrome's site-access settings, and the
    // permissions API explicitly supports re-requesting withheld required
    // permissions. Already-granted origins resolve silently, so requesting
    // everything is safe — only the missing pieces trigger the prompt.
    const targets = message.platform === 'all'
      ? PLATFORMS
      : PLATFORMS.filter((pl) => pl.id === message.platform);
    const origins = targets.flatMap((pl) => pl.hostPatterns);
    if (!origins.length) {
      sendResponse({granted: false, error: 'unknown-platform'});
      return true;
    }
    let requestPromise;
    try {
      requestPromise = chrome.permissions.request({origins});
    } catch {
      sendResponse({granted: false, error: 'gesture-lost'});
      return true;
    }
    requestPromise
      .then((granted) => sendResponse({granted: Boolean(granted)}))
      .catch(() => sendResponse({granted: false, error: 'gesture-lost'}));
    return true;
  }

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


  if (message?.action === 'get-platform-access') {
    (async () => {
      const states = {};
      // Mandatory hosts are reported honestly too: the user can withhold
      // even required site access in Chrome settings, and hardcoding true
      // here made the UI lie about ChatGPT/DeepSeek being enabled.
      for (const platform of PLATFORMS) {
        states[platform.id] = await hasHostAccess(platform.hostPatterns);
      }
      sendResponse({states});
    })();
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
      chrome.runtime.getURL('access.html'),
      'https://chatgpt.com/',
      'https://chat.deepseek.com/',
      'https://www.kimi.com/',
      'https://www.kimi.ai/',
      'https://chat.qwen.ai/',
      'https://grok.com/',
      'https://chat.z.ai/',
      'https://www.perplexity.ai/',
    ];
    const isAccessPage = typeof message.url === 'string'
      && message.url.startsWith(chrome.runtime.getURL('access.html'));
    if (isAccessPage || allowed.includes(message.url)) {
      chrome.tabs.create({ url: message.url });
    }
    // Must respond synchronously: without it the port closes, the sender's
    // callback sees runtime.lastError and fires its window.open fallback —
    // which is what opened a second tab.
    sendResponse({ success: isAccessPage || allowed.includes(message.url) });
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
  // One notification per version, ever: if the user already dismissed the
  // card for this exact version, the periodic 4-hour check must not re-arm
  // the badge. Only an even newer release notifies again — or a manual check.
  const {dismissedUpdateVersion} = await chrome.storage.local.get('dismissedUpdateVersion');
  if (dismissedUpdateVersion !== undefined && (version || '') === dismissedUpdateVersion) {
    return;
  }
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

// --- Optional platform access engine ---
// Optional platforms have no static content scripts: they are registered
// dynamically only while the user-granted host permission exists. Sync is
// idempotent — fixed script ids make re-runs safe after worker restarts.
const hasHostAccess = async (patterns) => {
  try {
    return await chrome.permissions.contains({origins: patterns});
  } catch {
    return false;
  }
};

const syncPlatformContentScripts = async () => {
  let registered;
  try {
    registered = await chrome.scripting.getRegisteredContentScripts();
  } catch (error) {
    console.warn('Failed to list registered content scripts:', error);
    return;
  }
  const registeredIds = new Set(registered.map((script) => script.id));
  for (const platform of OPTIONAL_PLATFORMS) {
    const id = platformScriptId(platform.id);
    const granted = await hasHostAccess(platform.hostPatterns);
    if (granted && !registeredIds.has(id)) {
      try {
        await chrome.scripting.registerContentScripts([{
          id,
          matches: platform.hostPatterns,
          js: ['content.js'],
          runAt: 'document_idle',
        }]);
      } catch (error) {
        console.warn(`Failed to register content script for ${platform.id}:`, error);
      }
    } else if (!granted && registeredIds.has(id)) {
      try {
        await chrome.scripting.unregisterContentScripts({ids: [id]});
      } catch (error) {
        console.warn(`Failed to unregister content script for ${platform.id}:`, error);
      }
    }
  }
};

// Dynamically registered scripts apply only to future page loads — inject
// into already-open platform tabs right after a fresh grant so the user
// does not have to reload manually.
const injectIntoOpenPlatformTabs = async (platform) => {
  let tabs;
  try {
    tabs = await chrome.tabs.query({url: platform.hostPatterns});
  } catch {
    return;
  }
  for (const tab of tabs || []) {
    if (!tab?.id) continue;
    try {
      await chrome.scripting.executeScript({target: {tabId: tab.id}, files: ['content.js']});
    } catch {
      // Chrome-protected or not-yet-loaded pages cannot be injected — the
      // next navigation will pick the script up through registration.
    }
  }
};

// Grants and revokes can happen outside the extension UI (Chrome settings,
// the toolbar puzzle menu). Open in-page modals cannot observe that, so the
// worker pushes a change notification to every platform tab — the modal
// re-queries its access states on receipt.
const broadcastAccessChange = () => {
  const patterns = PLATFORMS.flatMap((pl) => pl.hostPatterns);
  chrome.tabs.query({url: patterns}, (tabs) => {
    for (const tab of tabs || []) {
      if (!tab?.id) continue;
      chrome.tabs.sendMessage(tab.id, {action: 'platform-access-changed'}, () => {
        void chrome.runtime.lastError;
      });
    }
  });
};

chrome.permissions.onAdded.addListener(({origins}) => {
  syncPlatformContentScripts();
  for (const platform of OPTIONAL_PLATFORMS) {
    if ((origins || []).some((origin) => platform.hostPatterns.includes(origin))) {
      injectIntoOpenPlatformTabs(platform);
    }
  }
  broadcastAccessChange();
});
chrome.permissions.onRemoved.addListener(() => {
  syncPlatformContentScripts();
  broadcastAccessChange();
});
chrome.runtime.onInstalled.addListener(syncPlatformContentScripts);
chrome.runtime.onStartup.addListener(syncPlatformContentScripts);
