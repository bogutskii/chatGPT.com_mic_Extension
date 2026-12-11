// Central registry of supported AI chat platforms — the single source of
// truth for domains, host permission patterns and integration metadata.
//
// Architecture notes:
// - `mandatory: true` platforms stay in manifest host_permissions and static
//   content_scripts: they were part of the original permission set, so
//   existing users already approved them and updates never escalate.
// - `mandatory: false` platforms live in optional_host_permissions. Access is
//   granted per-platform through an explicit user action, and the content
//   script is registered dynamically only after the grant. Adding a future
//   platform must follow this optional path — never grow mandatory hosts.
export const PLATFORMS = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    mandatory: true,
    hostPatterns: ['*://chatgpt.com/*'],
    domains: ['chatgpt.com'],
    url: 'https://chatgpt.com/',
    color: '#74aa9c',
    letter: 'G',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    mandatory: true,
    hostPatterns: ['*://chat.deepseek.com/*'],
    domains: ['chat.deepseek.com'],
    url: 'https://chat.deepseek.com/',
    color: '#6cb3ff',
    letter: 'D',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    mandatory: false,
    hostPatterns: [
      '*://kimi.com/*',
      '*://www.kimi.com/*',
      '*://kimi.ai/*',
      '*://www.kimi.ai/*',
      '*://kimi.moonshot.cn/*',
    ],
    domains: ['kimi.com', 'kimi.ai', 'kimi.moonshot.cn'],
    // kimi.ai is the localized international version; kimi.com is Chinese-facing.
    url: 'https://www.kimi.ai/',
    urlCn: 'https://www.kimi.com/',
    color: '#bd9dff',
    letter: 'K',
  },
  {
    id: 'qwen',
    name: 'Qwen',
    mandatory: false,
    hostPatterns: ['*://chat.qwen.ai/*'],
    domains: ['chat.qwen.ai'],
    url: 'https://chat.qwen.ai/',
    color: '#a78bfa',
    letter: 'Q',
  },
  {
    id: 'grok',
    name: 'Grok',
    mandatory: false,
    hostPatterns: ['*://grok.com/*', '*://www.grok.com/*'],
    domains: ['grok.com'],
    url: 'https://grok.com/',
    color: '#ff9152',
    letter: 'X',
  },
  {
    id: 'zai',
    name: 'Z.ai',
    mandatory: false,
    hostPatterns: ['*://z.ai/*', '*://www.z.ai/*', '*://chat.z.ai/*'],
    domains: ['z.ai', 'chat.z.ai'],
    url: 'https://chat.z.ai/',
    color: '#4ce0c5',
    letter: 'Z',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    mandatory: false,
    hostPatterns: ['*://perplexity.ai/*', '*://www.perplexity.ai/*'],
    domains: ['perplexity.ai'],
    url: 'https://www.perplexity.ai/',
    color: '#ffd057',
    letter: 'P',
  },
];

export const OPTIONAL_PLATFORMS = PLATFORMS.filter((p) => !p.mandatory);
export const MANDATORY_PLATFORMS = PLATFORMS.filter((p) => p.mandatory);

// Content-script match patterns of every platform (used by the background
// worker for dynamic registration and tab lookups).
export const platformScriptId = (id) => `platform:${id}`;
