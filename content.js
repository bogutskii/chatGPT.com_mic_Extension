let finalTranscript = '';
let interimTranscript = '';
let baseTranscript = '';
// Finalized fragments are tracked as chunks so voice commands like "undo"
// can drop the last dictated piece without touching earlier text.
let finalChunks = [];
// Trailing words of a final fragment that form a proper prefix of a
// multi-word voice command are held here instead of being committed, so a
// command split across two finals ("сменить" | "язык") can still complete.
// A flush timer commits them as plain text if no continuation arrives.
let pendingCommandTail = '';
let pendingTailFlushTimer = null;
const INTERIM_COMMIT_PAUSE_MS = 1100;
let interimCommitTimer = null;
let pendingInterimResults = [];
const committedInterimByResultIndex = new Map();
// Set whenever a recognition session auto-restarts (network cycle, language
// switch). The dying session can finalize audio that the new session also
// hears — duplicated fragments arrive within ~2s of the restart.
let lastAutoRestartAt = 0;
let lastRecognitionStartAt = 0;
let lastChunkCommitAt = 0;
let lastFinalResultIndex = -1;
// Set when transcript state is reset while the session keeps running
// (send with "keep mic on"): the next onresult must skip every final result
// still buffered in event.results, otherwise sent text would be re-inserted.
let skipBufferedFinals = false;
let isRecognitionRunning = false;
let recognition;
let shouldAutoRestart = false;
let pendingLanguageChange = null;
let networkRetryCount = 0;
let networkRetryTimer = null;
let currentTabId = null;

// After a brief silence, the browser may later revise the same interim result.
// Keep the committed text and only accept a suffix that clearly follows it.
const getTextAfterCommittedInterim = (committedText, currentText, requireWordBoundary = true) => {
  const committed = (committedText || '').trim();
  const current = (currentText || '').trim();
  if (!committed) {
    return current;
  }

  const committedChars = [...committed]
    .filter((char) => /[\p{L}\p{N}]/u.test(char))
    .map((char) => char.toLocaleLowerCase());
  if (!committedChars.length) {
    return '';
  }

  let matched = 0;
  let suffixStart = -1;
  for (let index = 0; index < current.length; index++) {
    const char = current[index];
    if (!/[\p{L}\p{N}]/u.test(char)) {
      continue;
    }
    if (char.toLocaleLowerCase() !== committedChars[matched]) {
      return '';
    }
    matched += 1;
    if (matched === committedChars.length) {
      suffixStart = index + 1;
      break;
    }
  }

  if (suffixStart < 0) {
    return '';
  }

  let suffix = current.slice(suffixStart);
  if (requireWordBoundary && /^[\p{L}\p{N}]/u.test(suffix)) {
    // The recognizer is extending/revising the word at the committed boundary.
    // Preserve that word as it was at the pause, then accept later words.
    const nextBoundary = suffix.search(/[^\p{L}\p{N}]/u);
    if (nextBoundary < 0) {
      return '';
    }
    suffix = suffix.slice(nextBoundary);
  }
  return suffix.trim();
};

const cancelPendingInterimCommit = () => {
  clearTimeout(interimCommitTimer);
  interimCommitTimer = null;
  pendingInterimResults = [];
};

// Check if extension context is valid, reload page if not
const isExtensionContextValid = () => {
  try {
    return !!chrome.runtime?.id;
  } catch {
    return false;
  }
};

// Safe wrapper for chrome.runtime.id
const getExtensionUrl = (path) => {
  if (!isExtensionContextValid()) {
    location.reload();
    return '';
  }
  return `chrome-extension://${chrome.runtime.id}${path}`;
};

const micButtonImgOff = getExtensionUrl('/img/mic_OFF.png');
const floatingClearButtonImg = getExtensionUrl('/img/clear.png');
const settingsButtonImg = getExtensionUrl('/img/options.png');

// Pre-built CSS url() strings for hot paths — avoids calling getExtensionUrl()
// (which checks chrome.runtime.id) on every recognition start/stop/error.
const MIC_IMG_OFF_URL = `url(${micButtonImgOff})`;
const MIC_IMG_ON_URL = `url(${getExtensionUrl('/img/mic_ON.png')})`;
const MIC_IMG_ERR_URL = `url(${getExtensionUrl('/img/mic_ERR.png')})`;

const SITE_PROFILES = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    domains: ['chatgpt.com'],
    inputs: ['#prompt-textarea', '[data-composer-markdown]', '#mobile-composer-prompt'],
    sends: ['button[type="submit"]', '[data-testid="send-button"]', '[data-composer-submit]', 'div[role="button"][aria-label="Send"]'],
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    domains: ['chat.deepseek.com'],
    inputs: ['#chat-input', 'textarea[name="search"]', 'textarea.ds-scroll-area', 'textarea[placeholder*="DeepSeek" i]'],
    sends: ['div.ds-icon-button[role="button"][aria-disabled]'],
  },
  {
    id: 'kimi',
    label: 'Kimi',
    domains: ['kimi.com', 'kimi.moonshot.cn', 'kimi.ai'],
    inputs: [
      'div.chat-input-editor[role="textbox"][contenteditable="true"]',
      'div.chat-input-editor[contenteditable="true"]',
      'div[role="textbox"][contenteditable="true"]',
    ],
    sends: [
      'div.send-button-container:not(.disabled):not(.stop) .send-button',
      'div.send-button-container:not(.disabled) .send-button',
      'div.send-button-container:not(.disabled):not(.stop)',
      'button[type="submit"]',
      'button[aria-label="Send"]',
    ],
  },
  {
    id: 'qwen',
    label: 'Qwen',
    domains: ['chat.qwen.ai'],
    inputs: ['textarea.message-input-textarea', 'textarea#chat-input', 'textarea.chat-input'],
    sends: [
      'button.send-button',
      '.message-input-right-button-send button',
      '.chat-prompt-send-button button',
      'div.message-input-right-button-send:not([aria-disabled="true"])',
    ],
  },
  {
    id: 'grok',
    label: 'Grok',
    domains: ['grok.com'],
    inputs: [
      'div[aria-label="Ask Grok anything"][contenteditable="true"]',
      'div.tiptap.ProseMirror[contenteditable="true"]',
      'textarea[data-testid="grok-compose-input"]',
    ],
    sends: [
      'button[data-testid="chat-submit"]',
      'button[type="submit"]',
      'button[aria-label="Submit"]',
      'button[aria-label="Send message"]',
    ],
  },
  {
    id: 'zai',
    label: 'Z.ai',
    domains: ['z.ai'],
    inputs: ['textarea#chat-input', 'div#chat-input[contenteditable="true"]', '#chat-input textarea'],
    sends: [
      '#send-message-button',
      'button[aria-label*="send" i]',
      'button[data-testid*="send" i]',
      'button[type="submit"]',
    ],
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    domains: ['perplexity.ai'],
    inputs: [
      'div#ask-input[contenteditable="true"][data-lexical-editor="true"]',
      'div#ask-input[contenteditable="true"]',
      'div[contenteditable="true"][data-lexical-editor="true"][role="textbox"]',
      'div[contenteditable="true"][aria-label*="Ask" i]',
    ],
    sends: [
      'button[aria-label="Submit"]',
      'button[type="submit"]',
      'button[data-testid*="submit" i]',
    ],
  },
];

const matchesSiteDomain = (hostname, domain) => hostname === domain || hostname.endsWith(`.${domain}`);
const ACTIVE_SITE_PROFILE = SITE_PROFILES.find(({domains}) =>
  domains.some((domain) => matchesSiteDomain(location.hostname.toLowerCase(), domain))
) || SITE_PROFILES[0];
const SITE_ID = ACTIVE_SITE_PROFILE.id;
const COMMON_INPUT_SELECTORS = [
  'textarea[name="prompt"]',
  'textarea[name="search"]',
  'textarea.ds-scroll-area',
  'textarea[placeholder*="DeepSeek" i]',
  'form [contenteditable="true"]',
  '[role="textbox"][contenteditable="true"]',
  'textarea',
];
const COMMON_SEND_SELECTORS = [
  '[data-composer-submit]',
  'button[aria-label="Send"]',
  'button[aria-label*="Send" i]',
  'button[aria-label*="send" i]',
  'button[data-testid*="send" i]',
  'div.ds-icon-button[role="button"][aria-disabled]',
];
// Kimi only offers English and Chinese, and falls back to Chinese for any
// non-Chinese browser locale. Default it to English unless the user already
// picked a language in the site's own switcher (it writes KIMI_LOCALE) or
// their browser is Chinese. The key persists, so the reload happens once.
// kimi.ai is properly localized (including Russian) — forcing English there
// would downgrade the UI. Only kimi.com/moonshot fall back to Chinese for
// non-Chinese browsers and need the default.
if (SITE_ID === 'kimi'
    && !location.hostname.toLowerCase().endsWith('kimi.ai')
    && !localStorage.getItem('KIMI_LOCALE')
    && !navigator.language.toLowerCase().startsWith('zh')) {
  localStorage.setItem('KIMI_LOCALE', 'en-US');
  document.cookie = 'lang=en-US; path=/; max-age=31536000';
  location.reload();
}

// Editor expando properties (__lexicalEditor, .editor) live in the page's
// main world and are invisible to this isolated content-script world, so
// Lexical/Tiptap writes are delegated to the injected page bridge.
const injectPageBridge = () => {
  if (document.getElementById('vtt-page-bridge')) {
    return;
  }
  const script = document.createElement('script');
  script.id = 'vtt-page-bridge';
  script.src = getExtensionUrl('/page-bridge.js');
  (document.head || document.documentElement).appendChild(script);
};
injectPageBridge();

const INPUT_BOUND_ATTR = 'data-voice-input-bound';
const SEND_BOUND_ATTR = 'data-voice-send-bound';
const AUTO_SEND_SILENCE_MIN_SEC = 2;
const AUTO_SEND_SILENCE_MAX_SEC = 10;
const AUTO_SEND_SILENCE_DEFAULT_SEC = 10;

// 'network' errors are usually transient (Chrome streams audio to a
// server-side speech service) — retry with exponential backoff, then give up.
const NETWORK_RETRY_BASE_DELAY_MS = 1000;
const NETWORK_RETRY_MAX_DELAY_MS = 15000;
const NETWORK_RETRY_MAX_ATTEMPTS = 5;

// Cached composer — querySelector is expensive in hot paths (onresult fires
// several times per second). Invalidated when the site re-renders its input.
let cachedInputField = null;
let cachedInputFieldValid = false;

// Prefer the first visible match — ChatGPT can render several composer
// candidates (e.g. hidden responsive variants); writing into a hidden
// duplicate would look like "dictation inserts nothing".
const isUsableInput = (element) => {
  if (!element || element.getClientRects().length === 0
      || element.closest('[aria-hidden="true"], [inert]')) {
    return false;
  }
  if (element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement) {
    return !element.disabled && !element.readOnly && element.getAttribute('aria-disabled') !== 'true';
  }
  return element.isContentEditable
    || element.getAttribute('contenteditable') === 'true'
    || element.getAttribute('contenteditable') === 'plaintext-only';
};

const findVisibleMatch = (selectors, predicate) => {
  for (const selector of selectors) {
    try {
      const match = [...document.querySelectorAll(selector)].find(predicate);
      if (match) {
        return match;
      }
    } catch {
      // Ignore invalid selectors so one site-specific fallback cannot disable
      // the remaining selectors.
    }
  }
  return null;
};

const getInputField = () => {
  if (cachedInputFieldValid && cachedInputField && document.contains(cachedInputField)) {
    return cachedInputField;
  }
  cachedInputField = findVisibleMatch(
    [...ACTIVE_SITE_PROFILE.inputs, ...COMMON_INPUT_SELECTORS],
    isUsableInput
  );
  cachedInputFieldValid = true;
  return cachedInputField;
};

const invalidateInputFieldCache = () => {
  cachedInputFieldValid = false;
};

const readInputValue = () => {
  const input = getInputField();
  if (!input) {
    return '';
  }
  if ('value' in input) {
    return input.value;
  }
  if (input.isContentEditable) {
    const raw = input.innerText || '';
    // An empty ProseMirror doc renders as <p><br></p> and innerText reads
    // '\n' — treat it as empty, otherwise dictation starts with a stray
    // line break.
    if (!raw.trim()) {
      return '';
    }
    return raw.replace(/\n\n+/g, '\n');
  }
  return input.textContent || '';
};

// React-controlled text fields wrap their own `value` property. Calling the
// prototype setter bypasses that tracker so the following input event is
// registered as a real change and the site's send button can enable.
const setNativeValue = (input, value) => {
  const proto = input instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype
    : input instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : null;
  const setter = proto && Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) {
    setter.call(input, value);
  } else {
    input.value = value;
  }
};

// The bridge performs Lexical/Tiptap writes in the main world and reports
// the outcome synchronously through a shared DOM attribute: '1' means an
// editor accepted the write, '0' means no editor API was found and the
// caller should fall back to execCommand.
const writeViaPageBridge = (input, value) => {
  input.removeAttribute('data-vtt-write-result');
  input.dispatchEvent(new CustomEvent('vtt-write', {
    bubbles: true,
    detail: { text: value },
  }));
  return input.getAttribute('data-vtt-write-result') === '1';
};

const writeInputValue = (value) => {
  const input = getInputField();
  if (!input) {
    return;
  }
  if ('value' in input) {
    setNativeValue(input, value);
    input.setSelectionRange?.(value.length, value.length);
    const event = new Event('input', {bubbles: true});
    input.dispatchEvent(event);
  } else if (input.isContentEditable) {
    if (writeViaPageBridge(input, value)) {
      return;
    }
    input.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(input);
    selection.removeAllRanges();
    selection.addRange(range);
    if (value) {
      // A "\n" inside insertText produces inputType "insertParagraph" —
      // ChatGPT's composer treats that as Enter and SENDS the message.
      // Inserting each line separately and joining them with insertLineBreak
      // produces "insertLineBreak" instead — the Shift+Enter soft break,
      // which starts a new line without sending.
      const lines = value.split('\n');
      lines.forEach((line, index) => {
        if (line) {
          document.execCommand('insertText', false, line);
        }
        if (index < lines.length - 1) {
          document.execCommand('insertLineBreak', false);
        }
      });
    } else {
      // Empty string via insertText may not fire beforeinput — delete fires
      // a real deleteContentBackward that ProseMirror applies to its state.
      document.execCommand('delete', false);
    }
  } else {
    input.textContent = value;
    const event = new Event('input', {bubbles: true});
    input.dispatchEvent(event);
  }
};

// Characters that must not be preceded by a space when joining fragments.
const NO_LEADING_SPACE_RE = /^[\n,.!?;:)\]}»”…，。、！？；：؟؛،]/;

const joinTranscriptParts = (existing, fragment) => {
  if (!existing) {
    return fragment;
  }
  if (!fragment) {
    return existing;
  }
  if (existing.endsWith('\n') || NO_LEADING_SPACE_RE.test(fragment)) {
    return existing + fragment;
  }
  return `${existing} ${fragment}`;
};

const applyTranscriptsToInput = () => {
  let text = [baseTranscript, finalTranscript, interimTranscript].filter(Boolean).reduce(joinTranscriptParts, '');
  // Dictating into an empty field — the first sentence starts with a capital.
  if (!baseTranscript.trim() && text) {
    text = text.replace(/\p{L}/u, (c) => c.toUpperCase());
  }
  writeInputValue(text);
};

const clearRecognizedText = () => {
  cancelPendingInterimCommit();
  baseTranscript = '';
  finalTranscript = '';
  finalChunks = [];
  interimTranscript = '';
  lastFinalResultIndex = -1;
  skipBufferedFinals = true;
  pendingCommandTail = '';
  clearTimeout(pendingTailFlushTimer);
  pendingTailFlushTimer = null;
  applyTranscriptsToInput();
};

const resetTranscriptState = () => {
  cancelPendingInterimCommit();
  baseTranscript = '';
  finalTranscript = '';
  finalChunks = [];
  interimTranscript = '';
  lastFinalResultIndex = -1;
  skipBufferedFinals = true;
  pendingCommandTail = '';
  clearTimeout(pendingTailFlushTimer);
  pendingTailFlushTimer = null;
};

