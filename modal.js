import {getState, setState} from './state.js';
import {t, UI_LANGUAGES, getStoreReviewUrl} from './i18n.js';
import {CURRENT_VERSION, getChangelog} from './changelog.js';
import {syncQwenDarkTheme} from './qwenTheme.js';
import {PLATFORMS as PLATFORM_REGISTRY} from './platforms.js';

// Requests optional platform access through the service worker. The click
// gesture survives exactly one sendMessage hop on modern Chrome, so the
// native prompt appears without opening any extra page; on older Chrome the
// gesture is lost across messaging and we fall back to the access.html
// bridge page. onGranted runs only when access was actually granted.
const requestPlatformAccess = (platformId, onGranted) => {
  const fallback = () => {
    window.open(chrome.runtime.getURL(`access.html?platform=${platformId}`), '_blank', 'noopener');
  };
  try {
    chrome.runtime.sendMessage({action: 'request-platform-access', platform: platformId}, (resp) => {
      if (chrome.runtime.lastError || !resp || resp.error === 'gesture-lost') {
        fallback();
        return;
      }
      if (resp.granted && typeof onGranted === 'function') {
        onGranted();
      }
    });
  } catch {
    fallback();
  }
};

const loadCSS = (url) => {
  const existingLink = document.querySelector(`link[href="${url}"]`);
  if (existingLink) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.type = 'text/css';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
};

// Version query busts the stylesheet cache — chrome-extension:// responses
// may otherwise be cached across page reloads after an extension update.
// Positions are measured only after this resolves: without styles the
// container is full-width and clamping would pin it to the left edge.
export const stylesReady = loadCSS(`${chrome.runtime.getURL('styles.css')}?v=${chrome.runtime.getManifest().version}`);

export const createModal = () => {
  const modal = document.createElement('div');
  modal.classList.add('modal');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', t('modalLabel'));
  return modal;
};

export const createModalOverlay = () => {
  const modalOverlay = document.createElement('div');
  modalOverlay.classList.add('modal-overlay');
  return modalOverlay;
};