const rebaseTranscriptsFromCurrentInput = () => {
  // The captured base already includes the interim preview text — a pending
  // commit firing after the rebase would append those words a second time.
  cancelPendingInterimCommit();
  // Freeze every unfinalized slot exactly as it is now: its preview text is
  // part of the new base, so when the slot finalizes later only the genuinely
  // appended suffix may be pushed. Without these snapshots the final would be
  // pushed whole and the entire phrase duplicated in the input.
  for (const {index, transcript} of pendingInterimResults) {
    committedInterimByResultIndex.set(index, transcript);
  }
  pendingInterimResults = [];
  baseTranscript = readInputValue();
  finalTranscript = '';
  finalChunks = [];
  interimTranscript = '';
};

const resolveCurrentTabId = async () => {
  if (typeof currentTabId === 'number') {
    return currentTabId;
  }
  try {
    const response = await chrome.runtime.sendMessage({action: 'voice-get-tab-id'});
    if (typeof response?.tabId === 'number') {
      currentTabId = response.tabId;
    }
  } catch (error) {
    console.warn('Failed to resolve current tab id:', error);
  }
  return currentTabId;
};

(async () => {
  if (!isExtensionContextValid()) {
    location.reload();
    return;
  }

  let t, loadLocaleOverride, getEffectiveUILanguage, getStoreReviewUrl;
  let CURRENT_VERSION;
  let languages;
  let createContainer, createButton, createSelect;
  let initializeState, getState, setState, subscribe;
  let initializeSpeechRecognition;
  let createModal, createModalOverlay, setupModal, stylesReady;
  let setupWidthAdjustment;
  let initQwenDarkTheme;
  let undoCommandsByLanguage;
  let undoCountWordsByLanguage;
  let deleteWordsCommandsByLanguage;
  let paragraphCommandsByLanguage;
  let universalUndoCommands;
  let universalDeleteWordsCommands;
  let universalParagraphCommands;
  let clearCommandsByLanguage, stopCommandsByLanguage, switchLanguageCommandsByLanguage;
  let universalClearCommands, universalStopCommands, universalSwitchLanguageCommands;
  let sendCommandsByLanguage, universalSendCommands;
  let setTimerCommandsByLanguage, removeTimerCommandsByLanguage;
  let universalSetTimerCommands, universalRemoveTimerCommands;
  let parseVoiceCommandList;

  try {
    // Load all modules in parallel to minimize startup latency.
    const [
      i18nModule,
      languagesModule,
      uiModule,
      stateModule,
      speechModule,
      modalModule,
      widthModule,
      changelogModule,
      voiceCommandsModule,
      qwenThemeModule,
    ] = await Promise.all([
      import(chrome.runtime.getURL('i18n.js')),
      import(chrome.runtime.getURL('languages.js')),
      import(chrome.runtime.getURL('ui.js')),
      import(chrome.runtime.getURL('state.js')),
      import(chrome.runtime.getURL('speech.js')),
      import(chrome.runtime.getURL('modal.js')),
      import(chrome.runtime.getURL('widthAdjustment.js')),
      import(chrome.runtime.getURL('changelog.js')),
      import(chrome.runtime.getURL('voiceCommands.js')),
      import(chrome.runtime.getURL('qwenTheme.js')),
    ]);

    ({t, loadLocaleOverride, getEffectiveUILanguage, getStoreReviewUrl} = i18nModule);
    ({languages} = languagesModule);
    ({createContainer, createButton, createSelect} = uiModule);
    ({initializeState, getState, setState, subscribe} = stateModule);
    ({initializeSpeechRecognition} = speechModule);
    ({createModal, createModalOverlay, setupModal, stylesReady} = modalModule);
    ({setupWidthAdjustment} = widthModule);
    ({initQwenDarkTheme} = qwenThemeModule);
    ({CURRENT_VERSION} = changelogModule);
    ({
      undoCommandsByLanguage,
      undoCountWordsByLanguage,
      deleteWordsCommandsByLanguage,
      paragraphCommandsByLanguage,
      clearCommandsByLanguage,
      stopCommandsByLanguage,
      switchLanguageCommandsByLanguage,
      universalUndoCommands,
      universalDeleteWordsCommands,
      universalParagraphCommands,
      universalClearCommands,
      universalStopCommands,
      universalSwitchLanguageCommands,
      sendCommandsByLanguage,
      universalSendCommands,
      setTimerCommandsByLanguage,
      removeTimerCommandsByLanguage,
      universalSetTimerCommands,
      universalRemoveTimerCommands,
      parseVoiceCommandList,
    } = voiceCommandsModule);
  } catch {
    location.reload();
    return;
  }

  await initializeState();
  await loadLocaleOverride(getState().uiLanguage);
  await resolveCurrentTabId();

  // The site profile also drives settings and site-specific styles.
  document.documentElement.setAttribute('data-vtt-site', SITE_ID);
  if (SITE_ID === 'qwen') {
    initQwenDarkTheme();
  }
  let state = getState();
  let silenceCountdownIntervalId = null;
  let silenceDeadlineTimestamp = null;
  let silenceTimerIndicator = null;
  let silenceTimerProgress = null;
  let silenceTimerValue = null;
  let isTimerPaused = false;
  // Declared before the awaits below — message/recognition handlers may run
  // while setupModal is still awaiting, and TDZ access would throw.
  let isPushToTalkActive = false;
  let wasAlreadyListeningBeforePTT = false;

  const isAutoSendOnSilenceEnabled = () => Boolean(state.isAutoSendOnSilenceEnabled);

  const getNormalizedAutoSendSilenceDelaySec = () => {
    const parsedDelay = Number(state.autoSendSilenceDelaySec);
    if (!Number.isFinite(parsedDelay)) {
      return AUTO_SEND_SILENCE_DEFAULT_SEC;
    }
    return Math.min(AUTO_SEND_SILENCE_MAX_SEC, Math.max(AUTO_SEND_SILENCE_MIN_SEC, Math.round(parsedDelay)));
  };

  const hideSilenceTimerIndicator = () => {
    if (silenceTimerIndicator) {
      silenceTimerIndicator.classList.remove('show');
    }
  };

  const removeSilenceTimerIndicator = () => {
    if (silenceTimerIndicator?.isConnected) {
      silenceTimerIndicator.remove();
    }
    silenceTimerIndicator = null;
    silenceTimerProgress = null;
    silenceTimerValue = null;
  };

  const ensureSilenceTimerIndicator = () => {
    if (!silenceTimerIndicator) {
      silenceTimerIndicator = document.createElement('div');
      silenceTimerIndicator.classList.add('silence-send-timer');
      silenceTimerIndicator.title = t('timerTitle');
      // Base position at origin — actual offset is applied via transform.
      silenceTimerIndicator.style.left = '0px';
      silenceTimerIndicator.style.top = '0px';
      silenceTimerIndicator.style.zIndex = '10000';

      silenceTimerProgress = document.createElement('div');
      silenceTimerProgress.classList.add('silence-send-timer-progress');

      silenceTimerValue = document.createElement('div');
      silenceTimerValue.classList.add('silence-send-timer-value');
      silenceTimerValue.textContent = '0';

      silenceTimerIndicator.appendChild(silenceTimerProgress);
      silenceTimerIndicator.appendChild(silenceTimerValue);
      document.body.appendChild(silenceTimerIndicator);

      silenceTimerIndicator.addEventListener('click', () => {
        if (isTimerPaused) {
          resumeSilenceCountdown();
        } else {
          pauseSilenceCountdown();
        }
      });
    }

    if (!silenceTimerIndicator.isConnected) {
      document.body.appendChild(silenceTimerIndicator);
    }
  };

  // Cached send button reference — avoids querySelector on every second tick.
  // Invalidated when a site re-renders its composer (detected via scheduleRebind).
  let cachedSendButton = null;

  const isUsableSendButton = (button) => button.getClientRects().length > 0
    && !button.disabled
    && button.getAttribute('aria-disabled') !== 'true'
    && !button.closest('.mainMenu-container, .floating-button-container, .modal, .modal-overlay, .onboarding-tooltip, .silence-send-timer');

  // Locale-independent fallback: aria-label based selectors miss whenever the
  // site UI is not English, so as a last resort we look inside the composer's
  // own form/container for a submit button or the rightmost icon button.
  const SEND_WORD_RE = /send|submit|отправ|enviar|envoyer|senden|invia|보내|전송|发送|發送|送信|भेज/i;

  const findComposerSendButton = () => {
    const input = getInputField();
    if (!input) {
      return null;
    }
    const scope = input.closest('form')
      || input.parentElement?.parentElement?.parentElement
      || null;
    if (!scope) {
      return null;
    }
    const buttons = [...scope.querySelectorAll('button, [role="button"]')]
      .filter(isUsableSendButton)
      .filter((b) => !b.closest('.mainMenu-container, .floating-button-container'));
    if (!buttons.length) {
      return null;
    }
    const submit = buttons.find((b) => (b.type || '').toLowerCase() === 'submit');
    if (submit) {
      return submit;
    }
    const labeled = buttons.find((b) =>
      SEND_WORD_RE.test(b.getAttribute('aria-label') || '') || SEND_WORD_RE.test(b.title || ''));
    if (labeled) {
      return labeled;
    }
    // Rightmost button roughly level with the input — chat composers place
    // the send control at the trailing edge of the input row.
    const inputRect = input.getBoundingClientRect();
    const row = buttons.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.top < inputRect.bottom + 40 && r.bottom > inputRect.top - 40;
    });
    if (!row.length) {
      return null;
    }
    row.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);
    return row[0];
  };

  const getSendButton = () => {
    if (cachedSendButton && document.contains(cachedSendButton)) {
      return cachedSendButton;
    }
    cachedSendButton = findVisibleMatch(
      [...ACTIVE_SITE_PROFILE.sends, ...COMMON_SEND_SELECTORS],
      isUsableSendButton
    ) || findComposerSendButton();
    if (!cachedSendButton && SITE_ID === 'deepseek') {
      // DeepSeek: the send button is a div.ds-icon-button whose hashed class
      // and aria attributes change between releases. Find button-like
      // controls near the composer — send sits at its bottom-right corner —
      // and take the closest visible one.
      const input = getInputField();
      let scope = input?.closest('form') || null;
      if (!scope) {
        for (let el = input?.parentElement; el && el !== document.body; el = el.parentElement) {
          if (el.querySelector('.ds-icon-button, [role="button"], button')) {
            scope = el;
            break;
          }
        }
      }
      const candidates = [
        ...(scope || document).querySelectorAll('.ds-icon-button, [role="button"], button'),
      ].filter(isUsableSendButton);
      if (input && candidates.length) {
        const rect = input.getBoundingClientRect();
        let best = null;
        let bestDist = Infinity;
        for (const b of candidates) {
          const r = b.getBoundingClientRect();
          const d = Math.hypot(r.right - rect.right, r.top - rect.bottom);
          if (d < bestDist) {
            bestDist = d;
            best = b;
          }
        }
        cachedSendButton = best;
      }
    }
    return cachedSendButton;
  };

  const invalidateSendButtonCache = () => {
    cachedSendButton = null;
  };

  const renderSilenceTimer = () => {
    if (!isAutoSendOnSilenceEnabled()) {
      removeSilenceTimerIndicator();
      return;
    }

    // Nothing to send — never show the countdown over an empty composer,
    // active or paused. Covers the moments right after a successful send,
    // before the 1s interval tick would get around to cleaning up.
    if (!readInputValue().trim()) {
      hideSilenceTimerIndicator();
      return;
    }

    // The countdown must stay visible even when the send button is not
    // detected — otherwise the user hears the warning beeps but sees
    // nothing. Fall back to anchoring next to the floating mic button.
    const sendButton = getSendButton();
    ensureSilenceTimerIndicator();

    // Position the timer next to the send button (or the mic button as a
    // fallback). We use a single getBoundingClientRect call and apply via
    // transform (GPU-friendly) so the countdown does not trigger layout
    // reflow every second.
    const anchor = sendButton || floatingMicButton;
    const rect = anchor.getBoundingClientRect();
    // Clamp into the viewport: rect.left - 78 goes negative when the anchor
    // sits near the left edge (user-dragged mic, narrow layouts).
    const targetX = Math.max(4, Math.min(Math.round(rect.left - 78), window.innerWidth - 34));
    const targetY = Math.max(4, Math.min(Math.round(rect.top + (rect.height - 30) / 2), window.innerHeight - 34));
    silenceTimerIndicator.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    silenceTimerIndicator.classList.toggle('no-send-button', !sendButton);

    if (isTimerPaused) {
      silenceTimerIndicator.classList.add('paused');
      silenceTimerIndicator.classList.add('show');
      return;
    }

    if (!silenceDeadlineTimestamp) {
      removeSilenceTimerIndicator();
      return;
    }

    silenceTimerIndicator.classList.remove('paused');

    const delaySec = getNormalizedAutoSendSilenceDelaySec();
    const remainingMs = Math.max(0, silenceDeadlineTimestamp - Date.now());
    const remainingSec = Math.ceil(remainingMs / 1000);
    const progress = Math.max(0, Math.min(1, remainingMs / (delaySec * 1000)));

    silenceTimerValue.textContent = String(remainingSec);
    silenceTimerProgress.style.setProperty('--silence-progress', String(progress));
    silenceTimerIndicator.classList.add('show');
  };

  const stopSilenceCountdown = () => {
    if (silenceCountdownIntervalId) {
      clearInterval(silenceCountdownIntervalId);
      silenceCountdownIntervalId = null;
    }
    silenceDeadlineTimestamp = null;
    isTimerPaused = false;
    pausedRemainingMs = null;
    lastCountdownBeepSec = null;
    hideSilenceTimerIndicator();
  };

  const stopRecognitionLocally = () => {
    if (!recognition) {
      return;
    }
    cancelPendingInterimCommit();
    shouldAutoRestart = false;
    networkRetryCount = 0;
    if (networkRetryTimer) {
      clearTimeout(networkRetryTimer);
      networkRetryTimer = null;
    }
    // Call stop() unconditionally: after a 'network' error the flag is already
    // false while the object may still be stopping — skipping stop() would
    // make a later start() throw InvalidStateError.
    try {
      recognition.stop();
    } catch {
      // Already stopped — nothing to do. Without this the exception aborts
      // the caller's click handler and the mic looks stuck ON.
    }
    isRecognitionRunning = false;
    // If a PTT session is stopped via mic click / send / another tab, clear
    // its flags too — otherwise keyup would hit the early-return path and
    // the 'ptt-active' class would linger on the button.
    isPushToTalkActive = false;
    wasAlreadyListeningBeforePTT = false;
    floatingMicButton.classList.remove('ptt-active');
    stopSilenceCountdown();
    setState({isListening: false});
  };

  let pausedRemainingMs = null;

  const pauseSilenceCountdown = () => {
    isTimerPaused = true;
    pausedRemainingMs = silenceDeadlineTimestamp
      ? Math.max(0, silenceDeadlineTimestamp - Date.now())
      : null;
    silenceDeadlineTimestamp = null;
    renderSilenceTimer();
  };

  const resumeSilenceCountdown = () => {
    if (!isRecognitionRunning || !isAutoSendOnSilenceEnabled()) {
      return;
    }
    if (!readInputValue().trim()) {
      // Nothing left to send — stay paused silently instead of counting
      // down to an empty send.
      stopSilenceCountdown();
      return;
    }
    isTimerPaused = false;
    const delaySec = getNormalizedAutoSendSilenceDelaySec();
    const remaining = pausedRemainingMs ?? delaySec * 1000;
    pausedRemainingMs = null;
    silenceDeadlineTimestamp = Date.now() + Math.min(remaining, delaySec * 1000);
    renderSilenceTimer();
  };

  let isAutoSending = false;
  let sendDisabledRetryCount = 0;
  let autoSendFailCount = 0;
  let autoSendAudioCtx = null;

  // Reuse one AudioContext — creating it per send leaks contexts and can
  // hit the browser's limit after repeated auto-sends.
  const playAutoSendBeep = (frequency = 880) => {
    try {
      autoSendAudioCtx = autoSendAudioCtx ||
        new (window.AudioContext || window.webkitAudioContext)();
      const ctx = autoSendAudioCtx;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {
      // AudioContext may not be available — silently ignore.
    }
  };

  // Some send controls (DeepSeek's div-button) react to pointer events, not
  // a plain click — replay the whole sequence so any handler fires.
  const triggerSendClick = (sendButton) => {
    const opts = {bubbles: true, cancelable: true, view: window};
    try {
      sendButton.dispatchEvent(new PointerEvent('pointerdown', opts));
      sendButton.dispatchEvent(new MouseEvent('mousedown', opts));
      sendButton.dispatchEvent(new PointerEvent('pointerup', opts));
      sendButton.dispatchEvent(new MouseEvent('mouseup', opts));
    } catch {}
    sendButton.click();
  };

  // Standard submit path for chat composers that bind to the Enter key.
  const dispatchEnterToInput = (el) => {
    const opts = {key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true};
    el.dispatchEvent(new KeyboardEvent('keydown', opts));
    el.dispatchEvent(new KeyboardEvent('keypress', opts));
    el.dispatchEvent(new KeyboardEvent('keyup', opts));
  };

  const attemptAutoSendOnSilence = () => {
    if (isAutoSending) {
      return;
    }
    if (!isAutoSendOnSilenceEnabled()) {
      stopSilenceCountdown();
      return;
    }

    const input = getInputField();
    const inputValue = readInputValue().trim();

    if (!input || !inputValue) {
      stopSilenceCountdown();
      return;
    }

    const sendButton = getSendButton();
    if (sendButton) {
      const isSendDisabled = sendButton.disabled || sendButton.getAttribute('aria-disabled') === 'true';
      if (isSendDisabled) {
        // Sites sometimes enable the button a beat after the text lands —
        // retry briefly instead of dropping the user's countdown. Give up
        // only after ~2s of a consistently disabled button.
        sendDisabledRetryCount = (sendDisabledRetryCount || 0) + 1;
        if (sendDisabledRetryCount <= 4) {
          silenceDeadlineTimestamp = Date.now() + 500;
          return;
        }
        sendDisabledRetryCount = 0;
        stopSilenceCountdown();
        return;
      }
    }
    sendDisabledRetryCount = 0;

    // Even with no detected button every supported composer submits on
    // Enter — executeSend falls back to it when there is nothing to click.
    executeSend(input, sendButton);
  };

  // Shared send flow used by both the silence auto-send and the "send" voice
  // command: click the site's send button, fall back to Enter for composers
  // that bind to keyboard, then reset or rebase transcripts depending on
  // whether the site actually consumed the text.
  const executeSend = (input, sendButton) => {
    isAutoSending = true;
    silenceDeadlineTimestamp = null;
    stopSilenceCountdown();

    // Play a short beep if the sound option is enabled.
    if (Boolean(getState().soundOnAutoSend)) {
      playAutoSendBeep();
    }

    // Snapshot the text being sent — BEFORE the click: a composer that
    // clears synchronously would otherwise leave an empty snapshot, killing
    // the Enter fallback and corrupting the sent/unsent verdict. The
    // verification below runs 100-400ms later — with continuous dictation
    // the user is often already speaking the NEXT message by then, and naive
    // checks can't tell leftover-unsent text apart from fresh speech: Enter
    // would fire the half-dictated next message prematurely, and
    // clearRecognizedText would wipe it entirely.
    const sentSnapshot = readInputValue().trim();

    if (sendButton) {
      triggerSendClick(sendButton);
    }

    // Some composers (DeepSeek) bind sending to pointer events or Enter —
    // if the click didn't clear the field, press Enter as a fallback, then
    // only wipe transcripts when the site actually consumed the text.
    // Clicked buttons clear the composer asynchronously — give the site a
    // bit longer before judging, otherwise Enter fires into an already-sent
    // composer and can send a duplicate. The Enter-primary path (no button)
    // needs no such wait.
    const enterFallbackDelay = sendButton ? 260 : 120;
    setTimeout(() => {
      // Enter fallback only when the field is completely unchanged — same
      // text, nothing consumed, nothing new. Fresh speech means the user is
      // already mid-next-message: Enter here would send it half-finished.
      if (readInputValue().trim() && readInputValue().trim() === sentSnapshot) {
        dispatchEnterToInput(getInputField() || input);
      }
      setTimeout(() => {
        // The send consumed the text when the field no longer holds the
        // snapshot. Fresh post-send speech never starts with it (the site
        // cleared the composer), while a failed send keeps it as a prefix.
        const nowText = readInputValue().trim();
        const unsent = Boolean(nowText) && Boolean(sentSnapshot) && nowText.startsWith(sentSnapshot);
        // In both outcomes rebase is the correct end state: whatever the
        // composer holds now — leftover text or fresh post-send speech —
        // becomes the new base, while accumulated transcript chunks reset.
        // clearRecognizedText would destroy speech that arrived after the
        // send; rebase preserves it.
        rebaseTranscriptsFromCurrentInput();
        // When the send went through the button click, the click listener
        // already manages the mic; an Enter-only send needs an explicit stop.
        const sent = !unsent;
        const sessionActive = isRecognitionRunning || shouldAutoRestart;
        const keepMicOn = sessionActive && Boolean(getState().keepMicOnAfterAutoSend);
        if (sent && sessionActive && !keepMicOn) {
          stopRecognitionLocally();
          floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
        }
        isAutoSending = false;
        // Cap consecutive failures: without it a broken composer would be
        // retried every delay cycle forever — endless beeps and Enter
        // dispatches while the user is away. Fresh speech resets the count
        // (see pushTextChunk), as does any successful send.
        autoSendFailCount = sent ? 0 : autoSendFailCount + 1;
        if (isRecognitionRunning && autoSendFailCount < 3 && (keepMicOn || readInputValue().trim())) {
          // keepMicOn: countdown for the next message. Unsent text: the send
          // failed but dictation continues — the countdown must not die with
          // text still sitting in the composer.
          startSilenceCountdown();
        }
      }, 120);
    }, enterFallbackDelay);
  };

  let lastSilenceCountdownRender = 0;
  let lastCountdownBeepSec = null;

  // Countdown warning: a short beep on each of the last N seconds before the
  // auto-send fires (N = 3 or 5, configurable). Pitch rises toward the end —
  // the final second is 1100Hz, each earlier second is 100Hz lower.
  const getCountdownBeepFrequency = (remainingSec) => 1100 - (remainingSec - 1) * 100;

  const startSilenceCountdown = () => {
    if (!isRecognitionRunning || !isAutoSendOnSilenceEnabled()) {
      stopSilenceCountdown();
      return;
    }

    // Nothing to send — the countdown only makes sense with text in the input.
    const inputField = getInputField();
    if (!inputField || !readInputValue().trim()) {
      stopSilenceCountdown();
      return;
    }

    if (isTimerPaused) {
      renderSilenceTimer();
      return;
    }

    const delaySec = getNormalizedAutoSendSilenceDelaySec();
    silenceDeadlineTimestamp = Date.now() + delaySec * 1000;
    lastCountdownBeepSec = null;

    if (!silenceCountdownIntervalId) {
      silenceCountdownIntervalId = setInterval(() => {
        // Field was cleared manually — no point counting down to send nothing.
        const currentInput = getInputField();
        if (!currentInput || !readInputValue().trim()) {
          stopSilenceCountdown();
          return;
        }
        renderSilenceTimer();
        if (!silenceDeadlineTimestamp) {
          return;
        }
        if (Boolean(getState().soundOnCountdownWarning)) {
          const warningSec = Number(getState().countdownWarningSec) || 3;
          const remainingSec = Math.ceil(Math.max(0, silenceDeadlineTimestamp - Date.now()) / 1000);
          // remainingSec < lastCountdownBeepSec keeps one beep per second even
          // if a 1s interval tick lands late and skips a number.
          if (remainingSec >= 1 && remainingSec <= warningSec &&
              (lastCountdownBeepSec === null || remainingSec < lastCountdownBeepSec)) {
            lastCountdownBeepSec = remainingSec;
            playAutoSendBeep(getCountdownBeepFrequency(remainingSec));
          }
        }
        if (Date.now() >= silenceDeadlineTimestamp) {
          attemptAutoSendOnSilence();
        }
      }, 1000);
    }

    const now = Date.now();
    if (now - lastSilenceCountdownRender > 300) {
      lastSilenceCountdownRender = now;
      renderSilenceTimer();
    }
  };

  const syncSilenceCountdownWithState = () => {
    if (!isAutoSendOnSilenceEnabled()) {
      stopSilenceCountdown();
      return;
    }

    if (silenceDeadlineTimestamp) {
      const delaySec = getNormalizedAutoSendSilenceDelaySec();
      silenceDeadlineTimestamp = Math.min(silenceDeadlineTimestamp, Date.now() + delaySec * 1000);
    }

    renderSilenceTimer();
  };

  const container = createContainer();
  const floatingMicButton = createButton(micButtonImgOff);
  floatingMicButton.setAttribute('aria-label', t('micButtonLabel'));
  floatingMicButton.setAttribute('role', 'button');
  const floatingClearButton = createButton(floatingClearButtonImg);
  floatingClearButton.setAttribute('aria-label', t('clearButtonLabel'));
  floatingClearButton.setAttribute('role', 'button');
  const settingsButton = createButton(settingsButtonImg);
  settingsButton.setAttribute('aria-label', t('settingsButtonLabel'));
  settingsButton.setAttribute('role', 'button');
  const languageOptions = languages.map(lang => ({value: lang.code, text: lang.name}));
  const languageSelector = createSelect(languageOptions);
  languageSelector.setAttribute('aria-label', t('languageSelectorLabel'));

  // Add drag handle to container
  const dragHandle = document.createElement('div');
  dragHandle.classList.add('drag-handle');
  container.appendChild(dragHandle);

  // Add collapse/expand toggle strip
  const collapseToggle = document.createElement('button');
  collapseToggle.classList.add('collapse-toggle');

  const updateToggleArrow = () => {
    const isMinimized = container.classList.contains('minimized');
    collapseToggle.textContent = isMinimized ? '<' : '>';
    collapseToggle.title = isMinimized ? t('expandPanel') : t('collapsePanel');
  };

  const toggleMinimize = () => {
    const wasMinimized = container.classList.contains('minimized');
    const isMinimized = container.classList.toggle('minimized');
    setState({ isPanelMinimized: isMinimized });
    updateToggleArrow();

    // If expanding and panel is near edge, push it back into view
    if (wasMinimized && !isMinimized) {
      requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        let newLeft = container.offsetLeft;
        let newTop = container.offsetTop;
        let moved = false;

        if (rect.right > window.innerWidth) {
          newLeft = Math.max(0, window.innerWidth - rect.width);
          moved = true;
        }
        if (rect.bottom > window.innerHeight) {
          newTop = Math.max(0, window.innerHeight - rect.height);
          moved = true;
        }
        if (rect.left < 0) {
          newLeft = 0;
          moved = true;
        }
        if (rect.top < 0) {
          newTop = 0;
          moved = true;
        }

        if (moved) {
          container.style.left = `${newLeft}px`;
          container.style.top = `${newTop}px`;
          setState({ panelX: newLeft, panelY: newTop });
        }
      });
    }
  };

  collapseToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMinimize();
  });

  container.appendChild(collapseToggle);

  const floatingButtonContainer = document.createElement('div');
  floatingButtonContainer.id = 'floatingMicButtonContainer';
  floatingButtonContainer.classList.add('floating-button-container');
  floatingButtonContainer.appendChild(floatingMicButton);
  floatingButtonContainer.appendChild(floatingClearButton);
  document.body.appendChild(floatingButtonContainer);

  const updateFloatingButtonPosition = (x, y) => {
    // Clear CSS right/bottom fallback so left/top take effect.
    floatingButtonContainer.style.right = 'auto';
    floatingButtonContainer.style.bottom = 'auto';
    floatingButtonContainer.style.left = `${x}px`;
    floatingButtonContainer.style.top = `${y}px`;
    setState({floatingButtonX: x, floatingButtonY: y});
  };

  // True when the element at (x, y) is fully outside the current viewport.
  const isOffscreen = (x, y, width, height) =>
    x + width < 0 || y + height < 0 || x > window.innerWidth || y > window.innerHeight;

  // Clamp a position so the element stays fully inside the viewport.
  const clampToViewport = (x, y, width, height) => ({
    x: Math.max(0, Math.min(x, Math.max(0, window.innerWidth - width))),
    y: Math.max(0, Math.min(y, Math.max(0, window.innerHeight - height))),
  });

  // Drag near a screen edge docks the element flush to it — handy when the
  // controls get in the way and the user pushes them aside.
  const SNAP_EDGE_PX = 24;
  const snapToEdges = (x, y, width, height) => ({
    x: x <= SNAP_EDGE_PX ? 0 : (x + width >= window.innerWidth - SNAP_EDGE_PX ? window.innerWidth - width : x),
    y: y <= SNAP_EDGE_PX ? 0 : (y + height >= window.innerHeight - SNAP_EDGE_PX ? window.innerHeight - height : y),
  });

  // Old storage may hold non-numeric leftovers (e.g. "500px" strings or
  // null) — NaN makes style.left an invalid value and the element falls
  // back to its static position on the left edge. Normalize first.
  const parsePos = (v) => {
    const n = typeof v === 'string' ? parseFloat(v) : v;
    return Number.isFinite(n) ? n : undefined;
  };

  // Default placement for the very first run (no saved position): center
  // of the viewport. `shiftX` places an element to the left of its
  // neighbour so the controls sit side by side.
  const getDefaultAnchoredPosition = (width, height, shiftX = 0) => {
    const x = (window.innerWidth - width) / 2 - shiftX;
    const y = (window.innerHeight - height) / 2;
    return clampToViewport(x, y, width, height);
  };

  // If the mic would overlap the panel, park it on a free side — preferring
  // left, then right, then above, then below the panel.
  const resolveMicPanelOverlap = (x, y, w, h) => {
    const pr = container.getBoundingClientRect();
    const overlaps = (px, py) =>
      !(px + w <= pr.left - 4 || px >= pr.right + 4 || py + h <= pr.top - 4 || py >= pr.bottom + 4);
    if (!overlaps(x, y)) return {x, y};
    const candidates = [
      {x: pr.left - w - 8, y: pr.top + pr.height / 2 - h / 2},
      {x: pr.right + 8, y: pr.top + pr.height / 2 - h / 2},
      {x: pr.left + pr.width / 2 - w / 2, y: pr.top - h - 8},
      {x: pr.left + pr.width / 2 - w / 2, y: pr.bottom + 8},
    ];
    for (const c of candidates) {
      const clamped = clampToViewport(c.x, c.y, w, h);
      if (!overlaps(clamped.x, clamped.y)) return clamped;
    }
    return {x, y};
  };

  // Mic defaults to the left of the panel (panel width is unknown until
  // initPanel runs), so initFloatingButtonPosition is invoked after it.
  const initFloatingButtonPosition = () => {
    try {
      const {floatingButtonX, floatingButtonY} = getState();
      const savedX = parsePos(floatingButtonX);
      const savedY = parsePos(floatingButtonY);
      const w = floatingButtonContainer.offsetWidth;
      const h = floatingButtonContainer.offsetHeight;
      const shiftX = container.offsetWidth + 8;
      const target = (savedX === undefined || savedY === undefined ||
          isOffscreen(savedX, savedY, w, h))
        ? getDefaultAnchoredPosition(w, h, shiftX)
        : clampToViewport(savedX, savedY, w, h);
      // left/top are written together with clearing right/bottom inside
      // updateFloatingButtonPosition; if this throws, the CSS fallback
      // keeps the mic in the bottom-right corner.
      const resolved = resolveMicPanelOverlap(target.x, target.y, w, h);
      updateFloatingButtonPosition(resolved.x, resolved.y);
    } catch (e) {
      console.warn('[VoiceToText] Mic init failed, using CSS fallback:', e);
    }
  };

  // Always use custom mode - allow dragging to any position
  const initPanel = () => {
    try {
      const { panelX, panelY, isPanelMinimized } = getState();

      const w = container.offsetWidth;
      const h = container.offsetHeight;
      const savedX = parsePos(panelX);
      const savedY = parsePos(panelY);

      let target;
      let shouldSave = false;
      if (savedX === undefined || savedY === undefined ||
          isOffscreen(savedX, savedY, w, h)) {
        target = getDefaultAnchoredPosition(w, h);
        shouldSave = true;
      } else {
        target = clampToViewport(savedX, savedY, w, h);
        shouldSave = target.x !== panelX || target.y !== panelY;
      }

      // Write left/top together with clearing right/bottom. If anything
      // above throws, the CSS default keeps the panel in the bottom-right
      // corner instead of falling back to the static position (left edge).
      container.style.left = `${target.x}px`;
      container.style.top = `${target.y}px`;
      container.style.right = 'auto';
      container.style.bottom = 'auto';
      container.classList.add('position-custom', 'draggable');

      // setState notifies subscribers — run it last and never let a
      // listener failure leave the panel unpositioned.
      try {
        if (shouldSave) setState({ panelX: target.x, panelY: target.y });
      } catch (e) {
        console.warn('[VoiceToText] Failed to persist panel position:', e);
      }

      // Restore minimized state
      if (isPanelMinimized) {
        container.classList.add('minimized');
      }
      updateToggleArrow();
    } catch (e) {
      console.warn('[VoiceToText] Panel init failed, using CSS fallback:', e);
    }
  };

  // Panel drag functionality
  let isPanelDragging = false;
  let panelDragStartX, panelDragStartY;
  let panelInitialX, panelInitialY;
  let panelDragDeltaX = 0;
  let panelDragDeltaY = 0;

  const constrainPanelPosition = (x, y) => {
    const maxX = window.innerWidth - container.offsetWidth;
    const maxY = window.innerHeight - container.offsetHeight;
    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY))
    };
  };

  const updatePanelPosition = (x, y) => {
    const { x: constrainedX, y: constrainedY } = constrainPanelPosition(x, y);

    // Reset conflicting CSS properties
    container.style.right = 'auto';
    container.style.bottom = 'auto';
    container.style.left = `${constrainedX}px`;
    container.style.top = `${constrainedY}px`;
  };

  container.addEventListener('mousedown', (e) => {
    // Only allow dragging in custom mode
    if (!container.classList.contains('draggable')) return;

    // Don't start drag if clicking on interactive elements
    const isInteractive = e.target.closest('select, button, option, input, a, .select, .button');
    if (isInteractive) return;

    // Prevent text selection while dragging
    e.preventDefault();

    isPanelDragging = true;
    panelDragStartX = e.clientX;
    panelDragStartY = e.clientY;
    panelInitialX = container.offsetLeft;
    panelInitialY = container.offsetTop;
    panelDragDeltaX = 0;
    panelDragDeltaY = 0;
    container.classList.add('dragging');
    container.style.cursor = 'grabbing';
    container.style.userSelect = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isPanelDragging) return;

    panelDragDeltaX = e.clientX - panelDragStartX;
    panelDragDeltaY = e.clientY - panelDragStartY;

    // Use transform for GPU-accelerated movement (no layout reflow per frame).
    // Final left/top is committed only once on mouseup.
    container.style.transform = `translate3d(${panelDragDeltaX}px, ${panelDragDeltaY}px, 0)`;
  });

  document.addEventListener('mouseup', () => {
    if (isPanelDragging) {
      isPanelDragging = false;

      // Commit final position: base + delta, clamped to viewport, then
      // snapped to a screen edge when released near one.
      const finalX = panelInitialX + panelDragDeltaX;
      const finalY = panelInitialY + panelDragDeltaY;
      const { x: clampedX, y: clampedY } = constrainPanelPosition(finalX, finalY);
      const { x: constrainedX, y: constrainedY } = snapToEdges(
        clampedX, clampedY, container.offsetWidth, container.offsetHeight);

      // Reset transform BEFORE removing .dragging class so the reset
      // happens with transition disabled (no "snap-back" animation).
      container.style.transform = '';
      container.style.right = 'auto';
      container.style.bottom = 'auto';
      container.style.left = `${constrainedX}px`;
      container.style.top = `${constrainedY}px`;
      // Force reflow so the transform reset is committed without transition
      void container.offsetHeight;
      container.classList.remove('dragging');
      container.style.cursor = 'move';
      container.style.userSelect = '';

      // Save position only once at drag end
      setState({ panelX: constrainedX, panelY: constrainedY });

      panelDragDeltaX = 0;
      panelDragDeltaY = 0;
    }
  });

  // Message listener for position changes from modal
  try {
    chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
      switch (request.action) {
        case 'centerPanel':
          container.classList.add('position-custom', 'draggable');
          // Reset conflicting CSS properties
          container.style.right = 'auto';
          container.style.bottom = 'auto';
          // Center the panel
          const centerX = window.innerWidth / 2 - container.offsetWidth / 2;
          const centerY = window.innerHeight / 2 - container.offsetHeight / 2;
          container.style.left = `${centerX}px`;
          container.style.top = `${centerY}px`;
          setState({ panelX: centerX, panelY: centerY });
          // Centering the panel may drop it onto the mic — move the mic aside.
          {
            const micW = floatingButtonContainer.offsetWidth;
            const micH = floatingButtonContainer.offsetHeight;
            const resolved = resolveMicPanelOverlap(
              floatingButtonContainer.offsetLeft, floatingButtonContainer.offsetTop, micW, micH);
            updateFloatingButtonPosition(resolved.x, resolved.y);
          }
          sendResponse({ success: true });
          return true;
        case 'centerMic': {
          const micW = floatingButtonContainer.offsetWidth;
          const micH = floatingButtonContainer.offsetHeight;
          const micCenterX = window.innerWidth / 2 - micW / 2;
          const micCenterY = window.innerHeight / 2 - micH / 2;
          // Centering must not drop the mic on top of the panel.
          const resolved = resolveMicPanelOverlap(micCenterX, micCenterY, micW, micH);
          updateFloatingButtonPosition(resolved.x, resolved.y);
          sendResponse({ success: true });
          return true;
        }
        case 'openSettings':
          openModal();
          sendResponse({ success: true });
          return true;
        case 'stopRecognitionIfActive':
          stopRecognitionLocally();
          floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
          sendResponse({ success: true });
          return true;
        default:
          return false;
      }
    });
  } catch (e) {
    console.warn('[VoiceToText] Extension context invalidated, reloading page');
    location.reload();
  }

  let isDragging = false;
  let startX, startY;
  let dragInitialLeft, dragInitialTop;
  let dragDeltaX = 0;
  let dragDeltaY = 0;
  // A real drag ends with a click event on the button — suppress that click
  // so repositioning the mic never toggles dictation or clears the input.
  let suppressClickAfterDrag = false;
  const DRAG_CLICK_THRESHOLD_PX = 4;

  floatingButtonContainer.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    dragInitialLeft = floatingButtonContainer.offsetLeft;
    dragInitialTop = floatingButtonContainer.offsetTop;
    dragDeltaX = 0;
    dragDeltaY = 0;
    // If a previous drag ended without a click (released off-element), the
    // flag would stay armed and swallow the next real click — reset here.
    suppressClickAfterDrag = false;
    floatingButtonContainer.classList.add('dragging');
    floatingButtonContainer.style.willChange = 'transform';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragDeltaX = e.clientX - startX;
    dragDeltaY = e.clientY - startY;
    // GPU-accelerated movement via transform (no layout reflow per frame).
    floatingButtonContainer.style.transform = `translate3d(${dragDeltaX}px, ${dragDeltaY}px, 0)`;
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      suppressClickAfterDrag = Math.abs(dragDeltaX) > DRAG_CLICK_THRESHOLD_PX ||
        Math.abs(dragDeltaY) > DRAG_CLICK_THRESHOLD_PX;

      // Commit final position: base + delta, clamped to viewport.
      const finalX = dragInitialLeft + dragDeltaX;
      const finalY = dragInitialTop + dragDeltaY;
      const maxX = window.innerWidth - floatingButtonContainer.offsetWidth;
      const maxY = window.innerHeight - floatingButtonContainer.offsetHeight;
      const { x: clampedX, y: clampedY } = snapToEdges(
        Math.max(0, Math.min(finalX, maxX)), Math.max(0, Math.min(finalY, maxY)),
        floatingButtonContainer.offsetWidth, floatingButtonContainer.offsetHeight);

      // Reset transform BEFORE removing .dragging class so the reset
      // happens with transition disabled (no "snap-back" animation).
      floatingButtonContainer.style.transform = '';
      floatingButtonContainer.style.right = 'auto';
      floatingButtonContainer.style.bottom = 'auto';
      floatingButtonContainer.style.left = `${clampedX}px`;
      floatingButtonContainer.style.top = `${clampedY}px`;
      // Force reflow so the transform reset is committed without transition
      void floatingButtonContainer.offsetHeight;
      floatingButtonContainer.classList.remove('dragging');
      floatingButtonContainer.style.willChange = 'auto';

      // Save position only once at drag end
      setState({ floatingButtonX: clampedX, floatingButtonY: clampedY });

      dragDeltaX = 0;
      dragDeltaY = 0;
    }
  });

  const bindSendButtonClearIfNeeded = () => {
    const sendButton = getSendButton();
    if (!sendButton || sendButton.hasAttribute(SEND_BOUND_ATTR)) {
      return;
    }

    sendButton.setAttribute(SEND_BOUND_ATTR, 'true');
    sendButton.addEventListener('click', () => {
      // Our own programmatic click during auto-send: executeSend's
      // completion block owns transcripts and the mic lifecycle — acting
      // here too would stop the mic even when the send ends up failing.
      if (isAutoSending) return;
      // Keep microphone on after auto-send if the option is enabled.
      // shouldAutoRestart also counts as "on": between onend and the deferred
      // restart isRecognitionRunning is false while a restart timer is armed —
      // stopping only on the flag would let the mic resurrect itself.
      const sessionActive = isRecognitionRunning || shouldAutoRestart;
      const keepMicOn = sessionActive && isAutoSending && Boolean(getState().keepMicOnAfterAutoSend);
      if (sessionActive && !keepMicOn) {
        stopRecognitionLocally();
        floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
      }
      stopSilenceCountdown();
      resetTranscriptState();
    });
  };

  const bindInputEnterIfNeeded = () => {
    const input = getInputField();
    if (!input || input.hasAttribute(INPUT_BOUND_ATTR)) {
      return;
    }

    input.setAttribute(INPUT_BOUND_ATTR, 'true');
    input.addEventListener('keydown', (event) => {
      // Our own synthetic Enter during auto-send: the completion block
      // manages transcripts and the mic lifecycle itself.
      if (isAutoSending) return;
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        if (isRecognitionRunning || shouldAutoRestart) {
          stopRecognitionLocally();
          floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
        }
        stopSilenceCountdown();
        resetTranscriptState();
      }
      if (event.key === 'Enter' && event.shiftKey && !event.isComposing && isRecognitionRunning) {
        setTimeout(() => rebaseTranscriptsFromCurrentInput(), 0);
      }
    });
  };

  // Debounced rebinding of send button and input listeners.
  // ChatGPT is a heavy SPA — DOM mutates constantly, so we batch checks
  // instead of running querySelector on every mutation event.
  let rebindScheduled = false;
  const scheduleRebind = () => {
    if (rebindScheduled) return;
    rebindScheduled = true;
    requestAnimationFrame(() => {
      rebindScheduled = false;
      // Invalidate cached elements — the site may have replaced the composer/form.
      invalidateInputFieldCache();
      invalidateSendButtonCache();
      bindSendButtonClearIfNeeded();
      bindInputEnterIfNeeded();
    });
  };

  // Observe the main content area (not the entire body) for re-renders of the
  // textarea and send button. Chat sites stream responses and mutate body
  // constantly — observing only <main> avoids firing on unrelated DOM changes
  // (modals, overlays, streaming tokens, etc.).
  const mutationObserver = new MutationObserver(scheduleRebind);
  const observeTarget = document.querySelector('main') || document.body;
  mutationObserver.observe(observeTarget, {childList: true, subtree: true});
  // If the site ever replaces <main> entirely (SPA remount) the subtree
  // observer above would go dead on a detached node — watching body's direct
  // children is cheap (rare mutations) and catches the swap.
  if (observeTarget !== document.body) {
    mutationObserver.observe(document.body, {childList: true});
  }

  bindSendButtonClearIfNeeded();
  bindInputEnterIfNeeded();

  floatingClearButton.addEventListener('click', () => {
    if (suppressClickAfterDrag) {
      suppressClickAfterDrag = false;
      return;
    }
    clearRecognizedText();
    const input = getInputField();
    if (!input) {
      return;
    }
    input.focus();
    if ('value' in input) {
      input.setSelectionRange?.(input.value.length, input.value.length);
    } else {
      const range = document.createRange();
      range.selectNodeContents(input);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  });

  let lastFavoriteLanguages = null;
  let lastRecognitionLanguage = null;

  const updateLanguageSelector = (currentState) => {
    // Only rebuild the <option> list when the favorite languages actually
    // changed — avoids recreating DOM nodes on every unrelated setState call.
    const favoritesChanged = lastFavoriteLanguages !== currentState.favoriteLanguages;
    if (favoritesChanged) {
      languageSelector.innerHTML = '';
      currentState.favoriteLanguages.forEach(langCode => {
        const lang = languages.find(l => l.code === langCode);
        if (lang) {
          const option = document.createElement('option');
          option.value = lang.code;
          option.textContent = lang.name;
          languageSelector.appendChild(option);
        }
      });
      lastFavoriteLanguages = currentState.favoriteLanguages;
    }

    // Only update the selected value when it actually changed.
    if (lastRecognitionLanguage !== currentState.recognitionLanguage) {
      languageSelector.value = currentState.recognitionLanguage;
      lastRecognitionLanguage = currentState.recognitionLanguage;
    }
  };

  updateLanguageSelector(state);

  subscribe(() => {
    state = getState();
    updateLanguageSelector(state);
    syncSilenceCountdownWithState();
    if (recognition && state.recognitionLanguage) {
      recognition.lang = state.recognitionLanguage;
    }

    // Sync minimized state
    const shouldBeMinimized = state.isPanelMinimized;
    const isCurrentlyMinimized = container.classList.contains('minimized');
    if (shouldBeMinimized && !isCurrentlyMinimized) {
      container.classList.add('minimized');
      updateToggleArrow();
    } else if (!shouldBeMinimized && isCurrentlyMinimized) {
      container.classList.remove('minimized');
      updateToggleArrow();
    }
  });

  container.appendChild(languageSelector);
  container.appendChild(settingsButton);
  document.body.appendChild(container);

  // Wait for the stylesheet before measuring — an unstyled container is
  // full-width, so clamping a saved position would pin it to the left edge.
  await stylesReady;
  // Initialize panel position after it's in DOM
  initPanel();
  // Mic sits left of the panel — needs the panel width measured first.
  initFloatingButtonPosition();

  const modal = createModal();
  const modalOverlay = createModalOverlay();
  modalOverlay.classList.add('modal-overlay');
  document.body.appendChild(modal);
  document.body.appendChild(modalOverlay);

  // Focus-trap helpers for the settings modal (a11y).
  const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  let lastFocusedBeforeModal = null;

  const openModal = () => {
    lastFocusedBeforeModal = document.activeElement;
    // Apply theme before showing so there's no flash of wrong theme.
    const theme = getState().theme || 'system';
    const isDark = theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    // Keep in sync with applyTheme() in modal.js — same namespaced attribute.
    modal.setAttribute('data-vtt-theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-vtt-theme', isDark ? 'dark' : 'light');
    modal.style.display = 'block';
    modalOverlay.style.display = 'block';
    // Trigger entrance animation on the next frame so display:block applies first.
    requestAnimationFrame(() => modal.classList.add('modal-open'));
    // Move focus into the modal for screen-reader users.
    const firstFocusable = modal.querySelector(FOCUSABLE_SELECTOR);
    if (firstFocusable) firstFocusable.focus();
  };

  const closeModalFn = () => {
    modal.classList.remove('modal-open');
    const overlay = modalOverlay;
    // Wait for the fade-out transition before hiding completely.
    const finish = () => {
      modal.style.display = 'none';
      overlay.style.display = 'none';
      modal.removeEventListener('transitionend', finish);
    };
    modal.addEventListener('transitionend', finish);
    // Fallback in case transitionend does not fire (e.g. reduced motion).
    setTimeout(finish, 220);
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  };

  settingsButton.addEventListener('click', openModal);
  modalOverlay.addEventListener('click', closeModalFn);

  // Trap Tab/Shift+Tab inside the modal while it is open.
  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || modal.style.display !== 'block') return;
    const focusables = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const buildModalContent = () =>
    setupModal(modal, getState().favoriteLanguages, (newFavoriteLanguages) => {
      setState({favoriteLanguages: newFavoriteLanguages});
      updateLanguageSelector(state);
    }, container, updateFloatingButtonPosition, floatingButtonContainer);
  await buildModalContent();

  // Interface language switch: reload the override messages, rebuild the
  // settings modal and refresh the floating panel's localized strings —
  // all without reloading the page. Triggered both by setState (same tab)
  // and by storage.onChanged (in case another listener throws first).
  let appliedUiLanguage = getState().uiLanguage;
  let relocalizeToken = 0;
  const handleUiLanguageChange = (lang) => {
    if (!lang || lang === appliedUiLanguage) return;
    appliedUiLanguage = lang;
    const token = ++relocalizeToken;
    loadLocaleOverride(lang).then(() => {
      if (token !== relocalizeToken) return;
      floatingMicButton.setAttribute('aria-label', t('micButtonLabel'));
      floatingClearButton.setAttribute('aria-label', t('clearButtonLabel'));
      settingsButton.setAttribute('aria-label', t('settingsButtonLabel'));
      languageSelector.setAttribute('aria-label', t('languageSelectorLabel'));
      updateToggleArrow();
      if (silenceTimerIndicator) silenceTimerIndicator.title = t('timerTitle');
      // Tooltips appended to <body> (e.g. changelog) belong to the old modal
      // build — drop them before re-rendering.
      document.body.querySelectorAll('.changelog-tooltip').forEach(el => el.remove());
      modal.innerHTML = '';
      buildModalContent();
    });
  };
  subscribe(() => handleUiLanguageChange(getState().uiLanguage));
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.uiLanguage) {
        handleUiLanguageChange(changes.uiLanguage.newValue);
      }
    });
  } catch {}

  await setupWidthAdjustment(modal);

  recognition = initializeSpeechRecognition(state.recognitionLanguage);
  if (!recognition) {
    console.error('Speech recognition init failed');
    return;
  }

  // One-time review prompt: pops up next to the mic a few seconds after the
  // first successful dictation start. Store link hl follows the effective UI
  // language (settings override or browser) when we support it, else English.
  const showReviewPrompt = () => {
    setState({hasSeenReviewPrompt: true});
    const prompt = document.createElement('div');
    prompt.classList.add('onboarding-tooltip', 'review-prompt');

    const title = document.createElement('div');
    title.classList.add('onboarding-title');
    title.textContent = t('reviewPromptTitle');

    const text = document.createElement('div');
    text.classList.add('onboarding-text');
    text.textContent = t('reviewPromptText');

    const actions = document.createElement('div');
    actions.classList.add('review-prompt-actions');

    const reviewLink = document.createElement('a');
    reviewLink.classList.add('onboarding-button');
    reviewLink.href = getStoreReviewUrl();
    reviewLink.target = '_blank';
    reviewLink.rel = 'noopener noreferrer';
    reviewLink.textContent = t('reviewPromptButton');
    reviewLink.addEventListener('click', () => prompt.remove());

    const laterBtn = document.createElement('button');
    laterBtn.classList.add('review-prompt-later');
    laterBtn.textContent = t('reviewPromptLater');
    laterBtn.addEventListener('click', () => prompt.remove());

    actions.appendChild(reviewLink);
    actions.appendChild(laterBtn);
    prompt.appendChild(title);
    prompt.appendChild(text);
    prompt.appendChild(actions);
    document.body.appendChild(prompt);

    // Auto-dismiss after 20 seconds.
    setTimeout(() => prompt.remove(), 20000);
  };

  recognition.continuous = true;
  recognition.interimResults = true;

  // Any mic activation mutes dictation in every other supported chat tab —
  // only one microphone session can be active at a time.
  // SpeechRecognition is a single shared audio session per browser profile:
  // start() must wait until other tabs acknowledged their stop, plus a small
  // delay so their onend can fire and release the audio — otherwise start()
  // can silently hang while another tab still owns the session.
  const TAB_HANDOFF_DELAY_MS = 150;

  const notifyOtherTabsToStop = (onDone) => {
    const done = typeof onDone === 'function' ? onDone : () => {};
    if (typeof currentTabId !== 'number') {
      done();
      return;
    }
    try {
      chrome.runtime.sendMessage({action: 'voice-stop-other-tabs', currentTabId}, () => {
        const error = chrome.runtime.lastError;
        if (error) {
          if (String(error.message).includes('Extension context invalidated')) {
            location.reload();
            return;
          }
          console.warn('Failed to stop other tabs:', error.message);
        }
        done();
      });
    } catch (error) {
      // Extension was reloaded/updated — this content script is dead.
      // Reload so the user gets the fresh one instead of a broken mic.
      if (String(error).includes('Extension context invalidated')) {
        location.reload();
        return;
      }
      console.warn('Failed to send voice-stop-other-tabs:', error);
      done();
    }
  };

  const startRecognitionSession = ({pushToTalk = false} = {}) => {
    try {
      recognition.start();
      isRecognitionRunning = true;
      setState({isListening: true});
      floatingMicButton.style.backgroundImage = MIC_IMG_ON_URL;
      if (pushToTalk) {
        floatingMicButton.classList.add('ptt-active');
      }
      startSilenceCountdown();
      if (!getState().hasSeenReviewPrompt) {
        setTimeout(showReviewPrompt, 4000);
      }
    } catch (error) {
      if (error && error.name === 'InvalidStateError') {
        // start() raced with a recognizer that is still stopping — force it
        // to end and let onend perform the restart instead of dropping the
        // click.
        shouldAutoRestart = true;
        setState({isListening: true});
        floatingMicButton.style.backgroundImage = MIC_IMG_ON_URL;
        if (pushToTalk) {
          floatingMicButton.classList.add('ptt-active');
        }
        try {
          recognition.stop();
        } catch {
          // Already stopped — onend either ran or won't; nothing to restart.
        }
        return;
      }
      console.warn('Failed to start recognition:', error);
      isRecognitionRunning = false;
      shouldAutoRestart = false;
      isPushToTalkActive = false;
      setState({isListening: false});
      floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
      floatingMicButton.classList.remove('ptt-active');
    }
  };

  const toggleRecognition = () => {
    const inputField = getInputField();
    // shouldAutoRestart stays true while a network retry is pending — treat
    // the session as active so a click during the backoff still stops the mic.
    if (isRecognitionRunning || shouldAutoRestart) {
      stopRecognitionLocally();
      floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
    } else {
      baseTranscript = inputField ? readInputValue() : '';
      finalTranscript = '';
      finalChunks = [];
          interimTranscript = '';
      shouldAutoRestart = true;
      isTimerPaused = false;
      notifyOtherTabsToStop(() => {
        // The handoff grants the other tab's onend a beat to release audio.
        setTimeout(() => {
          // A second click during the wait already stopped the session.
          if (!shouldAutoRestart || isRecognitionRunning) return;
          startRecognitionSession();
        }, TAB_HANDOFF_DELAY_MS);
      });
    }
  };

  // Push-to-Talk mode (walkie-talkie) — hold the configured combo to record,
  // release to stop.
  const startPushToTalk = () => {
    if (isPushToTalkActive) return;
    if (isRecognitionRunning) {
      wasAlreadyListeningBeforePTT = true;
      return;
    }
    wasAlreadyListeningBeforePTT = false;
    isPushToTalkActive = true;
    const inputField = getInputField();
    baseTranscript = inputField ? readInputValue() : '';
    finalTranscript = '';
    finalChunks = [];
      interimTranscript = '';
    shouldAutoRestart = false; // Don't auto-restart in PTT mode
    isTimerPaused = false;
    notifyOtherTabsToStop(() => {
      setTimeout(() => {
        // Key released during the handoff — nothing to start.
        if (!isPushToTalkActive || isRecognitionRunning) return;
        startRecognitionSession({pushToTalk: true});
      }, TAB_HANDOFF_DELAY_MS);
    });
  };

  const stopPushToTalk = () => {
    if (!isPushToTalkActive) {
      wasAlreadyListeningBeforePTT = false;
      return;
    }
    isPushToTalkActive = false;
    if (wasAlreadyListeningBeforePTT) {
      wasAlreadyListeningBeforePTT = false;
      return; // Don't stop if mic was already on before PTT
    }
    shouldAutoRestart = false;
    try {
      recognition.stop();
    } catch {
      // Already stopped.
    }
    isRecognitionRunning = false;
    stopSilenceCountdown();
    setState({isListening: false});
    floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
    floatingMicButton.classList.remove('ptt-active');
  };

  // Voice punctuation command mappings per language.
  // English commands are merged into every language so they always work.
  const PUNCTUATION_MAP = {
    en: {
      'comma': ',', 'period': '.', 'full stop': '.',
      'question mark': '?', 'exclamation mark': '!', 'exclamation point': '!',
      'new line': '\n', 'newline': '\n',
      'semicolon': ';', 'colon': ':', 'dash': '—', 'hyphen': '-',
      'open parenthesis': '(', 'close parenthesis': ')',
      'open quote': '"', 'close quote': '"',
    },
    ru: {
      'запятая': ',', 'точка': '.', 'вопросительный знак': '?',
      'восклицательный знак': '!',
      'новая строка': '\n', 'новый абзац': '\n', 'абзац': '\n',
      'точка с запятой': ';', 'двоеточие': ':', 'тире': '—', 'дефис': '-',
      'открывающая скобка': '(', 'закрывающая скобка': ')',
      'открыть скобку': '(', 'закрыть скобку': ')',
      'кавычки': '"', 'кавычка': '"',
    },
    uk: {
      'кома': ',', 'крапка': '.', 'знак питання': '?', 'знак оклику': '!',
      'новий рядок': '\n', 'крапка з комою': ';', 'двокрапка': ':',
      'тире': '—', 'дефіс': '-',
    },
    es: {
      'coma': ',', 'punto': '.', 'signo de interrogación': '?',
      'signo de exclamación': '!', 'nueva línea': '\n',
      'punto y coma': ';', 'dos puntos': ':', 'guión': '—',
      'abre paréntesis': '(', 'cierra paréntesis': ')',
    },
    fr: {
      'virgule': ',', 'point': '.', "point d'interrogation": '?',
      "point d'exclamation": '!', 'nouvelle ligne': '\n',
      'point-virgule': ';', 'deux points': ':', 'tiret': '—',
      'ouvrez parenthèse': '(', 'fermez parenthèse': ')',
    },
    pt: {
      'vírgula': ',', 'ponto': '.', 'ponto de interrogação': '?',
      'ponto de exclamação': '!', 'nova linha': '\n',
      'ponto e vírgula': ';', 'dois pontos': ':', 'traço': '—',
      'abre parêntese': '(', 'fecha parêntese': ')',
    },
    de: {
      'komma': ',', 'punkt': '.', 'fragezeichen': '?',
      'ausrufezeichen': '!', 'neue zeile': '\n',
      'semikolon': ';', 'doppelpunkt': ':', 'bindestrich': '-', 'gedankenstrich': '—',
      'klammer auf': '(', 'klammer zu': ')',
    },
    it: {
      'virgola': ',', 'punto': '.', 'punto interrogativo': '?',
      'punto esclamativo': '!', 'nuova riga': '\n', 'a capo': '\n',
      'punto e virgola': ';', 'due punti': ':', 'trattino': '—',
      'apri parentesi': '(', 'chiudi parentesi': ')',
    },
    nl: {
      'komma': ',', 'punt': '.', 'vraagteken': '?', 'uitroepteken': '!',
      'nieuwe regel': '\n', 'puntkomma': ';', 'dubbele punt': ':',
      'koppelteken': '-', 'gedachtestreep': '—',
      'haakje openen': '(', 'haakje sluiten': ')',
    },
    pl: {
      'przecinek': ',', 'kropka': '.', 'znak zapytania': '?', 'pytajnik': '?',
      'wykrzyknik': '!', 'nowa linia': '\n', 'nowy wiersz': '\n',
      'średnik': ';', 'dwukropek': ':', 'myślnik': '—',
      'otwórz nawias': '(', 'zamknij nawias': ')',
    },
    tr: {
      'virgül': ',', 'nokta': '.', 'soru işareti': '?', 'ünlem': '!', 'ünlem işareti': '!',
      'yeni satır': '\n', 'noktalı virgül': ';', 'iki nokta': ':', 'tire': '—',
      'parantez aç': '(', 'parantez kapat': ')',
    },
    sv: {
      'komma': ',', 'punkt': '.', 'frågetecken': '?', 'utropstecken': '!',
      'ny rad': '\n', 'semikolon': ';', 'kolon': ':', 'bindestreck': '-',
      'vänsterparentes': '(', 'högerparentes': ')',
    },
    no: {
      'komma': ',', 'punktum': '.', 'spørsmålstegn': '?', 'utropstegn': '!',
      'ny linje': '\n', 'semikolon': ';', 'kolon': ':', 'tankestrek': '—',
      'åpne parentes': '(', 'lukk parentes': ')',
    },
    da: {
      'komma': ',', 'punktum': '.', 'spørgsmålstegn': '?', 'udråbstegn': '!',
      'ny linje': '\n', 'semikolon': ';', 'kolon': ':', 'tankestreg': '—',
    },
    fi: {
      'pilkku': ',', 'piste': '.', 'kysymysmerkki': '?', 'huutomerkki': '!',
      'uusi rivi': '\n', 'puolipiste': ';', 'kaksoispiste': ':', 'ajatusviiva': '—',
    },
    cs: {
      'čárka': ',', 'tečka': '.', 'otazník': '?', 'vykřičník': '!',
      'nový řádek': '\n', 'středník': ';', 'dvojtečka': ':', 'pomlčka': '—',
      'otevřít závorku': '(', 'zavřít závorku': ')',
    },
    sk: {
      'čiarka': ',', 'bodka': '.', 'otáznik': '?', 'výkričník': '!',
      'nový riadok': '\n', 'bodkočiarka': ';', 'dvojbodka': ':', 'pomlčka': '—',
    },
    hr: {
      'zarez': ',', 'točka': '.', 'upitnik': '?', 'uskličnik': '!',
      'novi red': '\n', 'točka zarez': ';', 'dvotočje': ':', 'crtica': '—',
    },
    sl: {
      'vejica': ',', 'pika': '.', 'vprašaj': '?', 'klicaj': '!',
      'nova vrstica': '\n', 'podpičje': ';', 'dvopičje': ':', 'pomišljaj': '—',
    },
    ro: {
      'virgulă': ',', 'punct': '.', 'semnul întrebării': '?', 'semnul exclamării': '!',
      'linie nouă': '\n', 'rând nou': '\n', 'punct și virgulă': ';', 'două puncte': ':',
    },
    bg: {
      'запетая': ',', 'точка': '.', 'въпросителен знак': '?', 'въпросителна': '?',
      'удивителен знак': '!', 'удивителна': '!',
      'нов ред': '\n', 'точка и запетая': ';', 'двоеточие': ':', 'тире': '—',
    },
    el: {
      'κόμμα': ',', 'τελεία': '.', 'ερωτηματικό': ';', 'θαυμαστικό': '!',
      'νέα γραμμή': '\n', 'άνω κάτω τελεία': ':', 'παύλα': '—',
    },
    he: {
      'פסיק': ',', 'נקודה': '.', 'סימן שאלה': '?', 'סימן קריאה': '!',
      'שורה חדשה': '\n', 'נקודה פסיק': ';', 'נקודתיים': ':', 'מקף': '-',
    },
    ar: {
      'فاصلة': '،', 'نقطة': '.', 'علامة استفهام': '؟', 'علامة تعجب': '!',
      'سطر جديد': '\n', 'فاصلة منقوطة': '؛', 'نقطتان': ':', 'شرطة': '—',
    },
    hi: {
      'अल्पविराम': ',', 'कॉमा': ',', 'पूर्ण विराम': '.', 'बिंदु': '.',
      'प्रश्न चिह्न': '?', 'विस्मयादिबोधक चिह्न': '!',
      'नई पंक्ति': '\n', 'अर्धविराम': ';', 'दो बिंदु': ':', 'डैश': '—',
    },
    ja: {
      'かんま': '、', 'カンマ': '、', 'くてん': '、', '読点': '、',
      'ぴりおど': '。', 'ピリオド': '。', 'まる': '。', '句点': '。',
      'はてな': '？', 'はてなまーく': '？', 'クエスチョンマーク': '？',
      'びっくりまーく': '！', 'かんたんふ': '！', '感嘆符': '！',
      'かいぎょう': '\n', '改行': '\n',
    },
    ko: {
      '쉼표': ',', '콤마': ',', '마침표': '.', '온점': '.',
      '물음표': '?', '느낌표': '!', '줄바꿈': '\n', '새 줄': '\n',
      '세미콜론': ';', '콜론': ':', '하이픈': '-', '대시': '—',
      '여는 괄호': '(', '닫는 괄호': ')',
    },
    zh: {
      '逗号': '，', '句号': '。', '问号': '？', '感叹号': '！', '叹号': '！',
      '换行': '\n', '分号': '；', '冒号': '：', '破折号': '—',
      '左括号': '（', '右括号': '）',
    },
    vi: {
      'dấu phẩy': ',', 'dấu chấm': '.', 'dấu hỏi': '?', 'dấu chấm hỏi': '?',
      'dấu chấm than': '!', 'dòng mới': '\n', 'xuống dòng': '\n',
      'dấu chấm phẩy': ';', 'dấu hai chấm': ':', 'dấu gạch ngang': '-',
    },
    th: {
      'จุลภาค': ',', 'มหัพภาค': ',', 'จุด': '.', 'เครื่องหมายคำถาม': '?',
      'เครื่องหมายอัศเจรีย์': '!', 'บรรทัดใหม่': '\n', 'ขึ้นบรรทัดใหม่': '\n',
      'อัฒภาค': ';', 'จุดคู่': ':',
    },
    id: {
      'koma': ',', 'titik': '.', 'tanda tanya': '?', 'tanda seru': '!',
      'baris baru': '\n', 'titik koma': ';', 'titik dua': ':', 'tanda hubung': '-',
    },
    ms: {
      'koma': ',', 'noktah': '.', 'tanda soal': '?', 'tanda seru': '!',
      'baris baru': '\n', 'koma bertitik': ';', 'titik bertindih': ':',
    },
    ca: {
      'coma': ',', 'punt': '.', "signe d'interrogació": '?', 'interrogant': '?',
      "signe d'exclamació": '!', 'exclamació': '!', 'nova línia': '\n',
      'punt i coma': ';', 'dos punts': ':', 'guió': '—',
    },
    gl: {
      'coma': ',', 'punto': '.', 'nova liña': '\n',
      'punto e coma': ';', 'dous puntos': ':',
    },
    fil: {
      'kuwit': ',', 'tuldok': '.', 'tandang pananong': '?',
      'tandang pandamdam': '!', 'bagong linya': '\n',
    },
  };

  // Languages whose script has no spaces between words — substring
  // replacement is used instead of word-boundary matching.
  const NO_WORD_BOUNDARY_LANGS = new Set(['zh', 'ja', 'th', 'lo', 'km', 'my']);

  const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // \b only understands ASCII — wrap with Unicode letter/number boundaries
  // so Cyrillic, Hangul, Arabic, Devanagari etc. commands also match.
  const withBoundary = (inner, useBoundary) => useBoundary
    ? `(?<![\\p{L}\\p{N}])${inner}(?![\\p{L}\\p{N}])`
    : inner;

  // Compiled regex caches — onresult fires several times per second, so
  // rebuilding ~20 RegExp objects on every result is wasteful.
  let punctCacheKey = null;
  let punctCacheEntries = [];
  let replCacheKey = null;
  let replCacheEntries = [];

  const getPunctuationEntries = (lang, useBoundary) => {
    const key = `${lang}|${useBoundary}`;
    if (key !== punctCacheKey) {
      // English commands always work; the dictation language adds its own.
      const map = {...PUNCTUATION_MAP.en, ...(PUNCTUATION_MAP[lang] || {})};
      punctCacheEntries = Object.entries(map)
        .sort((a, b) => b[0].length - a[0].length)
        .map(([command, punct]) => [
          new RegExp(withBoundary(escapeRegExp(command), useBoundary), 'giu'),
          punct,
        ]);
      punctCacheKey = key;
    }
    return punctCacheEntries;
  };

  const getReplacementEntries = (lang, useBoundary) => {
    const replacements = getState().wordReplacements || [];
    const key = `${lang}|${useBoundary}|${JSON.stringify(replacements)}`;
    if (key !== replCacheKey) {
      replCacheEntries = replacements
        .filter(rep => (rep.from || '').trim() && rep.to != null && rep.to !== '')
        .map(rep => [
          new RegExp(
            withBoundary(escapeRegExp(rep.from.trim()).replace(/\s+/g, '\\s+'), useBoundary),
            'giu'
          ),
          rep.to,
        ]);
      replCacheKey = key;
    }
    return replCacheEntries;
  };

  // Voice commands (undo / paragraph / clear / stop / switchLanguage / send /
  // timers). Unlike voice punctuation they act on the chunk structure or the
  // extension itself: undo drops the last finalized chunk, paragraph inserts a
  // line break, the rest control the field, the mic, the language or the timer.
  let cmdCacheKey = null;
  let cmdCacheEntries = [];

  const getCommandEntries = (lang, useBoundary) => {
    const customCommands = getState().voiceCustomCommands || {};
    const commandToggles = getState().voiceCommandToggles || {};
    const key = `${lang}|${useBoundary}|${JSON.stringify(customCommands)}|${JSON.stringify(commandToggles)}`;
    if (key !== cmdCacheKey) {
      // Once the user edits the phrase list it fully replaces the built-ins —
      // deleting a phrase from the input must actually disable that phrase.
      const localized = (universal, byLanguage, actionType) => {
        const custom = parseVoiceCommandList(customCommands[actionType] || '');
        const source = custom.length > 0
          ? custom
          : [...universal, ...((byLanguage && byLanguage[lang]) || [])];
        return [
          ...new Set(
            source
              .map((command) => (command || '').trim())
              .filter(Boolean)
          ),
        ];
      };
      // Per-action switches: explicitly false means the action is off.
      const isActionEnabled = (actionType) => commandToggles[actionType] !== false;
      const all = [
        ...localized(universalUndoCommands, undoCommandsByLanguage, 'undo').map((command) => ({type: 'undo', command})),
        ...localized(universalDeleteWordsCommands, deleteWordsCommandsByLanguage, 'deleteWords').map((command) => ({type: 'deleteWords', command})),
        ...localized(universalParagraphCommands, paragraphCommandsByLanguage, 'paragraph').map((command) => ({type: 'paragraph', command})),
        ...localized(universalClearCommands, clearCommandsByLanguage, 'clear').map((command) => ({type: 'clear', command})),
        ...localized(universalStopCommands, stopCommandsByLanguage, 'stop').map((command) => ({type: 'stop', command})),
        ...localized(universalSwitchLanguageCommands, switchLanguageCommandsByLanguage, 'switchLanguage').map((command) => ({type: 'switchLanguage', command})),
        ...localized(universalSendCommands, sendCommandsByLanguage, 'send').map((command) => ({type: 'send', command})),
        ...localized(universalSetTimerCommands, setTimerCommandsByLanguage, 'setTimer').map((command) => ({type: 'setTimer', command})),
        ...localized(universalRemoveTimerCommands, removeTimerCommandsByLanguage, 'removeTimer').map((command) => ({type: 'removeTimer', command})),
      ];
      cmdCacheEntries = all
        .filter(({type}) => isActionEnabled(type))
        .sort((a, b) => b.command.length - a.command.length)
        .map(({type, command}) => {
          let inner = escapeRegExp(command).replace(/\s+/g, '\\s+');
          if (type === 'setTimer') {
            // "set timer 15 seconds" — capture the integer, optionally eat a
            // trailing unit word so it doesn't leak into the dictated text.
            inner += '(?:\\s+(\\d+)(?:\\s+[\\p{L}]{2,10})?)?';
          }
          if (type === 'undo' || type === 'deleteWords') {
            // Counted undo/delete: "отмена три" / "undo 3" — capture an optional digit
            // or number word. Non-number trailing words are never eaten, and a
            // number-word prefix of a longer word ("три" in "тридцать") is
            // rejected by the trailing boundary lookahead.
            const countWords = Object.keys(undoCountWordsByLanguage[lang] || {})
              .sort((a, b) => b.length - a.length)
              .map(escapeRegExp);
            const alternation = countWords.length ? `|${countWords.join('|')}` : '';
            inner += `(?:\\s+(\\d+${alternation}))?`;
          }
          return {
            type,
            command,
            re: new RegExp(withBoundary(inner, useBoundary), 'giu'),
          };
        });
      cmdCacheKey = key;
    }
    return cmdCacheEntries;
  };

  const findEarliestCommand = (text, entries) => {
    let earliest = null;
    for (const {type, command, re} of entries) {
      re.lastIndex = 0;
      const match = re.exec(text);
      if (match && (!earliest || match.index < earliest.start
        || (match.index === earliest.start && match[0].length > earliest.end - earliest.start))) {
        earliest = {type, command, start: match.index, end: match.index + match[0].length, number: match[1] || null};
      }
    }
    return earliest;
  };

  // Split a finalized fragment into sequential operations. Text pieces are
  // appended as chunks in order, so "hello undo" first adds "hello" and then
  // drops it again — the net result is nothing, which matches what the user
  // meant by correcting themselves mid-sentence.
  const parseVoiceCommandOperations = (text, entries) => {
    const operations = [];
    let remaining = text.trim();
    let guard = 0;
    while (remaining && guard < 200) {
      guard += 1;
      const match = findEarliestCommand(remaining, entries);
      if (!match) {
        operations.push({type: 'append', text: remaining});
        break;
      }
      const before = remaining.slice(0, match.start).replace(/\s+/g, ' ').trim();
      if (before) {
        // Stuttered command start ("стоп … стоп таймер", "удали… удали пять"):
        // words right before the match that are just fragments/repetitions of
        // the command's own words are part of the command attempt, not text.
        const commandWords = (match.command || '').toLowerCase().split(/\s+/).filter(Boolean);
        const beforeWords = before.toLowerCase().split(/\s+/).filter(Boolean);
        const isStutter = commandWords.length > 0 && beforeWords.length > 0 && beforeWords.length <= 3
          && beforeWords.every((word) => commandWords.some((cw) => cw.startsWith(word) || word.startsWith(cw)));
        if (!isStutter) {
          operations.push({type: 'append', text: before});
        }
      }
      operations.push({type: match.type, number: match.number});
      remaining = remaining.slice(match.end).trim();
    }
    return operations;
  };

  const rebuildFinalTranscript = () => {
    finalTranscript = finalChunks.reduce((acc, chunk) => joinTranscriptParts(acc, chunk), '');
  };

  // Detect a partial-word overlap between the last committed chunk and a new
  // result ("Пос" + "Посчитай"). The remainder must be joined directly to the
  // existing chunk, not appended as a separate space-delimited chunk.
  const findMidWordOverlap = (existing, incoming) => {
    if (!existing || !incoming) {
      return 0;
    }
    const maxOverlap = Math.min(existing.length, incoming.length);
    for (let k = maxOverlap; k >= 2; k--) {
      if (existing.slice(-k).toLowerCase() !== incoming.slice(0, k).toLowerCase()) {
        continue;
      }
      const lastInOverlap = incoming[k - 1];
      const rightAfter = incoming[k] || '';
      if (/\p{L}/u.test(lastInOverlap) && /\p{L}/u.test(rightAfter)) {
        return k;
      }
    }
    return 0;
  };

  // A previous session can leave a short interim prefix in the input (for
  // example "Пос") before the next session returns the complete first word
  // ("Посчитай ..."). Treat that prefix as stale interim text, not user text.
  const removeStaleBaseWordPrefix = (incoming) => {
    if (!baseTranscript || finalChunks.length || Date.now() - lastRecognitionStartAt > 10000) {
      return;
    }
    const candidateBase = baseTranscript.replace(/[ \t]*[,.:;!?]+[ \t]*$/, '').replace(/[ \t]+$/, '');
    const overlap = findMidWordOverlap(candidateBase, incoming);
    if (overlap < 2 || overlap > 6) {
      return;
    }
    baseTranscript = candidateBase.slice(0, -overlap).replace(/[ \t]+$/, '');
  };

  // Strip whole-word overlap only immediately after a session restart. This
  // preserves legitimate repetitions such as "да, да" during normal dictation.
  const stripChunkOverlap = (existing, incoming) => {
    if (!existing || !incoming) {
      return incoming;
    }
    const withinRestartWindow = Date.now() - lastAutoRestartAt < 3000;
    const maxOverlap = Math.min(existing.length, incoming.length);
    for (let k = maxOverlap; k >= 2; k--) {
      if (existing.slice(-k).toLowerCase() !== incoming.slice(0, k).toLowerCase()) {
        continue;
      }
      const lastInOverlap = incoming[k - 1];
      const rightAfter = incoming[k] || '';
      const midWord = /[\p{L}\p{N}]/u.test(lastInOverlap) && /[\p{L}\p{N}]/u.test(rightAfter);
      if (midWord) {
        // Partial-word overlaps are handled by findMidWordOverlap so they can
        // be merged without inserting a space.
        return incoming;
      }
      if (withinRestartWindow) {
        // Leading spaces would double up with the space joinTranscriptParts
        // inserts between chunks.
        return incoming.slice(k).replace(/^[ \t]+/, '');
      }
      return incoming;
    }
    return incoming;
  };

  const pushTextChunk = (chunkText, {continuesWord = false} = {}) => {
    if (!chunkText) {
      return;
    }
    // Fresh speech means the user is actively dictating — reset the
    // auto-send failure cap so retries resume for the new content.
    autoSendFailCount = 0;
    const now = Date.now();
    const commitGapMs = now - lastChunkCommitAt;
    lastChunkCommitAt = now;
    removeStaleBaseWordPrefix(chunkText);
    const previousChunk = finalChunks[finalChunks.length - 1] || '';
    const partialOverlap = findMidWordOverlap(previousChunk, chunkText);
    if (partialOverlap) {
      const remainder = chunkText.slice(partialOverlap).replace(/^[ \t]+/, '');
      if (remainder) {
        finalChunks[finalChunks.length - 1] = previousChunk + remainder;
        rebuildFinalTranscript();
      }
      return;
    }
    const existing = finalTranscript || baseTranscript || '';
    const stripped = stripChunkOverlap(existing, chunkText);
    if (!stripped.trim() && stripped !== '\n') {
      return;
    }
    // Rejoin a word split across a session restart: merge only when several
    // independent signals agree, so normal fast speech never glues together.
    if (continuesWord && finalChunks.length > 0) {
      const prevChunk = finalChunks[finalChunks.length - 1];
      const tailChar = prevChunk.slice(-1);
      const headChar = stripped[0] || '';
      const withinRestartWindow = now - lastAutoRestartAt < 4000;
      if (withinRestartWindow && commitGapMs < 800
          && /[\p{L}]/u.test(tailChar)
          && /[\p{L}]/u.test(headChar) && headChar === headChar.toLowerCase()) {
        vttDebug('MERGE', JSON.stringify(prevChunk), '+', JSON.stringify(stripped));
        finalChunks[finalChunks.length - 1] = prevChunk + stripped;
        rebuildFinalTranscript();
        return;
      }
      vttDebug('NO-MERGE', {
        withinRestartWindow, commitGapMs, tailChar, headChar,
        prevTail: JSON.stringify(prevChunk.slice(-8)),
        incoming: JSON.stringify(stripped.slice(0, 12)),
      });
    }
    finalChunks.push(stripped);
    rebuildFinalTranscript();
  };

  // "Switch language" always advances through favorite languages and wraps
  // around to the first favorite after the last one.
  const switchToNextFavoriteLanguage = () => {
    const favorites = getState().favoriteLanguages || [];
    const current = getState().recognitionLanguage;
    if (favorites.length === 0) {
      return;
    }
    const currentIndex = favorites.indexOf(current);
    const nextLanguage = favorites[(currentIndex + 1) % favorites.length];
    if (nextLanguage === current) {
      return;
    }
    setState({recognitionLanguage: nextLanguage});
    if (recognition) {
      if (isRecognitionRunning) {
        pendingLanguageChange = nextLanguage;
        shouldAutoRestart = true;
        try {
          recognition.stop();
        } catch {
          // Already stopped — onstart of the next run applies the new lang.
        }
      } else {
        recognition.lang = nextLanguage;
      }
    }
  };

  const flushPendingCommandTail = () => {
    if (!pendingCommandTail) {
      return;
    }
    const text = pendingCommandTail;
    pendingCommandTail = '';
    pushTextChunk(processTranscript(text));
    applyTranscriptsToInput();
  };

  const schedulePendingTailFlush = () => {
    clearTimeout(pendingTailFlushTimer);
    pendingTailFlushTimer = setTimeout(flushPendingCommandTail, 2500);
  };

  // Longest trailing run of words (up to 3) that is a proper prefix of some
  // command phrase — i.e. the command has more words after it.
  const findCommandPrefixTail = (text, entries) => {
    const words = text.split(/\s+/);
    for (let len = Math.min(3, words.length); len >= 1; len--) {
      const tailWords = words.slice(-len);
      const suffix = tailWords.join(' ').toLowerCase();
      const isProperPrefix = entries.some(({command}) =>
        command.toLowerCase().startsWith(`${suffix} `)
      );
      if (isProperPrefix) {
        return {tail: tailWords.join(' '), head: words.slice(0, -len).join(' ')};
      }
    }
    return null;
  };

  // Removes count trailing whitespace-separated word tokens (punctuation
  // included — it is part of the token) plus their separating whitespace.
  const removeTrailingWords = (text, count) => {
    let end = text.length;
    let remaining = count;
    while (end > 0 && remaining > 0) {
      // Skip whitespace after/before the word.
      while (end > 0 && /\s/.test(text[end - 1])) end--;
      // Skip the word token itself.
      while (end > 0 && !/\s/.test(text[end - 1])) end--;
      // Skip the separator before the word so re-joined text stays clean.
      while (end > 0 && /\s/.test(text[end - 1])) end--;
      remaining--;
    }
    return text.slice(0, end);
  };

  const applyVoiceCommandOperations = (rawFragment, {continuesWord = false} = {}) => {
    const lang = (getState().recognitionLanguage || 'en-US').split('-')[0];
    const useBoundary = !NO_WORD_BOUNDARY_LANGS.has(lang);
    const entries = getCommandEntries(lang, useBoundary);

    // A new final arrived — it either completes the held tail into a command
    // or absorbs it as plain text; either way the flush timer is obsolete.
    clearTimeout(pendingTailFlushTimer);
    pendingTailFlushTimer = null;

    let combined = rawFragment;
    if (pendingCommandTail) {
      combined = `${pendingCommandTail} ${rawFragment}`;
      pendingCommandTail = '';
    }

    const operations = parseVoiceCommandOperations(combined, entries);

    // Hold back a trailing command prefix so a split multi-word command can
    // complete in the next final instead of leaking into the text.
    const lastOp = operations[operations.length - 1];
    if (lastOp && lastOp.type === 'append') {
      const split = findCommandPrefixTail(lastOp.text, entries);
      if (split) {
        pendingCommandTail = split.tail;
        if (split.head) {
          lastOp.text = split.head;
        } else {
          operations.pop();
        }
        schedulePendingTailFlush();
      }
    }

    let isFirstAppend = true;
    operations.forEach((operation) => {
      if (operation.type === 'append') {
        pushTextChunk(processTranscript(operation.text), {continuesWord: continuesWord && isFirstAppend});
        isFirstAppend = false;
      } else if (operation.type === 'undo' || operation.type === 'deleteWords') {
        // Counted undo/delete: "отмена три" / "удали пять" — a bare command
        // drops a single chunk / a single word.
        let times = 1;
        if (operation.number) {
          if (/^\d+$/.test(operation.number)) {
            times = parseInt(operation.number, 10);
          } else {
            const countTable = undoCountWordsByLanguage[lang] || {};
            times = countTable[operation.number.toLocaleLowerCase()] || 1;
          }
          times = Math.min(Math.max(times, 1), 20);
        }
        if (operation.type === 'undo') {
          let popped = false;
          while (times > 0 && finalChunks.length > 0) {
            finalChunks.pop();
            popped = true;
            times -= 1;
          }
          if (popped) {
            rebuildFinalTranscript();
          }
        } else {
          const shortened = removeTrailingWords(finalTranscript, times);
          if (shortened !== finalTranscript) {
            // Word boundaries ignore chunk boundaries — the remainder becomes
            // a single chunk; further appends join onto it normally.
            finalChunks = shortened ? [shortened] : [];
            rebuildFinalTranscript();
          }
        }
      } else if (operation.type === 'paragraph') {
        finalChunks.push('\n');
        rebuildFinalTranscript();
      } else if (operation.type === 'clear') {
        clearRecognizedText();
      } else if (operation.type === 'stop') {
        stopRecognitionLocally();
      } else if (operation.type === 'switchLanguage') {
        switchToNextFavoriteLanguage();
      } else if (operation.type === 'setTimer') {
        // Voice: "set timer 8" sets the delay; without a number, reset it to
        // the default. Both paths enable auto-send and use the same bounds as
        // the settings slider.
        const patch = {
          isAutoSendOnSilenceEnabled: true,
          autoSendSilenceDelaySec: AUTO_SEND_SILENCE_DEFAULT_SEC,
        };
        if (operation.number) {
          const parsed = parseInt(operation.number, 10);
          if (Number.isFinite(parsed)) {
            patch.autoSendSilenceDelaySec = Math.min(
              AUTO_SEND_SILENCE_MAX_SEC,
              Math.max(AUTO_SEND_SILENCE_MIN_SEC, parsed)
            );
          }
        }
        setState(patch);
        if (isRecognitionRunning) {
          startSilenceCountdown();
        }
      } else if (operation.type === 'removeTimer') {
        setState({isAutoSendOnSilenceEnabled: false});
        stopSilenceCountdown();
      } else if (operation.type === 'send') {
        const input = getInputField();
        if (input && !isAutoSending) {
          // The composer still shows the interim preview, which includes the
          // command word itself — the input rewrite below only happens after
          // all operations finish. Clicking send now would send "…отправить"
          // along with the message. Rewrite synchronously with committed text
          // only; speech after the command belongs to the next message and
          // is rebuilt from upcoming recognition events anyway.
          interimTranscript = '';
          applyTranscriptsToInput();
          const sendButton = getSendButton();
          const sendDisabled = sendButton && (sendButton.disabled
            || sendButton.getAttribute('aria-disabled') === 'true');
          // Only send when there is something to send — an accidental trigger
          // on an empty field must not disturb the dictation. A missing button
          // is not a blocker: executeSend falls back to Enter.
          if (readInputValue().trim() && !sendDisabled) {
            executeSend(input, sendButton);
          }
        }
      }
    });
  };

  // Apply voice punctuation commands and word replacements to a transcript fragment.
  const processTranscript = (text) => {
    let result = text;

    const lang = (getState().recognitionLanguage || 'en-US').split('-')[0];
    const useBoundary = !NO_WORD_BOUNDARY_LANGS.has(lang);

    // Voice punctuation: replace spoken commands with punctuation marks.
    if (Boolean(getState().isVoicePunctuationEnabled)) {
      for (const [re, punct] of getPunctuationEntries(lang, useBoundary)) {
        result = result.replace(re, punct);
      }
      // Tidy spacing around the inserted marks: no space before closing
      // punctuation, none after opening brackets, none around newlines.
      result = result
        .replace(/\s+([,.!?;:)\]}»”…，。、！？；：؟؛،])/g, '$1')
        .replace(/([(\[{«“（])\s+/g, '$1')
        .replace(/ *\n */g, '\n');
    }

    // Word replacements: left side → right side, case-insensitive, with
    // flexible whitespace inside the "from" phrase and Unicode boundaries
    // so it works in any language, not just Latin scripts.
    // Function replacer keeps "$" and other chars in "to" literal.
    for (const [re, to] of getReplacementEntries(lang, useBoundary)) {
      result = result.replace(re, () => to);
    }

    return result;
  };

  const commitPendingInterimResults = () => {
    interimCommitTimer = null;
    if (!isRecognitionRunning || isPushToTalkActive || !pendingInterimResults.length) {
      pendingInterimResults = [];
      return;
    }

    let pending = pendingInterimResults;
    pendingInterimResults = [];
    const commandsEnabled = Boolean(getState().isVoiceCommandsEnabled);
    if (commandsEnabled && pending.length > 0) {
      // Never commit a trailing fragment that is a strict prefix of a command
      // word ("уда" of "удали"): baking it in would freeze the partial word as
      // plain text and the completed command would never parse. Skip the slot
      // for this commit — the final re-processes the whole word correctly.
      const commitLang = (getState().recognitionLanguage || 'en-US').split('-')[0];
      const commitEntries = getCommandEntries(commitLang, !NO_WORD_BOUNDARY_LANGS.has(commitLang));
      const lastWord = (pending[pending.length - 1].text.trim().toLowerCase().split(/\s+/).pop()) || '';
      if (lastWord.length >= 2 && !/\d/.test(lastWord) && commitEntries.some(({command}) =>
        command.toLowerCase().split(/\s+/).some((cw) => cw.startsWith(lastWord) && cw !== lastWord)
      )) {
        pending = pending.slice(0, -1);
        if (!pending.length) {
          return;
        }
      }
    }
    pending.forEach(({index, transcript, text}) => {
      // Remember the exact snapshot before applying it. If SpeechRecognition
      // later revises this same result slot, only a clearly appended suffix is
      // accepted; the paused portion remains fixed in the dictated text.
      committedInterimByResultIndex.set(index, transcript);
      if (commandsEnabled) {
        applyVoiceCommandOperations(text);
      } else {
        pushTextChunk(processTranscript(text));
      }
    });

    interimTranscript = '';
    applyTranscriptsToInput();
  };

  const scheduleInterimCommit = () => {
    clearTimeout(interimCommitTimer);
    interimCommitTimer = null;
    if (!isRecognitionRunning || isPushToTalkActive || !pendingInterimResults.length) {
      return;
    }
    // Execute commands the moment they are complete in the speech stream —
    // no pause timeout, no waiting for the final. Say the number without a
    // pause ("удали два") so it is captured as part of the same command.
    if (Boolean(getState().isVoiceCommandsEnabled)) {
      const cmdLang = (getState().recognitionLanguage || 'en-US').split('-')[0];
      const cmdEntries = getCommandEntries(cmdLang, !NO_WORD_BOUNDARY_LANGS.has(cmdLang));
      const pendingText = pendingInterimResults.map(({text}) => text).join(' ');
      const commandMatch = findEarliestCommand(pendingText, cmdEntries);
      if (commandMatch) {
        // Numbered commands ("удали два"): when a bare numbered-capable command
        // sits at the very end of the stream, grant a short grace window for
        // the count word — otherwise "удали" would fire before "два" arrives.
        // Commands already carrying a number, mid-text commands and commands
        // without counts execute immediately.
        const numberedCapable = ['undo', 'deleteWords', 'setTimer'].includes(commandMatch.type);
        const atStreamEnd = commandMatch.end >= pendingText.trimEnd().length;
        if (!numberedCapable || commandMatch.number || !atStreamEnd) {
          commitPendingInterimResults();
          return;
        }
        interimCommitTimer = setTimeout(commitPendingInterimResults, 700);
        return;
      }
    }
    interimCommitTimer = setTimeout(commitPendingInterimResults, INTERIM_COMMIT_PAUSE_MS);
  };

  recognition.onresult = (event) => {
    // Pick up manual edits made between speech results
    const currentValue = readInputValue();
    const expectedValue = [baseTranscript, finalTranscript, interimTranscript]
      .filter(Boolean)
      .reduce(joinTranscriptParts, '');
    // applyTranscriptsToInput capitalizes the first letter while the base is
    // empty. Compare against that rendered form, otherwise the expected
    // lowercase interim ("давай") differs from the visible "Давай" and gets
    // incorrectly rebased as user-entered text.
    const renderedExpectedValue = !baseTranscript.trim() && expectedValue
      ? expectedValue.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase())
      : expectedValue;
    const firstUnfinalizedResultIndex = lastFinalResultIndex + 1;
    const currentTrimmed = currentValue.trim().toLocaleLowerCase();
    let matchesPendingFinalPrefix = false;
    if (currentTrimmed && currentTrimmed.length <= 24
        && !/[\p{P}\p{S}]/u.test(currentTrimmed)
        && currentTrimmed.split(/\s+/).length <= 3) {
      for (let i = firstUnfinalizedResultIndex; i < event.results.length; i++) {
        if (!event.results[i].isFinal) {
          continue;
        }
        const pendingFinal = event.results[i][0].transcript.trim().toLocaleLowerCase();
        if (pendingFinal.length > currentTrimmed.length && pendingFinal.startsWith(currentTrimmed)) {
          matchesPendingFinalPrefix = true;
          break;
        }
      }
    }
    // ProseMirror may normalize a trailing line break (trailingBreak <br>);
    // tolerate that difference — a false-positive rebase would fold the
    // in-flight interim text into baseTranscript and then append it again.
    const differs = currentValue.replace(/\n+$/, '') !== renderedExpectedValue.replace(/\n+$/, '');
    if (differs && isRecognitionRunning && !matchesPendingFinalPrefix) {
      vttDebug('REBASE', {
        current: JSON.stringify(currentValue),
        expected: JSON.stringify(expectedValue),
        base: JSON.stringify(baseTranscript),
        interim: JSON.stringify(interimTranscript),
      });
      rebaseTranscriptsFromCurrentInput();
    } else if (differs && isRecognitionRunning && matchesPendingFinalPrefix) {
      vttDebug('IGNORE_INTERIM_PREFIX', {
        current: JSON.stringify(currentValue),
        expected: JSON.stringify(expectedValue),
      });
    }

    // The recognizer's result list is cumulative and may still contain finals
    // emitted before a send/clear reset — mark the last buffered final as
    // consumed so only genuinely new finals get appended.
    if (skipBufferedFinals) {
      for (let i = event.results.length - 1; i >= 0; i--) {
        if (event.results[i].isFinal) {
          lastFinalResultIndex = i;
          break;
        }
      }
      skipBufferedFinals = false;
    }

    let newInterimTranscript = '';
    const newPendingInterimResults = [];
    const voiceCommandsEnabled = Boolean(getState().isVoiceCommandsEnabled);
    const lang = (getState().recognitionLanguage || 'en-US').split('-')[0];
    const requireWordBoundary = !NO_WORD_BOUNDARY_LANGS.has(lang);
    // resultIndex marks the first slot changed in this event; earlier slots
    // after the last final may still be non-final and must remain in the
    // preview. Rebuild the whole unfinalized tail, not just the changed slot,
    // or a short pause followed by more speech drops the earlier interim.
    const startIndex = lastFinalResultIndex + 1;
    for (let i = startIndex; i < event.results.length; ++i) {
      const rawResultText = event.results[i][0].transcript;
      const rawTranscript = rawResultText.trim();
      const continuesWord = Boolean(finalTranscript) && !/^\s/.test(rawResultText);
      if (event.results[i].isFinal) {
        const committedInterim = committedInterimByResultIndex.get(i);
        const finalText = committedInterim === undefined
          ? rawTranscript
          : getTextAfterCommittedInterim(committedInterim, rawTranscript, requireWordBoundary);
        vttDebug('FINAL', JSON.stringify(rawResultText), {
          continuesWord,
          sinceRestartMs: Date.now() - lastAutoRestartAt,
          sinceCommitMs: Date.now() - lastChunkCommitAt,
          base: JSON.stringify(baseTranscript),
          committed: JSON.stringify((finalTranscript || '').slice(-20)),
        });
        if (committedInterim !== undefined) {
          committedInterimByResultIndex.delete(i);
        }
        if (finalText) {
          if (voiceCommandsEnabled) {
            applyVoiceCommandOperations(finalText, {continuesWord});
          } else {
            pushTextChunk(processTranscript(finalText), {continuesWord});
          }
        }
        lastFinalResultIndex = Math.max(lastFinalResultIndex, i);
      } else {
        const committedInterim = committedInterimByResultIndex.get(i);
        const interimText = committedInterim === undefined
          ? rawTranscript
          : getTextAfterCommittedInterim(committedInterim, rawTranscript, requireWordBoundary);
        if (interimText) {
          newInterimTranscript = joinTranscriptParts(newInterimTranscript, processTranscript(interimText));
          newPendingInterimResults.push({index: i, transcript: rawTranscript, text: interimText});
        }
      }
    }
    if (voiceCommandsEnabled && newInterimTranscript) {
      // Strip complete command matches from the live preview only — execution
      // still happens in the final/commit paths from raw transcripts. Without
      // this the command words flash in the input while the user is speaking.
      let preview = newInterimTranscript;
      for (const {re} of getCommandEntries(lang, requireWordBoundary)) {
        re.lastIndex = 0;
        preview = preview.replace(re, ' ');
      }
      newInterimTranscript = preview.replace(/\s+/g, ' ').trim();
    }
    interimTranscript = newInterimTranscript;
    pendingInterimResults = newPendingInterimResults;
    applyTranscriptsToInput();
    scheduleInterimCommit();
    startSilenceCountdown();
  };

  recognition.onerror = (event) => {
    const nonCriticalErrors = ['no-speech', 'aborted'];
    const permissionErrors = ['audio-capture', 'not-allowed', 'service-not-allowed'];

    if (nonCriticalErrors.includes(event.error)) {
      // Expected when user is silent or manually stops — no visual error state
      isRecognitionRunning = false;
      stopSilenceCountdown();
      return;
    }

    if (permissionErrors.includes(event.error)) {
      console.warn('Microphone permission/device error:', event.error);
      isRecognitionRunning = false;
      shouldAutoRestart = false;
      stopSilenceCountdown();
      setState({isListening: false});
      floatingMicButton.style.backgroundImage = MIC_IMG_ERR_URL;
      setTimeout(() => {
        floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
      }, 1200);
      return;
    }

    if (event.error === 'network') {
      // The speech service was unreachable — usually a transient connectivity
      // or service hiccup. Keep the session alive; onend retries with backoff.
      networkRetryCount += 1;
      console.warn(`Speech recognition network error (retry ${networkRetryCount}/${NETWORK_RETRY_MAX_ATTEMPTS})`);
      isRecognitionRunning = false;
      stopSilenceCountdown();
      return;
    }

    console.error('Speech recognition error', event);
    isRecognitionRunning = false;
    shouldAutoRestart = false;
    stopSilenceCountdown();
    setState({isListening: false});
    floatingMicButton.style.backgroundImage = MIC_IMG_ERR_URL;

    setTimeout(() => {
      if (!getState().isListening) {
        floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
      }
    }, 1000);
  };

  recognition.onend = () => {
    vttDebug('SESSION END', {shouldAutoRestart, networkRetryCount});
    isRecognitionRunning = false;
    stopSilenceCountdown();
    if (shouldAutoRestart) {
      lastAutoRestartAt = Date.now();
    }
    if (!shouldAutoRestart) {
      floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
      setState({isListening: false});
      return;
    }
    if (networkRetryCount > NETWORK_RETRY_MAX_ATTEMPTS) {
      // Service stayed unreachable through all retries — give up.
      console.error('Speech recognition unreachable, giving up after retries');
      shouldAutoRestart = false;
      networkRetryCount = 0;
      setState({isListening: false});
      floatingMicButton.style.backgroundImage = MIC_IMG_ERR_URL;
      setTimeout(() => {
        if (!getState().isListening) {
          floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
        }
      }, 1000);
      return;
    }
    const delay = networkRetryCount > 0
      ? Math.min(NETWORK_RETRY_BASE_DELAY_MS * 2 ** (networkRetryCount - 1), NETWORK_RETRY_MAX_DELAY_MS)
      : 0;
    networkRetryTimer = setTimeout(() => {
      networkRetryTimer = null;
      if (!shouldAutoRestart || isRecognitionRunning) {
        return;
      }
      try {
        recognition.start();
        isRecognitionRunning = true;
        floatingMicButton.style.backgroundImage = MIC_IMG_ON_URL;
      } catch (error) {
        console.warn('Failed to restart recognition:', error);
        isRecognitionRunning = false;
        shouldAutoRestart = false;
        floatingMicButton.style.backgroundImage = MIC_IMG_OFF_URL;
        setState({isListening: false});
      }
    }, delay);
  };

  floatingMicButton.addEventListener('click', (event) => {
    event.preventDefault();
    if (suppressClickAfterDrag) {
      suppressClickAfterDrag = false;
      return;
    }
    toggleRecognition();
  });

  languageSelector.addEventListener('change', async (event) => {
    const selectedLanguage = event.target.value;
    setState({recognitionLanguage: selectedLanguage});
    languageSelector.value = selectedLanguage;

    if (recognition) {
      if (isRecognitionRunning) {
        pendingLanguageChange = selectedLanguage;
        shouldAutoRestart = true;
        try {
          recognition.stop();
        } catch {
          // Already stopped — onstart of the next run applies the new lang.
        }
      } else {
        recognition.lang = selectedLanguage;
      }
    }
  });

  // Verbose dev logging — enabled via the debug toggle in Settings.
  // Keep production consoles clean; errors/warnings above stay unconditional.
  const vttDebug = (...args) => {
    if (getState().isDebugLoggingEnabled) {
      console.log('[vtt]', ...args);
    }
  };

  recognition.onstart = () => {
    cancelPendingInterimCommit();
    committedInterimByResultIndex.clear();
    lastRecognitionStartAt = Date.now();
    // Do NOT set shouldAutoRestart here — the flag is owned by whoever called
    // start(). A late onstart arriving after a manual stop would otherwise
    // re-arm auto-restart and the mic would resurrect itself.
    // A successful start proves the service is reachable — clear backoff state.
    networkRetryCount = 0;
    const inputField = getInputField();
    baseTranscript = inputField ? readInputValue() : '';
    finalTranscript = '';
    finalChunks = [];
    interimTranscript = '';
    lastFinalResultIndex = -1;
    vttDebug('SESSION START', {
      at: new Date().toISOString().slice(11, 23),
      base: JSON.stringify(baseTranscript),
    });
    startSilenceCountdown();
    if (pendingLanguageChange) {
      recognition.lang = pendingLanguageChange;
      pendingLanguageChange = null;
    }
  };

  // Throttle: runs `func` at most once per `limit` ms, with a trailing call
  // so the final state is always applied. Uses rAF for smooth, frame-aligned
  // execution instead of nested setTimeout chains.
  const throttleWithFinalCall = (func, limit) => {
    let lastRun = 0;
    let trailingTimer = null;

    return function (...args) {
      const context = this;
      const now = Date.now();
      const remaining = limit - (now - lastRun);

      if (remaining <= 0) {
        if (trailingTimer) {
          clearTimeout(trailingTimer);
          trailingTimer = null;
        }
        func.apply(context, args);
        lastRun = now;
      } else if (!trailingTimer) {
        trailingTimer = setTimeout(() => {
          func.apply(context, args);
          lastRun = Date.now();
          trailingTimer = null;
        }, remaining);
      }
    };
  };

  const checkButtonPosition = () => {
    const floatingButtonContainer = document.getElementById('floatingMicButtonContainer');
    if (!floatingButtonContainer) return;
    const containerRect = floatingButtonContainer.getBoundingClientRect();

    const outOfBounds = containerRect.left < 0 || containerRect.top < 0 ||
      containerRect.right > window.innerWidth || containerRect.bottom > window.innerHeight;
    if (!outOfBounds) return;

    // Clear the CSS right/bottom fallback before writing left/top so the
    // element doesn't stretch across both edges.
    floatingButtonContainer.style.right = 'auto';
    floatingButtonContainer.style.bottom = 'auto';

    if (containerRect.left < 0) {
      floatingButtonContainer.style.left = '0px';
    }
    if (containerRect.top < 0) {
      floatingButtonContainer.style.top = '0px';
    }
    if (containerRect.right > window.innerWidth) {
      floatingButtonContainer.style.left = `${window.innerWidth - containerRect.width}px`;
    }
    if (containerRect.bottom > window.innerHeight) {
      floatingButtonContainer.style.top = `${window.innerHeight - containerRect.height}px`;
    }
  };

  const checkPanelPosition = () => {
    const panelRect = container.getBoundingClientRect();
    const w = window.innerWidth;
    const h = window.innerHeight;

    const outOfBounds = panelRect.right > w || panelRect.bottom > h ||
      panelRect.left < 0 || panelRect.top < 0;
    if (!outOfBounds) return;

    // Reset conflicting CSS properties
    container.style.right = 'auto';
    container.style.bottom = 'auto';

    if (panelRect.right > w) {
      container.style.left = `${w - panelRect.width}px`;
    }
    if (panelRect.bottom > h) {
      container.style.top = `${h - panelRect.height}px`;
    }
    if (panelRect.left < 0) {
      container.style.left = '0px';
    }
    if (panelRect.top < 0) {
      container.style.top = '0px';
    }
  };

  const throttledCheckButtonPosition = throttleWithFinalCall(checkButtonPosition, 100);

  // Resize handling — keep panel and floating button within the viewport.
  // We deliberately avoid ResizeObserver on documentElement: ChatGPT mutates
  // the DOM constantly (streaming, lazy content) which would fire reflow-heavy
  // position checks on every frame. window resize + visualViewport cover the
  // real layout-changing events (rotation, address bar, window resize).
  const onViewportResize = () => {
    checkPanelPosition();
    throttledCheckButtonPosition();
  };

  window.addEventListener('resize', onViewportResize);

  // visualViewport resize - catches browser UI changes (address bar, etc.)
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize);
  }

  // Safety net: if layout wasn't ready during init (zero offsetWidth,
  // delayed CSS, etc.) the elements may still lack left/top. Re-run once
  // the page finishes loading so they never get stuck on the left edge.
  // Declared after checkPanelPosition/checkButtonPosition to avoid TDZ.
  const ensureControlsPositioned = () => {
    if (!container.style.left) initPanel();
    if (!floatingButtonContainer.style.left) initFloatingButtonPosition();
    checkPanelPosition();
    checkButtonPosition();
  };
  if (document.readyState === 'complete') {
    requestAnimationFrame(ensureControlsPositioned);
  } else {
    window.addEventListener('load', ensureControlsPositioned, { once: true });
  }

  // Push-to-Talk: hold configured combo to record, release to stop.
  // Parsed combo is cached so we don't split/map strings on every keydown.
  const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta']);
  const parseCombo = (comboStr) => comboStr.split('+').map(s => s.trim());

  let cachedPttParts = null;
  let cachedPttComboStr = null;

  const getPttParts = () => {
    const comboStr = getState().pushToTalkCombo || 'Control+Shift';
    if (cachedPttComboStr !== comboStr) {
      cachedPttComboStr = comboStr;
      cachedPttParts = parseCombo(comboStr);
    }
    return cachedPttParts;
  };

  const isComboSatisfied = (e, parts) => {
    const needsCtrl = parts.includes('Control');
    const needsShift = parts.includes('Shift');
    const needsAlt = parts.includes('Alt');
    const needsMeta = parts.includes('Meta');
    if (needsCtrl !== e.ctrlKey) return false;
    if (needsShift !== e.shiftKey) return false;
    if (needsAlt !== e.altKey) return false;
    if (needsMeta !== e.metaKey) return false;
    const nonModifiers = parts.filter(p => !MODIFIER_KEYS.has(p));
    if (nonModifiers.length > 0) {
      return nonModifiers.some(nm => nm.toLowerCase() === e.key.toLowerCase());
    }
    return parts.some(p => p === e.key);
  };
  const isComboReleased = (e, parts) => {
    const key = e.key;
    const nonModifiers = parts.filter(p => !MODIFIER_KEYS.has(p));
    if (nonModifiers.length > 0) {
      return nonModifiers.some(nm => nm.toLowerCase() === key.toLowerCase()) ||
             parts.some(p => MODIFIER_KEYS.has(key) && p === key);
    }
    return parts.some(p => p === key);
  };

  // Single keydown listener handles both Ctrl+M toggle and PTT combo.
  document.addEventListener('keydown', (e) => {
    // Ctrl+M — toggle recognition (always active, cheap boolean check)
    if (e.ctrlKey && !e.repeat && (e.key === 'm' || e.code === 'KeyM')) {
      e.stopPropagation();
      toggleRecognition();
      return;
    }
    // Push-to-Talk combo
    if (!getState().isPushToTalkEnabled) return;
    const parts = getPttParts();
    if (isComboSatisfied(e, parts) && !e.repeat) {
      e.preventDefault();
      startPushToTalk();
    }
  });

  document.addEventListener('keyup', (e) => {
    if (!getState().isPushToTalkEnabled) return;
    const parts = getPttParts();
    if (isComboReleased(e, parts)) {
      e.preventDefault();
      stopPushToTalk();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !silenceDeadlineTimestamp) {
      return;
    }

    if (isAutoSending) {
      return;
    }
    if (Date.now() >= silenceDeadlineTimestamp) {
      attemptAutoSendOnSilence();
      return;
    }

    renderSilenceTimer();
  });

  checkButtonPosition();
  checkPanelPosition();

  // First-run onboarding tooltip — shows once, then never again.
  if (!getState().hasSeenOnboarding) {
    const onboarding = document.createElement('div');
    onboarding.classList.add('onboarding-tooltip');

    const onboardingTitle = document.createElement('div');
    onboardingTitle.classList.add('onboarding-title');
    onboardingTitle.textContent = t('onboardingTitle');

    const onboardingText = document.createElement('div');
    onboardingText.classList.add('onboarding-text');
    onboardingText.textContent = t('onboardingText');

    const dismissOnboarding = () => {
      if (!onboarding.parentNode) return;
      onboarding.remove();
      setState({hasSeenOnboarding: true});
      // Second message: the store-review prompt right after the welcome card
      // (e.g. after a settings reset) — a short pause lets the first card
      // animate away instead of instantly swapping.
      if (!getState().hasSeenReviewPrompt) {
        setTimeout(showReviewPrompt, 600);
      }
    };

    const gotItBtn = document.createElement('button');
    gotItBtn.classList.add('onboarding-button');
    gotItBtn.textContent = t('onboardingGotIt');
    gotItBtn.addEventListener('click', dismissOnboarding);

    onboarding.appendChild(onboardingTitle);
    onboarding.appendChild(onboardingText);
    onboarding.appendChild(gotItBtn);
    document.body.appendChild(onboarding);

    // Auto-dismiss after 15 seconds.
    setTimeout(dismissOnboarding, 15000);
  }

  // Thank-you card — shown once per version to existing users right after
  // an update, in the top-right corner like the other notices. Skipped on
  // a fresh install/reset (the welcome + review cards cover that flow).
  const prevVersion = getState().lastSeenVersion;
  if (getState().hasSeenOnboarding && prevVersion !== CURRENT_VERSION) {
    setState({lastSeenVersion: CURRENT_VERSION});
    setTimeout(() => {
      const card = document.createElement('div');
      card.classList.add('onboarding-tooltip', 'thanks-card');

      const title = document.createElement('div');
      title.classList.add('onboarding-title');
      title.textContent = t('thanksTitle');

      const text = document.createElement('div');
      text.classList.add('onboarding-text');
      text.textContent = t('thanksText');

      const actions = document.createElement('div');
      actions.classList.add('review-prompt-actions');

      const rateLink = document.createElement('a');
      rateLink.classList.add('onboarding-button');
      rateLink.href = getStoreReviewUrl();
      rateLink.target = '_blank';
      rateLink.rel = 'noopener noreferrer';
      rateLink.textContent = t('rateUs');
      rateLink.addEventListener('click', () => card.remove());

      const donateLink = document.createElement('a');
      donateLink.classList.add('onboarding-button');
      donateLink.href = 'https://buymeacoffee.com/bogutskii';
      donateLink.target = '_blank';
      donateLink.rel = 'noopener noreferrer';
      donateLink.textContent = t('donate');
      donateLink.addEventListener('click', () => card.remove());

      const dismissBtn = document.createElement('button');
      dismissBtn.classList.add('review-prompt-later');
      dismissBtn.textContent = t('onboardingGotIt');
      dismissBtn.addEventListener('click', () => card.remove());

      actions.appendChild(rateLink);
      actions.appendChild(donateLink);
      actions.appendChild(dismissBtn);
      card.appendChild(title);
      card.appendChild(text);

      // Multi-platform announcement: optional sites stay inactive until the
      // user explicitly grants access, so the update card is the one chance
      // to tell existing users — and the button deep-links straight into the
      // Platforms settings tab where the grant is one click away.
      const platformBlock = document.createElement('div');
      platformBlock.style.cssText = 'margin-top:10px;padding:10px;border-radius:8px;background:rgba(29,139,241,.08);border:1px solid rgba(29,139,241,.25);';

      const platformTitle = document.createElement('div');
      platformTitle.style.cssText = 'font-weight:700;font-size:13px;margin-bottom:4px;';
      platformTitle.textContent = t('updatePlatformsTitle');

      const platformText = document.createElement('div');
      platformText.style.cssText = 'font-size:12px;line-height:1.45;opacity:.85;margin-bottom:8px;';
      platformText.textContent = t('updatePlatformsText');

      const platformBtn = document.createElement('button');
      platformBtn.classList.add('onboarding-button');
      platformBtn.style.cssText = 'border:none;cursor:pointer;width:100%;text-align:center;';
      platformBtn.textContent = t('updatePlatformsButton');
      platformBtn.addEventListener('click', () => {
        card.remove();
        openModal();
        // The activator is registered while setupModal runs — long done by
        // the time this card can appear, but guard just in case.
        if (typeof window.__vttActivateSettingsTab === 'function') {
          window.__vttActivateSettingsTab('platforms');
        }
      });

      platformBlock.appendChild(platformTitle);
      platformBlock.appendChild(platformText);
      platformBlock.appendChild(platformBtn);
      card.appendChild(platformBlock);
      card.appendChild(actions);
      document.body.appendChild(card);

      // Auto-dismiss after 30 seconds.
      setTimeout(() => card.remove(), 30000);
    }, 3000);
  }
})();