export const setupModal = async (modal, favoriteLanguages, updateLanguageSelector, container, updateFloatingButtonPosition, floatingButtonContainer) => {
  const state = getState();

  // Site-specific settings (such as content width) are only shown where they
  // apply; voice controls are shared across all supported chat sites.
  const hostname = location.hostname.toLowerCase();
  const SITE_DOMAINS = [
    {id: 'chatgpt', domains: ['chatgpt.com']},
    {id: 'deepseek', domains: ['chat.deepseek.com']},
    {id: 'kimi', domains: ['kimi.com', 'kimi.moonshot.cn', 'kimi.ai']},
    {id: 'qwen', domains: ['chat.qwen.ai']},
    {id: 'grok', domains: ['grok.com']},
    {id: 'zai', domains: ['z.ai']},
    {id: 'perplexity', domains: ['perplexity.ai']},
  ];
  const SITE_ID = SITE_DOMAINS.find(({domains}) =>
    domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))
  )?.id || 'chatgpt';

  const SITE_URLS = {
    chatgpt: 'https://chatgpt.com/',
    deepseek: 'https://chat.deepseek.com/',
    // kimi.ai is the localized international version (Russian included);
    // kimi.com is the Chinese-facing one.
    kimi: navigator.language.toLowerCase().startsWith('zh') ? 'https://www.kimi.com/' : 'https://www.kimi.ai/',
    qwen: 'https://chat.qwen.ai/',
    grok: 'https://grok.com/',
    zai: 'https://chat.z.ai/',
    perplexity: 'https://www.perplexity.ai/',
  };

  // Small ⓘ icon that reveals a hint on hover or click — keeps the settings
  // compact instead of stacking permanent hint blocks under every option.
  const createHintIcon = (text) => {
    const icon = document.createElement('span');
    icon.classList.add('hint-icon');
    icon.textContent = 'ⓘ';
    icon.setAttribute('role', 'button');
    icon.setAttribute('aria-label', t('ariaInfo'));
    icon.setAttribute('tabindex', '0');
    const tip = document.createElement('span');
    tip.classList.add('hint-tooltip');
    tip.textContent = text;
    icon.appendChild(tip);
    // preventDefault stops a wrapping <label> from toggling its checkbox.
    icon.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      tip.classList.toggle('show');
    });
    return icon;
  };

  const makeLabelText = (text, hint) => {
    const span = document.createElement('span');
    span.classList.add('label-text-with-hint');
    span.textContent = text;
    if (hint) {
      span.appendChild(createHintIcon(hint));
    }
    return span;
  };
  // column container
  const columnsContainer = document.createElement('div');
  columnsContainer.classList.add('columns');

  // first column
  const languageContainer = document.createElement('div');
  languageContainer.classList.add('column', 'language-container', 'settings-card');

  const languageListInfo = document.createElement('div');
  languageListInfo.textContent = t('selectFavoriteLanguages');
  languageListInfo.classList.add('language-list-info');

  // Search input — filters the language list as the user types.
  const languageSearch = document.createElement('input');
  languageSearch.type = 'search';
  languageSearch.placeholder = t('searchLanguages') || 'Search languages...';
  languageSearch.classList.add('language-search');
  languageSearch.setAttribute('aria-label', t('searchLanguages') || 'Search languages');

  const languageActionsRow = document.createElement('div');
  languageActionsRow.classList.add('language-actions-row');

  const selectAllButton = document.createElement('button');
  selectAllButton.textContent = t('selectAll');
  selectAllButton.classList.add('select-all-button');

  const deselectAllButton = document.createElement('button');
  deselectAllButton.textContent = t('deselectAll');
  deselectAllButton.classList.add('deselect-all-button');

  languageActionsRow.appendChild(selectAllButton);
  languageActionsRow.appendChild(deselectAllButton);

  const languageList = document.createElement('div');
  languageList.classList.add('language-list');

  const saveFavoriteLanguagesFunction = () => {
    const newFavoriteLanguages = Array.from(languageList.querySelectorAll('input:checked')).map(input => input.value);
    setState({favoriteLanguages: newFavoriteLanguages});
  };

  const {languages} = await import(chrome.runtime.getURL('languages.js'));

  // Build all language items once, then show/hide based on search filter.
  const languageItems = [];
  languages.forEach(lang => {
    const label = document.createElement('label');
    label.classList.add('language-item');
    label.dataset.name = lang.name.toLowerCase();
    label.dataset.code = lang.code.toLowerCase();
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = lang.code;
    checkbox.checked = state.favoriteLanguages.includes(lang.code);
    checkbox.onclick = saveFavoriteLanguagesFunction;
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(lang.name));
    languageItems.push(label);
    languageList.appendChild(label);
  });

  // Filter languages by search query — matches name or code.
  const filterLanguages = (query) => {
    const q = query.trim().toLowerCase();
    languageItems.forEach(item => {
      const matches = !q || item.dataset.name.includes(q) || item.dataset.code.includes(q);
      item.style.display = matches ? '' : 'none';
    });
  };

  languageSearch.addEventListener('input', () => filterLanguages(languageSearch.value));

  languageContainer.appendChild(languageListInfo);
  languageContainer.appendChild(languageSearch);
  languageContainer.appendChild(languageActionsRow);
  languageContainer.appendChild(languageList);

  selectAllButton.addEventListener('click', () => {
    // Only select visible (filtered) items so hidden ones are not affected.
    languageList.querySelectorAll('label:not([style*="display: none"]) input').forEach(checkbox => {
      checkbox.checked = true;
    });
    saveFavoriteLanguagesFunction();
  });

  deselectAllButton.addEventListener('click', () => {
    languageList.querySelectorAll('label:not([style*="display: none"]) input').forEach(checkbox => {
      checkbox.checked = false;
    });
    saveFavoriteLanguagesFunction();
  });

  columnsContainer.appendChild(languageContainer);

  // second column
  const settingsContainer = document.createElement('div');
  settingsContainer.classList.add('column');

  // Settings are grouped into tabs so the column no longer scrolls through
  // an ever-growing list of cards. The language column on the left stays as
  // is — only the right column is tabbed.
  const settingsTabBar = document.createElement('div');
  settingsTabBar.classList.add('settings-tab-bar');

  const settingsPanels = {};
  const settingsTabButtons = {};
  const SETTINGS_TABS = [
    {id: 'general', labelKey: 'settingsTabGeneral'},
    {id: 'platforms', labelKey: 'settingsTabPlatforms'},
    {id: 'dictation', labelKey: 'settingsTabDictation'},
    {id: 'commands', labelKey: 'settingsTabCommands'},
    {id: 'replacements', labelKey: 'settingsTabReplacements'},
  ];

  const activateSettingsTab = (tabId) => {
    SETTINGS_TABS.forEach(({id}) => {
      settingsPanels[id].classList.toggle('is-active', id === tabId);
      settingsTabButtons[id].classList.toggle('is-active', id === tabId);
    });
  };
  // Deep-link entry point: the post-update card opens settings straight on
  // the Platforms tab. Same isolated world, so the window handoff is safe.
  window.__vttActivateSettingsTab = activateSettingsTab;

  SETTINGS_TABS.forEach(({id, labelKey}) => {
    const tabButton = document.createElement('button');
    tabButton.classList.add('settings-tab-button');
    tabButton.textContent = t(labelKey);
    tabButton.addEventListener('click', () => activateSettingsTab(id));
    settingsTabBar.appendChild(tabButton);
    settingsTabButtons[id] = tabButton;

    const panel = document.createElement('div');
    panel.classList.add('settings-tab-panel');
    settingsPanels[id] = panel;
  });

  settingsContainer.appendChild(settingsTabBar);
  SETTINGS_TABS.forEach(({id}) => settingsContainer.appendChild(settingsPanels[id]));
  activateSettingsTab('general');

  // One-time notice about voice commands — shown above the tabs the first
  // time settings open after the feature arrived, then never again. The
  // primary button jumps straight to the Commands tab; the × just dismisses.
  if (!getState().hasSeenVoiceCommandsNotice) {
    const notice = document.createElement('div');
    notice.classList.add('voice-commands-notice');

    const noticeBody = document.createElement('div');
    noticeBody.classList.add('voice-commands-notice-body');

    const noticeTitle = document.createElement('div');
    noticeTitle.classList.add('voice-commands-notice-title');
    noticeTitle.textContent = t('voiceCommandsNoticeTitle');

    const noticeText = document.createElement('div');
    noticeText.classList.add('voice-commands-notice-text');
    noticeText.textContent = t('voiceCommandsNoticeText');

    noticeBody.appendChild(noticeTitle);
    noticeBody.appendChild(noticeText);

    const noticeActions = document.createElement('div');
    noticeActions.classList.add('voice-commands-notice-actions');

    const dismissNotice = () => {
      notice.remove();
      setState({hasSeenVoiceCommandsNotice: true});
    };

    const openCommandsBtn = document.createElement('button');
    openCommandsBtn.type = 'button';
    openCommandsBtn.classList.add('voice-commands-notice-open');
    openCommandsBtn.textContent = t('voiceCommandsNoticeOpen');
    openCommandsBtn.addEventListener('click', () => {
      activateSettingsTab('commands');
      dismissNotice();
    });

    const closeNoticeBtn = document.createElement('button');
    closeNoticeBtn.type = 'button';
    closeNoticeBtn.classList.add('voice-commands-notice-close');
    closeNoticeBtn.textContent = '×';
    closeNoticeBtn.setAttribute('aria-label', t('ariaClose'));
    closeNoticeBtn.addEventListener('click', dismissNotice);

    noticeActions.appendChild(openCommandsBtn);
    noticeActions.appendChild(closeNoticeBtn);
    notice.appendChild(noticeBody);
    notice.appendChild(noticeActions);
    settingsContainer.insertBefore(notice, settingsTabBar);
  }

  // Interface language override — 'auto' follows the browser UI language.
  // Changing it writes uiLanguage to state; the content script reloads the
  // locale messages and rebuilds this modal (see subscribe() in content.js).
  const uiLangContainer = document.createElement('div');
  uiLangContainer.classList.add('ui-language-container', 'settings-card');

  const uiLangLabel = document.createElement('div');
  uiLangLabel.classList.add('width-slider-label');
  uiLangLabel.appendChild(makeLabelText(t('uiLanguageLabel'), t('uiLanguageHint')));

  const uiLangSelect = document.createElement('select');
  uiLangSelect.classList.add('ptt-key-select');
  const uiLangAutoOption = document.createElement('option');
  uiLangAutoOption.value = 'auto';
  uiLangAutoOption.textContent = t('uiLanguageAuto');
  uiLangSelect.appendChild(uiLangAutoOption);
  UI_LANGUAGES.forEach(lang => {
    const option = document.createElement('option');
    option.value = lang.code;
    option.textContent = lang.name;
    uiLangSelect.appendChild(option);
  });
  uiLangSelect.value = state.uiLanguage || 'auto';
  uiLangSelect.setAttribute('aria-label', t('uiLanguageLabel'));
  uiLangSelect.addEventListener('change', () => {
    setState({uiLanguage: uiLangSelect.value});
  });

  uiLangContainer.appendChild(uiLangLabel);
  uiLangContainer.appendChild(uiLangSelect);
  settingsPanels.general.appendChild(uiLangContainer);

  // Content width is a ChatGPT-only feature — it scales ChatGPT's
  // --thread-content-max-width variables and has no effect on other sites.
  if (SITE_ID === 'chatgpt') {
  const widthSliderContainer = document.createElement('div');
  widthSliderContainer.classList.add('width-slider-container', 'settings-card');

  // A <label> would forward clicks to its first labelable descendant —
  // which would be the reset button, not the slider — so use a div here.
  const widthSliderLabel = document.createElement('div');
  widthSliderLabel.classList.add('width-slider-label');
  widthSliderLabel.appendChild(makeLabelText(t('adjustContentWidth'), t('contentWidthHint')));

  const widthSliderValue = document.createElement('span');
  widthSliderValue.classList.add('width-slider-value');
  widthSliderValue.textContent = `${state.contentWidth}%`;

  const widthSlider = document.createElement('input');
  widthSlider.type = 'range';
  widthSlider.id = 'contentWidthSlider';
  widthSlider.min = '100';
  widthSlider.max = '300';
  widthSlider.step = '5';
  widthSlider.value = state.contentWidth;

  // Restores the default 100% width. Reuses the slider's own 'input' event
  // so the rollback goes through the same path as a manual drag: the
  // override is removed and 100 is persisted.
  const widthResetButton = document.createElement('button');
  widthResetButton.type = 'button';
  widthResetButton.classList.add('width-reset-button');
  widthResetButton.textContent = t('resetWidth');
  widthResetButton.addEventListener('click', () => {
    widthSlider.value = '100';
    widthSlider.dispatchEvent(new Event('input', {bubbles: true}));
  });

  const widthSliderLabelRight = document.createElement('span');
  widthSliderLabelRight.classList.add('width-slider-label-right');
  widthSliderLabelRight.appendChild(widthSliderValue);
  widthSliderLabelRight.appendChild(widthResetButton);
  widthSliderLabel.appendChild(widthSliderLabelRight);

  widthSliderContainer.appendChild(widthSliderLabel);
  widthSliderContainer.appendChild(widthSlider);
  settingsPanels.general.appendChild(widthSliderContainer);

  widthSlider.addEventListener('input', () => {
    widthSliderValue.textContent = `${widthSlider.value}%`;
  });
  }

  const autoSendOnSilenceContainer = document.createElement('div');
  autoSendOnSilenceContainer.classList.add('silence-autosend-container', 'settings-card');

  const autoSendOnSilenceRow = document.createElement('div');
  autoSendOnSilenceRow.classList.add('silence-autosend-row');

  const autoSendOnSilenceInfo = document.createElement('label');
  autoSendOnSilenceInfo.classList.add('autogeneration-info');
  autoSendOnSilenceInfo.htmlFor = 'autoSendOnSilenceCheckbox';
  autoSendOnSilenceInfo.appendChild(makeLabelText(t('autoSendOnSilence'),
    `${t('autoSendBeta')}\n\n${t('autoSendHint')}`));

  const autoSendOnSilenceCheckbox = document.createElement('input');
  autoSendOnSilenceCheckbox.type = 'checkbox';
  autoSendOnSilenceCheckbox.id = 'autoSendOnSilenceCheckbox';
  autoSendOnSilenceCheckbox.classList.add('toggle-switch');
  autoSendOnSilenceCheckbox.checked = Boolean(state.isAutoSendOnSilenceEnabled);
  const autoSendControl = document.createElement('span');
  autoSendControl.classList.add('control-group');
  autoSendControl.appendChild(autoSendOnSilenceCheckbox);

  const autoSendOnSilenceDelayControl = document.createElement('div');
  autoSendOnSilenceDelayControl.classList.add('silence-delay-control');

  const autoSendOnSilenceDelaySlider = document.createElement('input');
  autoSendOnSilenceDelaySlider.type = 'range';
  autoSendOnSilenceDelaySlider.id = 'autoSendOnSilenceDelaySlider';
  autoSendOnSilenceDelaySlider.min = '2';
  autoSendOnSilenceDelaySlider.max = '10';
  autoSendOnSilenceDelaySlider.step = '1';
  autoSendOnSilenceDelaySlider.value = String(Number(state.autoSendSilenceDelaySec) || 10);

  const autoSendOnSilenceDelayValue = document.createElement('span');
  autoSendOnSilenceDelayValue.classList.add('silence-delay-value');

  const getNormalizedDelay = (rawDelay) => {
    const parsedDelay = Number(rawDelay);
    if (!Number.isFinite(parsedDelay)) {
      return 10;
    }
    return Math.min(10, Math.max(2, Math.round(parsedDelay)));
  };

  const renderAutoSendOnSilenceDelay = () => {
    const delaySec = getNormalizedDelay(autoSendOnSilenceDelaySlider.value);
    autoSendOnSilenceDelaySlider.value = String(delaySec);
    autoSendOnSilenceDelayValue.textContent = `${delaySec}s`;
    autoSendOnSilenceDelaySlider.disabled = !autoSendOnSilenceCheckbox.checked;
    autoSendOnSilenceDelayValue.classList.toggle('disabled', !autoSendOnSilenceCheckbox.checked);
    if (Number(getState().autoSendSilenceDelaySec) !== delaySec) {
      setState({autoSendSilenceDelaySec: delaySec});
    }
  };

  // Dependent options (keep-mic, sounds, countdown) only make sense when the
  // master auto-send switch is on — gray them out and block interaction
  // otherwise. The delay slider is handled inside renderAutoSendOnSilenceDelay.
  const updateAutoSendDependents = () => {
    const masterOn = autoSendOnSilenceCheckbox.checked;
    const dependentRows = [keepMicOnRow, soundRow, countdownSoundRow];
    dependentRows.forEach((row) => row.classList.toggle('is-disabled', !masterOn));
    keepMicOnCheckbox.disabled = !masterOn;
    soundCheckbox.disabled = !masterOn;
    countdownSoundCheckbox.disabled = !masterOn;
    countdownSecSelect.disabled = !masterOn || !countdownSoundCheckbox.checked;
  };

  autoSendOnSilenceCheckbox.addEventListener('change', () => {
    setState({isAutoSendOnSilenceEnabled: autoSendOnSilenceCheckbox.checked});
    renderAutoSendOnSilenceDelay();
    updateAutoSendDependents();
  });

  autoSendOnSilenceDelaySlider.addEventListener('input', () => {
    const delaySec = getNormalizedDelay(autoSendOnSilenceDelaySlider.value);
    setState({autoSendSilenceDelaySec: delaySec});
    renderAutoSendOnSilenceDelay();
  });

  autoSendOnSilenceDelayControl.appendChild(autoSendOnSilenceDelaySlider);
  autoSendOnSilenceDelayControl.appendChild(autoSendOnSilenceDelayValue);
  autoSendOnSilenceRow.appendChild(autoSendOnSilenceInfo);
  autoSendOnSilenceRow.appendChild(autoSendControl);
  autoSendOnSilenceRow.appendChild(autoSendOnSilenceDelayControl);
  autoSendOnSilenceContainer.appendChild(autoSendOnSilenceRow);

  // Keep microphone on after auto-send — allows continuous dictation.
  const keepMicOnRow = document.createElement('div');
  keepMicOnRow.classList.add('silence-autosend-row', 'keep-mic-on-row');

  const keepMicOnLabel = document.createElement('label');
  keepMicOnLabel.classList.add('autogeneration-info');
  keepMicOnLabel.htmlFor = 'keepMicOnCheckbox';
  keepMicOnLabel.appendChild(makeLabelText(t('keepMicOnAfterAutoSend'), t('keepMicOnAfterAutoSendHint')));

  const keepMicOnCheckbox = document.createElement('input');
  keepMicOnCheckbox.type = 'checkbox';
  keepMicOnCheckbox.id = 'keepMicOnCheckbox';
  keepMicOnCheckbox.checked = Boolean(state.keepMicOnAfterAutoSend);
  const keepMicOnControl = document.createElement('span');
  keepMicOnControl.classList.add('control-group');
  keepMicOnControl.appendChild(keepMicOnCheckbox);

  keepMicOnCheckbox.addEventListener('change', () => {
    setState({keepMicOnAfterAutoSend: keepMicOnCheckbox.checked});
  });

  keepMicOnRow.appendChild(keepMicOnLabel);
  keepMicOnRow.appendChild(keepMicOnControl);
  autoSendOnSilenceContainer.appendChild(keepMicOnRow);

  // Sound on auto-send option
  const soundRow = document.createElement('div');
  soundRow.classList.add('silence-autosend-row', 'sound-row');

  const soundLabel = document.createElement('label');
  soundLabel.classList.add('autogeneration-info');
  soundLabel.htmlFor = 'soundOnAutoSendCheckbox';
  soundLabel.appendChild(makeLabelText(t('soundOnAutoSend'), t('soundOnAutoSendHint')));

  const soundCheckbox = document.createElement('input');
  soundCheckbox.type = 'checkbox';
  soundCheckbox.id = 'soundOnAutoSendCheckbox';
  soundCheckbox.checked = Boolean(state.soundOnAutoSend);
  const soundControl = document.createElement('span');
  soundControl.classList.add('control-group');
  soundControl.appendChild(soundCheckbox);

  soundCheckbox.addEventListener('change', () => {
    setState({soundOnAutoSend: soundCheckbox.checked});
  });

  soundRow.appendChild(soundLabel);
  soundRow.appendChild(soundControl);
  autoSendOnSilenceContainer.appendChild(soundRow);

  // Countdown warning beep — pips on the last 3 seconds before auto-send.
  const countdownSoundRow = document.createElement('div');
  countdownSoundRow.classList.add('silence-autosend-row', 'sound-row');

  const countdownSoundLabel = document.createElement('label');
  countdownSoundLabel.classList.add('autogeneration-info');
  countdownSoundLabel.htmlFor = 'soundOnCountdownWarningCheckbox';
  countdownSoundLabel.appendChild(makeLabelText(t('soundOnCountdownWarning'), t('soundOnCountdownWarningHint')));

  const countdownSoundCheckbox = document.createElement('input');
  countdownSoundCheckbox.type = 'checkbox';
  countdownSoundCheckbox.id = 'soundOnCountdownWarningCheckbox';
  countdownSoundCheckbox.checked = Boolean(state.soundOnCountdownWarning);
  const countdownSoundControl = document.createElement('span');
  countdownSoundControl.classList.add('control-group');
  countdownSoundControl.appendChild(countdownSoundCheckbox);

  const countdownSecControl = document.createElement('div');
  countdownSecControl.classList.add('silence-delay-control');

  const countdownSecSelect = document.createElement('select');
  countdownSecSelect.classList.add('ptt-key-select');
  [3, 5].forEach(sec => {
    const option = document.createElement('option');
    option.value = String(sec);
    option.textContent = `${sec}s`;
    countdownSecSelect.appendChild(option);
  });
  countdownSecSelect.value = String(state.countdownWarningSec || 3);
  countdownSecSelect.disabled = !countdownSoundCheckbox.checked;
  countdownSecControl.appendChild(countdownSecSelect);

  countdownSoundCheckbox.addEventListener('change', () => {
    setState({soundOnCountdownWarning: countdownSoundCheckbox.checked});
    countdownSecSelect.disabled = !autoSendOnSilenceCheckbox.checked || !countdownSoundCheckbox.checked;
  });

  countdownSecSelect.addEventListener('change', () => {
    setState({countdownWarningSec: Number(countdownSecSelect.value)});
  });

  countdownSoundRow.appendChild(countdownSoundLabel);
  countdownSoundRow.appendChild(countdownSoundControl);
  countdownSoundRow.appendChild(countdownSecControl);
  autoSendOnSilenceContainer.appendChild(countdownSoundRow);
  settingsPanels.dictation.appendChild(autoSendOnSilenceContainer);
  renderAutoSendOnSilenceDelay();
  updateAutoSendDependents();

  const pttContainer = document.createElement('div');
  pttContainer.classList.add('silence-autosend-container', 'ptt-container', 'settings-card');

  const pttRow = document.createElement('div');
  pttRow.classList.add('silence-autosend-row');

  const pttInfo = document.createElement('label');
  pttInfo.classList.add('autogeneration-info');
  pttInfo.htmlFor = 'pttCheckbox';
  pttInfo.appendChild(makeLabelText(t('pushToTalk'), t('pushToTalkHint')));

  const pttCheckbox = document.createElement('input');
  pttCheckbox.type = 'checkbox';
  pttCheckbox.id = 'pttCheckbox';
  pttCheckbox.checked = Boolean(state.isPushToTalkEnabled);
  const pttControl = document.createElement('span');
  pttControl.classList.add('control-group');
  pttControl.appendChild(pttCheckbox);

  const pttKeyControl = document.createElement('div');
  pttKeyControl.classList.add('silence-delay-control');

  const pttComboSelect = document.createElement('select');
  pttComboSelect.classList.add('ptt-key-select');
  const isMac = () => {
    const pf = navigator.platform || '';
    const ua = navigator.userAgent || '';
    return pf.toUpperCase().includes('MAC') || ua.toUpperCase().includes('MAC');
  };
  const altLabel = isMac() ? 'Option' : 'Alt';
  const pttComboOptions = [
    {value: 'Control+Shift', text: 'Ctrl+Shift'},
    {value: 'Alt+Shift', text: `${altLabel}+Shift`},
    {value: 'Control+Alt', text: `Ctrl+${altLabel}`},
    {value: 'Shift+Alt', text: `Shift+${altLabel}`},
    {value: 'Alt', text: altLabel},
    {value: 'Control', text: 'Ctrl'},
  ];
  pttComboOptions.forEach(opt => {
    const option = document.createElement('option');
    option.value = opt.value;
    option.textContent = opt.text;
    pttComboSelect.appendChild(option);
  });
  pttComboSelect.value = state.pushToTalkCombo || 'Control+Shift';
  pttComboSelect.disabled = !pttCheckbox.checked;

  pttKeyControl.appendChild(pttComboSelect);

  const renderPttState = () => {
    pttComboSelect.disabled = !pttCheckbox.checked;
  };

  pttCheckbox.addEventListener('change', () => {
    setState({isPushToTalkEnabled: pttCheckbox.checked});
    renderPttState();
  });

  pttComboSelect.addEventListener('change', () => {
    setState({pushToTalkCombo: pttComboSelect.value});
  });

  pttRow.appendChild(pttInfo);
  pttRow.appendChild(pttControl);
  pttRow.appendChild(pttKeyControl);
  pttContainer.appendChild(pttRow);
  settingsPanels.dictation.appendChild(pttContainer);
  renderPttState();

  // Voice punctuation commands
  const punctuationContainer = document.createElement('div');
  punctuationContainer.classList.add('silence-autosend-container', 'settings-card');

  const punctuationRow = document.createElement('div');
  punctuationRow.classList.add('silence-autosend-row');

  const punctuationLabel = document.createElement('label');
  punctuationLabel.classList.add('autogeneration-info');
  punctuationLabel.htmlFor = 'voicePunctuationCheckbox';
  punctuationLabel.appendChild(makeLabelText(t('voicePunctuation'), t('voicePunctuationHint')));

  const punctuationCheckbox = document.createElement('input');
  punctuationCheckbox.type = 'checkbox';
  punctuationCheckbox.id = 'voicePunctuationCheckbox';
  punctuationCheckbox.checked = Boolean(state.isVoicePunctuationEnabled);
  const punctuationControl = document.createElement('span');
  punctuationControl.classList.add('control-group');
  punctuationControl.appendChild(punctuationCheckbox);

  punctuationCheckbox.addEventListener('change', () => {
    setState({isVoicePunctuationEnabled: punctuationCheckbox.checked});
  });

  punctuationRow.appendChild(punctuationLabel);
  punctuationRow.appendChild(punctuationControl);
  punctuationContainer.appendChild(punctuationRow);
  settingsPanels.dictation.appendChild(punctuationContainer);

  // Voice commands (undo / paragraph / clear / stop / switch / send / timers)
  const voiceCommandsContainer = document.createElement('div');
  voiceCommandsContainer.classList.add('silence-autosend-container', 'settings-card');

  const voiceCommandsRow = document.createElement('div');
  voiceCommandsRow.classList.add('silence-autosend-row');

  const voiceCommandsLabel = document.createElement('label');
  voiceCommandsLabel.classList.add('autogeneration-info');
  voiceCommandsLabel.htmlFor = 'voiceCommandsCheckbox';
  voiceCommandsLabel.appendChild(makeLabelText(t('voiceCommands'), t('voiceCommandsHint')));

  const voiceCommandsBetaBadge = document.createElement('span');
  voiceCommandsBetaBadge.classList.add('beta-badge');
  voiceCommandsBetaBadge.textContent = t('betaBadge');
  voiceCommandsLabel.appendChild(voiceCommandsBetaBadge);

  const voiceCommandsCheckbox = document.createElement('input');
  voiceCommandsCheckbox.type = 'checkbox';
  voiceCommandsCheckbox.id = 'voiceCommandsCheckbox';
  voiceCommandsCheckbox.classList.add('toggle-switch');
  voiceCommandsCheckbox.checked = Boolean(state.isVoiceCommandsEnabled);
  const voiceCommandsControl = document.createElement('span');
  voiceCommandsControl.classList.add('control-group');
  voiceCommandsControl.appendChild(voiceCommandsCheckbox);

  voiceCommandsCheckbox.addEventListener('change', () => {
    setState({isVoiceCommandsEnabled: voiceCommandsCheckbox.checked});
  });

  voiceCommandsRow.appendChild(voiceCommandsLabel);
  voiceCommandsRow.appendChild(voiceCommandsControl);
  voiceCommandsContainer.appendChild(voiceCommandsRow);
  settingsPanels.commands.appendChild(voiceCommandsContainer);

  // Per-action custom command inputs: built-in phrases always work, the user
  // can add their own comma-separated phrases for each action — and pick a
  // fixed target language for the "switch language" command.
  const voiceCommandsDetails = document.createElement('div');
  voiceCommandsDetails.classList.add('voice-commands-details');
  if (!voiceCommandsCheckbox.checked) {
    voiceCommandsDetails.classList.add('is-disabled');
  }
  voiceCommandsCheckbox.addEventListener('change', () => {
    voiceCommandsDetails.classList.toggle('is-disabled', !voiceCommandsCheckbox.checked);
  });

  const VOICE_COMMAND_ACTIONS = [
    'undo', 'deleteWords', 'paragraph', 'clear', 'stop', 'switchLanguage', 'send',
    'setTimer', 'removeTimer',
  ];

  // Pre-fill inputs with the built-in phrases so users see what the commands
  // are and edit them in place — once edited, the list fully replaces the
  // built-ins.
  const {getDefaultCommandsForAction} = await import(chrome.runtime.getURL('voiceCommands.js'));
  const baseRecognitionLang = (state.recognitionLanguage || 'en-US').split('-')[0];

  VOICE_COMMAND_ACTIONS.forEach((action) => {
    const actionRow = document.createElement('div');
    actionRow.classList.add('voice-command-row');

    const actionToggle = document.createElement('input');
    actionToggle.type = 'checkbox';
    actionToggle.id = `voiceCommandToggle-${action}`;
    actionToggle.classList.add('toggle-switch', 'toggle-switch--small');
    actionToggle.checked = (getState().voiceCommandToggles || {})[action] !== false;
    actionToggle.setAttribute('aria-label', t(`voiceCmd_${action}`));

    const actionLabel = document.createElement('label');
    actionLabel.classList.add('voice-command-label');
    actionLabel.htmlFor = `voiceCommandInput-${action}`;
    actionLabel.appendChild(makeLabelText(t(`voiceCmd_${action}`), t(`voiceCmdHint_${action}`)));

    const actionInput = document.createElement('input');
    actionInput.type = 'text';
    actionInput.id = `voiceCommandInput-${action}`;
    actionInput.classList.add('replacement-input', 'voice-command-input');
    actionInput.placeholder = t('voiceCmdCustomPlaceholder');
    const savedPhrases = ((getState().voiceCustomCommands || {})[action] || '').trim();
    actionInput.value = savedPhrases ||
      getDefaultCommandsForAction(action, baseRecognitionLang).join(', ');
    actionInput.addEventListener('input', () => {
      const updated = {...(getState().voiceCustomCommands || {})};
      updated[action] = actionInput.value;
      setState({voiceCustomCommands: updated});
    });

    const syncRowDisabled = () => {
      const enabled = actionToggle.checked;
      actionInput.disabled = !enabled;
      actionRow.classList.toggle('is-action-disabled', !enabled);
    };
    actionToggle.addEventListener('change', () => {
      const updated = {...(getState().voiceCommandToggles || {})};
      updated[action] = actionToggle.checked;
      setState({voiceCommandToggles: updated});
      syncRowDisabled();
    });
    syncRowDisabled();

    actionRow.appendChild(actionToggle);
    actionRow.appendChild(actionLabel);
    actionRow.appendChild(actionInput);
    voiceCommandsDetails.appendChild(actionRow);
  });

  voiceCommandsContainer.appendChild(voiceCommandsDetails);

  // How-it-works guide at the bottom of the Commands tab — a compact example
  // showing that command words execute and never appear in the text.
  const guideCard = document.createElement('div');
  guideCard.classList.add('silence-autosend-container', 'settings-card', 'voice-commands-guide');

  const guideTitle = document.createElement('div');
  guideTitle.classList.add('voice-commands-guide-title');
  guideTitle.textContent = t('voiceCommandsGuideTitle');

  const guideIntro = document.createElement('div');
  guideIntro.classList.add('voice-commands-guide-text');
  guideIntro.textContent = t('voiceCommandsGuideIntro');

  const guideExampleLabel = document.createElement('div');
  guideExampleLabel.classList.add('voice-commands-guide-label');
  guideExampleLabel.textContent = t('voiceCommandsGuideExampleLabel');

  const guideExample = document.createElement('div');
  guideExample.classList.add('voice-commands-guide-example');
  guideExample.textContent = t('voiceCommandsGuideExample');

  const guideResult = document.createElement('div');
  guideResult.classList.add('voice-commands-guide-text');
  guideResult.textContent = t('voiceCommandsGuideResult');

  const guideBetaNote = document.createElement('div');
  guideBetaNote.classList.add('voice-commands-guide-beta');
  guideBetaNote.appendChild(document.createTextNode(t('voiceCommandsGuideBetaNote') + ' '));
  const betaReportLink = document.createElement('a');
  betaReportLink.href = getStoreReviewUrl();
  betaReportLink.target = '_blank';
  betaReportLink.rel = 'noopener noreferrer';
  betaReportLink.textContent = t('voiceCommandsGuideBetaReport');
  guideBetaNote.appendChild(betaReportLink);

  guideCard.appendChild(guideTitle);
  guideCard.appendChild(guideBetaNote);
  guideCard.appendChild(guideIntro);
  guideCard.appendChild(guideExampleLabel);
  guideCard.appendChild(guideExample);
  guideCard.appendChild(guideResult);
  settingsPanels.commands.appendChild(guideCard);

  // Word replacements dictionary
  const replacementsContainer = document.createElement('div');
  replacementsContainer.classList.add('silence-autosend-container', 'settings-card');

  const replacementsTitle = document.createElement('div');
  replacementsTitle.classList.add('language-list-info');
  replacementsTitle.textContent = t('wordReplacements');
  replacementsTitle.appendChild(createHintIcon(t('wordReplacementsHint')));

  const replacementsList = document.createElement('div');
  replacementsList.classList.add('replacements-list');

  const renderReplacements = () => {
    const current = getState().wordReplacements || [];
    replacementsList.innerHTML = '';
    current.forEach((rep, idx) => {
      const row = document.createElement('div');
      row.classList.add('replacement-row');

      const fromInput = document.createElement('input');
      fromInput.type = 'text';
      fromInput.value = rep.from || '';
      fromInput.placeholder = t('replacementFrom');
      fromInput.classList.add('replacement-input');

      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.classList.add('replacement-arrow');

      const toInput = document.createElement('input');
      toInput.type = 'text';
      toInput.value = rep.to || '';
      toInput.placeholder = t('replacementTo');
      toInput.classList.add('replacement-input');

      const removeBtn = document.createElement('button');
      removeBtn.textContent = '×';
      removeBtn.classList.add('replacement-remove');
      removeBtn.setAttribute('aria-label', t('ariaRemove'));

      const updateReplacement = () => {
        const updated = [...getState().wordReplacements || []];
        updated[idx] = {from: fromInput.value, to: toInput.value};
        setState({wordReplacements: updated});
      };
      fromInput.addEventListener('input', updateReplacement);
      toInput.addEventListener('input', updateReplacement);

      removeBtn.addEventListener('click', () => {
        const updated = [...getState().wordReplacements || []];
        updated.splice(idx, 1);
        setState({wordReplacements: updated});
        renderReplacements();
      });

      row.appendChild(fromInput);
      row.appendChild(arrow);
      row.appendChild(toInput);
      row.appendChild(removeBtn);
      replacementsList.appendChild(row);
    });
  };

  const addReplacementBtn = document.createElement('button');
  addReplacementBtn.classList.add('add-replacement-button');
  addReplacementBtn.textContent = t('addReplacement');
  addReplacementBtn.addEventListener('click', () => {
    const current = getState().wordReplacements || [];
    setState({wordReplacements: [...current, {from: '', to: ''}]});
    renderReplacements();
  });

  replacementsContainer.appendChild(replacementsTitle);
  replacementsContainer.appendChild(replacementsList);
  replacementsContainer.appendChild(addReplacementBtn);
  settingsPanels.replacements.appendChild(replacementsContainer);
  renderReplacements();

  // Hotkeys info below Push-to-Talk, above Center buttons
  const hotkeysInfoContainer = document.createElement('div');
  hotkeysInfoContainer.classList.add('hotkeys-info-container');

  const hotkeysInfoTitle = document.createElement('div');
  hotkeysInfoTitle.classList.add('hotkeys-info-title');
  hotkeysInfoTitle.textContent = t('hotkeys');

  const hotkeysInfo = document.createElement('div');
  const hotkeysInfoBold = document.createElement('b');
  hotkeysInfoBold.textContent = t('hotkeysInfo');
  hotkeysInfo.appendChild(hotkeysInfoBold);

  const hotkeysIcon = document.createElement('div');
  hotkeysIcon.classList.add('hotkeys-icon');
  hotkeysIcon.textContent = 'ℹ️';

  const tooltip = document.createElement('div');
  tooltip.classList.add('click-tooltip');
  tooltip.textContent = t('hotkeysTooltip');
  hotkeysIcon.appendChild(tooltip);

  hotkeysIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    tooltip.classList.toggle('show');
    setTimeout(() => tooltip.classList.remove('show'), 2000);
  });

  hotkeysInfoContainer.appendChild(hotkeysInfoTitle);
  hotkeysInfoContainer.appendChild(hotkeysInfo);
  hotkeysInfoContainer.appendChild(hotkeysIcon);
  settingsPanels.general.appendChild(hotkeysInfoContainer);

  const centerButtonsRow = document.createElement('div');
  centerButtonsRow.classList.add('center-buttons-row');

  const centerMicButton = document.createElement('button');
  centerMicButton.classList.add('center-mic-button');
  centerMicButton.textContent = t('centerMic');
  centerMicButton.addEventListener('click', () => {
    const centerX = window.innerWidth / 2 - floatingButtonContainer.offsetWidth / 2;
    const centerY = window.innerHeight / 2 - floatingButtonContainer.offsetHeight / 2;
    updateFloatingButtonPosition(centerX, centerY);
  });

  const centerPanelButton = document.createElement('button');
  centerPanelButton.classList.add('center-mic-button');
  centerPanelButton.textContent = t('centerPanel');
  centerPanelButton.addEventListener('click', () => {
    container.style.right = 'auto';
    container.style.bottom = 'auto';
    const centerX = window.innerWidth / 2 - container.offsetWidth / 2;
    const centerY = window.innerHeight / 2 - container.offsetHeight / 2;
    container.style.left = `${centerX}px`;
    container.style.top = `${centerY}px`;
    setState({ panelX: centerX, panelY: centerY });
  });

  centerButtonsRow.appendChild(centerMicButton);
  centerButtonsRow.appendChild(centerPanelButton);
  settingsPanels.general.appendChild(centerButtonsRow);

  // Debug logging toggle (dev mode). Verbose [vtt] console diagnostics are
  // gated behind this flag — off by default for regular users.
  const debugContainer = document.createElement('div');
  debugContainer.classList.add('silence-autosend-container', 'settings-card', 'debug-logging-container');

  const debugRow = document.createElement('div');
  debugRow.classList.add('silence-autosend-row');

  const debugLabel = document.createElement('label');
  debugLabel.classList.add('autogeneration-info');
  debugLabel.htmlFor = 'debugLoggingCheckbox';
  debugLabel.appendChild(makeLabelText(t('debugLogging'), t('debugLoggingHint')));

  const debugCheckbox = document.createElement('input');
  debugCheckbox.type = 'checkbox';
  debugCheckbox.id = 'debugLoggingCheckbox';
  debugCheckbox.checked = Boolean(state.isDebugLoggingEnabled);
  const debugControl = document.createElement('span');
  debugControl.classList.add('control-group');
  debugControl.appendChild(debugCheckbox);

  debugCheckbox.addEventListener('change', () => {
    setState({isDebugLoggingEnabled: debugCheckbox.checked});
  });

  debugRow.appendChild(debugLabel);
  debugRow.appendChild(debugControl);
  debugContainer.appendChild(debugRow);
  settingsPanels.general.appendChild(debugContainer);

  // Platform access manager — mirrors the popup section. Content scripts
  // lack chrome.permissions entirely, so everything goes through the service
  // worker: state queries, revokes, and requests (the click gesture survives
  // one sendMessage hop on modern Chrome; otherwise access.html is used).
  const platformAccessContainer = document.createElement('div');
  platformAccessContainer.classList.add('silence-autosend-container', 'settings-card');

  const platformAccessTitle = document.createElement('div');
  platformAccessTitle.classList.add('voice-commands-guide-title');
  platformAccessTitle.style.marginBottom = '8px';
  platformAccessTitle.textContent = t('platformsTitle');
  platformAccessContainer.appendChild(platformAccessTitle);

  const platformRefreshBtn = document.createElement('button');
  platformRefreshBtn.style.cssText = 'position:absolute;top:10px;right:10px;font-size:13px;border:none;background:transparent;color:inherit;opacity:.6;cursor:pointer;padding:2px 4px;line-height:1;';
  platformRefreshBtn.textContent = '↻';
  platformRefreshBtn.title = t('platformRefresh');
  platformRefreshBtn.addEventListener('click', () => loadPlatformAccessStates());
  platformAccessContainer.style.position = 'relative';
  platformAccessContainer.appendChild(platformRefreshBtn);

  const platformAccessHint = document.createElement('div');
  platformAccessHint.classList.add('voice-commands-guide-text');
  platformAccessHint.style.cssText = 'margin-bottom:10px;font-size:12px;opacity:.8;';
  platformAccessHint.textContent = t('platformsHint');
  platformAccessContainer.appendChild(platformAccessHint);

  const enableAllRow = document.createElement('div');
  enableAllRow.style.cssText = 'margin-bottom:12px;';
  const enableAllBtn = document.createElement('button');
  enableAllBtn.style.cssText = 'font-size:12px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:8px;padding:7px 14px;cursor:pointer;';
  enableAllBtn.textContent = t('platformEnableAll');
  enableAllBtn.addEventListener('click', () => {
    requestPlatformAccess('all', loadPlatformAccessStates);
  });
  enableAllRow.appendChild(enableAllBtn);
  platformAccessContainer.appendChild(enableAllRow);

  const renderPlatformRows = (states) => {
    platformAccessContainer.querySelectorAll('.platform-access-row').forEach((row) => row.remove());
    PLATFORM_REGISTRY.forEach((platform) => {
      // Honest state for every platform: even mandatory hosts can be
      // withheld by the user in Chrome settings — show them as disabled then.
      const granted = states
        ? Boolean(states[platform.id])
        : platform.mandatory;
      const row = document.createElement('div');
      row.classList.add('platform-access-row');
      row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:6px 0;';

      const chip = document.createElement('div');
      chip.style.cssText = `width:24px;height:24px;border-radius:7px;background:${platform.color};color:#0d1017;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;`;
      chip.textContent = platform.letter;

      const name = document.createElement('div');
      name.style.cssText = 'flex:1;font-size:13px;font-weight:600;';
      name.textContent = platform.name;

      const status = document.createElement('span');
      status.style.cssText = `font-size:11px;font-weight:700;color:${granted ? '#16a34a' : '#999'};`;
      status.textContent = granted
        ? (platform.mandatory ? t('platformAlwaysOn') : t('platformEnabled'))
        : '—';

      row.appendChild(chip);
      row.appendChild(name);
      row.appendChild(status);

      // Grant-only by design — no revoke in the extension UI: access is
      // removed through Chrome's own site settings. The button appears only
      // for platforms currently off (including withheld mandatory ones).
      if (!granted) {
        const action = document.createElement('button');
        action.style.cssText = 'font-size:11px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:7px;padding:4px 10px;cursor:pointer;';
        action.textContent = t('platformEnable');
        action.addEventListener('click', () => {
          requestPlatformAccess(platform.id, loadPlatformAccessStates);
        });
        row.appendChild(action);
      }
      platformAccessContainer.appendChild(row);
    });
  };

  const loadPlatformAccessStates = () => {
    try {
      chrome.runtime.sendMessage({action: 'get-platform-access'}, (response) => {
        renderPlatformRows(response?.states || null);
      });
    } catch {
      renderPlatformRows(null);
    }
  };
  // Collapsible fallback instructions: granting access manually through
  // chrome://extensions, for users whose in-app request failed or who got
  // lost. Steps 2 uses the localized extension name as a substitution.
  const manualBlock = document.createElement('div');
  manualBlock.style.cssText = 'margin-top:14px;border-top:1px solid rgba(128,128,128,.2);padding-top:10px;';

  const manualToggle = document.createElement('button');
  manualToggle.style.cssText = 'display:flex;align-items:center;gap:6px;width:100%;border:none;background:transparent;color:inherit;font-size:12px;font-weight:700;cursor:pointer;padding:2px 0;opacity:.75;text-align:left;';
  const manualArrow = document.createElement('span');
  manualArrow.style.cssText = 'font-size:10px;transition:transform .15s;';
  manualArrow.textContent = '▶';
  const manualLabel = document.createElement('span');
  manualLabel.textContent = t('platformManualTitle');
  manualToggle.appendChild(manualArrow);
  manualToggle.appendChild(manualLabel);

  const manualSteps = document.createElement('ol');
  manualSteps.style.cssText = 'display:none;margin:8px 0 2px;padding-left:20px;font-size:12px;line-height:1.5;opacity:.85;';
  ['platformManualStep1', 'platformManualStep2', 'platformManualStep3', 'platformManualStep4', 'platformManualStep5'].forEach((key) => {
    const li = document.createElement('li');
    li.style.marginBottom = '5px';
    li.textContent = key === 'platformManualStep2' ? t(key, t('extensionName')) : t(key);
    manualSteps.appendChild(li);
  });

  let manualOpen = false;
  manualToggle.addEventListener('click', () => {
    manualOpen = !manualOpen;
    manualSteps.style.display = manualOpen ? 'block' : 'none';
    manualArrow.style.transform = manualOpen ? 'rotate(90deg)' : 'none';
  });

  manualBlock.appendChild(manualToggle);
  manualBlock.appendChild(manualSteps);
  platformAccessContainer.appendChild(manualBlock);

  loadPlatformAccessStates();
  settingsPanels.platforms.appendChild(platformAccessContainer);

  // The worker broadcasts access changes that happen outside the extension
  // (Chrome settings, toolbar puzzle menu) — re-query instead of going stale.
  if (!window.__vttAccessChangeListener) {
    window.__vttAccessChangeListener = true;
    chrome.runtime.onMessage.addListener((message) => {
      if (message?.action === 'platform-access-changed') {
        loadPlatformAccessStates();
      }
    });
  }

  // Changelog badge + tooltip
  const changelogBadge = document.createElement('button');
  changelogBadge.classList.add('changelog-badge');
  changelogBadge.textContent = `v${CURRENT_VERSION}`;
  changelogBadge.setAttribute('aria-label', t('ariaWhatsNew'));

  const changelogTooltip = document.createElement('div');
  changelogTooltip.classList.add('changelog-tooltip');

  // Clicking the version badge shows the release notes for the current
  // version — the same entries that go into the store listing — followed
  // by the rate/donate prompt. The locale follows the UI-language override,
  // falling back to the browser language like chrome.i18n does.
  const whatsNewTitle = document.createElement('div');
  whatsNewTitle.classList.add('changelog-review-title');
  whatsNewTitle.textContent = `${t('ariaWhatsNew')} — v${CURRENT_VERSION}`;
  changelogTooltip.appendChild(whatsNewTitle);

  const uiLang = (getState().uiLanguage && getState().uiLanguage !== 'auto')
    ? getState().uiLanguage
    : ((chrome.i18n?.getUILanguage?.() || navigator.language || 'en').slice(0, 2).toLowerCase());
  getChangelog(CURRENT_VERSION, uiLang).forEach((entry) => {
    const p = document.createElement('p');
    p.textContent = entry;
    changelogTooltip.appendChild(p);
  });

  const reviewDivider = document.createElement('div');
  reviewDivider.style.cssText = 'border-top:1px solid rgba(255,255,255,.15);margin:10px 0;';
  changelogTooltip.appendChild(reviewDivider);

  const reviewTitle = document.createElement('div');
  reviewTitle.classList.add('changelog-review-title');
  reviewTitle.textContent = t('reviewPromptTitle');

  const reviewText = document.createElement('p');
  reviewText.classList.add('changelog-review-text');
  reviewText.textContent = t('reviewPromptText');

  const reviewActions = document.createElement('div');
  reviewActions.classList.add('changelog-review-actions');

  const reviewRateLink = document.createElement('a');
  reviewRateLink.href = getStoreReviewUrl();
  reviewRateLink.target = '_blank';
  reviewRateLink.rel = 'noopener noreferrer';
  reviewRateLink.classList.add('changelog-review-rate');
  reviewRateLink.textContent = t('reviewPromptButton');

  const reviewDonateLink = document.createElement('a');
  reviewDonateLink.href = 'https://buymeacoffee.com/bogutskii';
  reviewDonateLink.target = '_blank';
  reviewDonateLink.rel = 'noopener noreferrer';
  reviewDonateLink.classList.add('changelog-review-donate');
  reviewDonateLink.textContent = t('donate');

  reviewActions.appendChild(reviewRateLink);
  reviewActions.appendChild(reviewDonateLink);
  changelogTooltip.appendChild(reviewTitle);
  changelogTooltip.appendChild(reviewText);
  changelogTooltip.appendChild(reviewActions);

  // The tooltip pins to the viewport's top-right corner (near the extension
  // toolbar icon), so it must live on <body> — the modal's own transform
  // would break position:fixed for descendants.
  document.body.appendChild(changelogTooltip);

  changelogBadge.addEventListener('click', (e) => {
    e.stopPropagation();
    changelogTooltip.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    changelogTooltip.classList.remove('show');
    modal.querySelectorAll('.hint-tooltip.show').forEach(el => el.classList.remove('show'));
  });

  const closeModal = () => {
    modal.classList.remove('modal-open');
    modal.style.display = 'none';
    changelogTooltip.classList.remove('show');
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) overlay.style.display = 'none';
  };

  // Header
  const modalHeader = document.createElement('div');
  modalHeader.classList.add('modal-header');

  const modalTitle = document.createElement('h2');
  modalTitle.classList.add('modal-title');
  modalTitle.textContent = t('settingsTitle') || 'Settings';

  const headerActions = document.createElement('div');
  headerActions.classList.add('modal-header-actions');

  // The current site's badge is active; inactive badges explain that settings
  // are configured from a tab on that site.
  const siteBadges = document.createElement('div');
  siteBadges.classList.add('site-badges');
  [
    {id: 'chatgpt', label: 'ChatGPT'},
    {id: 'deepseek', label: 'DeepSeek'},
    {id: 'kimi', label: 'Kimi'},
    {id: 'qwen', label: 'Qwen'},
    {id: 'grok', label: 'Grok'},
    {id: 'zai', label: 'Z.ai'},
    {id: 'perplexity', label: 'Perplexity'},
  ].forEach(({id, label}) => {
    const badge = document.createElement('span');
    const isCurrent = id === SITE_ID;
    badge.classList.add('site-badge', isCurrent ? 'site-badge--active' : 'site-badge--inactive');
    badge.textContent = label;
    if (!isCurrent) {
      badge.setAttribute('tabindex', '0');
      badge.setAttribute('role', 'button');
      const openSite = () => {
        const url = SITE_URLS[id];
        const openTarget = (target) => {
          // The background worker owns chrome.tabs; window.open is the fallback
          // if the message channel is unavailable.
          try {
            chrome.runtime.sendMessage({action: 'open-site-tab', url: target}, () => {
              if (chrome.runtime.lastError) {
                window.open(target, '_blank', 'noopener');
              }
            });
          } catch {
            window.open(target, '_blank', 'noopener');
          }
        };
        // Optional platforms without granted access get no content script —
        // opening the bare site would show a page where nothing works, so
        // route the click through the access bridge first.
        const platformEntry = (typeof PLATFORM_REGISTRY !== 'undefined')
          ? PLATFORM_REGISTRY.find((pl) => pl.id === id && !pl.mandatory)
          : null;
        if (!platformEntry) {
          openTarget(url);
          return;
        }
        // Already-granted origins resolve silently without a prompt, so the
        // request is safe to fire unconditionally — the click gesture makes
        // it in-place on modern Chrome (access.html otherwise).
        requestPlatformAccess(id, () => openTarget(url));
      };
      badge.addEventListener('click', openSite);
      badge.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSite();
        }
      });
      const tip = document.createElement('span');
      tip.classList.add('site-badge-tooltip');
      tip.textContent = t('switchToSiteTabHint', label);
      badge.appendChild(tip);
    }
    siteBadges.appendChild(badge);
  });
  headerActions.appendChild(siteBadges);

  headerActions.appendChild(changelogBadge);

  const closeButton = document.createElement('button');
  closeButton.classList.add('modal-close-btn');
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', t('ariaClose'));
  closeButton.addEventListener('click', closeModal);

  // Theme selector — light / dark / system
  const themeContainer = document.createElement('div');
  themeContainer.classList.add('silence-autosend-container', 'settings-card');

  const themeRow = document.createElement('div');
  themeRow.classList.add('theme-card-row');

  const themeLabel = document.createElement('div');
  themeLabel.classList.add('autogeneration-info');
  themeLabel.appendChild(makeLabelText(t('themeLabel'), t('themeLabelHint')));

  const themeSelector = document.createElement('div');
  themeSelector.classList.add('theme-selector');

  const applyTheme = (theme) => {
    const isDark = theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const value = isDark ? 'dark' : 'light';
    // Namespaced attribute on both the modal and the document root: ChatGPT
    // may put its own data-theme on ancestors, which would make generic
    // [data-theme="dark"] selectors match permanently and break switching.
    modal.setAttribute('data-vtt-theme', value);
    document.documentElement.setAttribute('data-vtt-theme', value);
  };

  const currentTheme = getState().theme || 'system';
  applyTheme(currentTheme);

  // React to OS theme changes while "system" is selected.
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if ((getState().theme || 'system') === 'system') {
        applyTheme('system');
      }
    });
  } catch {}

  const themeOptions = [
    {value: 'light', label: t('themeLight')},
    {value: 'system', label: t('themeSystem')},
    {value: 'dark', label: t('themeDark')},
  ];

  themeOptions.forEach(opt => {
    const btn = document.createElement('button');
    btn.classList.add('theme-option');
    btn.textContent = opt.label;
    btn.title = opt.label;
    if (opt.value === currentTheme) btn.classList.add('active');
    btn.addEventListener('click', () => {
      themeSelector.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setState({theme: opt.value});
      applyTheme(opt.value);
    });
    themeSelector.appendChild(btn);
  });

  themeRow.appendChild(themeLabel);
  themeRow.appendChild(themeSelector);
  themeContainer.appendChild(themeRow);
  // Place the theme card right after the width slider — appearance options
  // group together at the top of the General tab. The width card only exists
  // on ChatGPT (and is block-scoped), so locate it via the DOM and fall back
  // to the language card.
  const widthCard = settingsPanels.general.querySelector('.width-slider-container');
  const themeAnchor = widthCard || settingsPanels.general.querySelector('.ui-language-container');
  settingsPanels.general.insertBefore(themeContainer, themeAnchor ? themeAnchor.nextSibling : null);

  // Qwen-only: the site ships a full dark theme in its CSS but never enables
  // it, so the extension can turn it on through the .dark class on <html>.
  if (SITE_ID === 'qwen') {
    const qwenThemeContainer = document.createElement('div');
    qwenThemeContainer.classList.add('silence-autosend-container', 'settings-card');

    const qwenThemeRow = document.createElement('div');
    qwenThemeRow.classList.add('silence-autosend-row');

    const qwenThemeLabel = document.createElement('label');
    qwenThemeLabel.classList.add('autogeneration-info');
    qwenThemeLabel.htmlFor = 'qwenDarkThemeCheckbox';
    qwenThemeLabel.appendChild(makeLabelText(t('qwenDarkThemeLabel'), t('qwenDarkThemeHint')));

    const qwenThemeCheckbox = document.createElement('input');
    qwenThemeCheckbox.type = 'checkbox';
    qwenThemeCheckbox.id = 'qwenDarkThemeCheckbox';
    qwenThemeCheckbox.checked = Boolean(getState().qwenDarkTheme);
    const qwenThemeControl = document.createElement('span');
    qwenThemeControl.classList.add('control-group');
    qwenThemeControl.appendChild(qwenThemeCheckbox);

    qwenThemeCheckbox.addEventListener('change', () => {
      setState({qwenDarkTheme: qwenThemeCheckbox.checked});
      syncQwenDarkTheme();
    });

    qwenThemeRow.appendChild(qwenThemeLabel);
    qwenThemeRow.appendChild(qwenThemeControl);
    qwenThemeContainer.appendChild(qwenThemeRow);
    settingsPanels.general.insertBefore(qwenThemeContainer, themeContainer.nextSibling);
  }

  headerActions.appendChild(closeButton);

  modalHeader.appendChild(modalTitle);
  modalHeader.appendChild(headerActions);

  // Body
  const modalBody = document.createElement('div');
  modalBody.classList.add('modal-body');
  columnsContainer.appendChild(settingsContainer);
  modalBody.appendChild(columnsContainer);

  // Footer
  const modalFooter = document.createElement('div');
  modalFooter.classList.add('modal-footer');

  const donationContainer = document.createElement('div');
  donationContainer.classList.add('donation-container');

  const linksContainer = document.createElement('div');
  linksContainer.classList.add('donation-links');

  const reviewLink = document.createElement('a');
  reviewLink.href = getStoreReviewUrl();
  reviewLink.target = '_blank';
  reviewLink.rel = 'noopener noreferrer';
  reviewLink.classList.add('review-link');
  reviewLink.textContent = t('rateUs');

  const donationLink = document.createElement('a');
  donationLink.href = 'https://buymeacoffee.com/bogutskii';
  donationLink.classList.add('donation-link');
  donationLink.textContent = t('donate');

  const LinkedInLink = document.createElement('a');
  LinkedInLink.href = 'https://www.linkedin.com/in/petr-bogutskii/';
  LinkedInLink.classList.add('linkedin-link');
  LinkedInLink.textContent = 'LinkedIn';

  const githubLink = document.createElement('a');
  githubLink.href = 'https://github.com/bogutskii';
  githubLink.classList.add('github-link');
  githubLink.textContent = 'GitHub';

  linksContainer.appendChild(reviewLink);
  linksContainer.appendChild(donationLink);
  linksContainer.appendChild(LinkedInLink);
  linksContainer.appendChild(githubLink);

  donationContainer.appendChild(linksContainer);

  const author = document.createElement('div');
  author.classList.add('author');
  author.textContent = '@Petr Bogutskii';

  donationContainer.appendChild(author);
  modalFooter.appendChild(donationContainer);

  // Reset settings button
  const resetButton = document.createElement('button');
  resetButton.classList.add('reset-settings-button');
  resetButton.textContent = t('resetSettings');
  resetButton.addEventListener('click', () => {
    if (confirm(t('resetSettingsConfirm'))) {
      chrome.storage.local.clear(() => {
        location.reload();
      });
    }
  });
  modalFooter.appendChild(resetButton);

  modal.appendChild(modalHeader);
  modal.appendChild(modalBody);
  modal.appendChild(modalFooter);

  // Close modal on Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.style.display === 'block') {
      closeModal();
    }
  });
};
