import {t, loadLocaleOverride} from './i18n.js';
import {PLATFORMS} from './platforms.js';

// Bridge page for permission requests initiated inside the in-page settings
// modal. chrome.permissions is unavailable to content scripts and requires a
// user gesture in an extension page — this page provides exactly that.
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const {uiLanguage} = await chrome.storage.local.get('uiLanguage');
    await loadLocaleOverride(uiLanguage);
  } catch {}

  const platformId = new URLSearchParams(location.search).get('platform');
  const isAll = platformId === 'all';
  const platform = isAll ? null : PLATFORMS.find((p) => p.id === platformId && !p.mandatory);
  const chip = document.getElementById('chip');
  const title = document.getElementById('title');
  const intro = document.getElementById('intro');
  const btn = document.getElementById('enableBtn');

  if (!isAll && !platform) {
    title.textContent = 'Unknown platform';
    btn.style.display = 'none';
    return;
  }

  const hostPatterns = isAll
    ? PLATFORMS.filter((p) => !p.mandatory).flatMap((p) => p.hostPatterns)
    : platform.hostPatterns;
  const label = isAll ? PLATFORMS.filter((p) => !p.mandatory).map((p) => p.name).join(', ') : platform.name;

  chip.style.background = isAll ? '#1d8bf1' : platform.color;
  chip.textContent = isAll ? '✦' : platform.letter;
  title.textContent = `${t('accessPageTitle')} — ${label}`;
  intro.textContent = t('accessPageIntro', isAll ? label : (platform.domains[0] || platform.name));
  btn.textContent = t('accessPageEnable');

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    let granted = false;
    try {
      // One request covering every not-yet-granted optional origin — Chrome
      // shows a single approval prompt for the whole set.
      const missing = [];
      for (const pattern of hostPatterns) {
        if (!(await chrome.permissions.contains({origins: [pattern]}))) {
          missing.push(pattern);
        }
      }
      granted = missing.length === 0
        ? true
        : await chrome.permissions.request({origins: missing});
    } catch {}
    if (granted) {
      intro.textContent = t('accessPageDone');
      intro.classList.add('done');
      btn.style.display = 'none';
      showContinue();
    } else {
      btn.disabled = false;
    }
  });

  // After the grant, continue the journey: take the user straight to the
  // platform they just enabled (auto-navigate for a single platform, plus
  // an explicit button in case the navigation was blocked or unwanted).
  function showContinue() {
    const targets = isAll
      ? PLATFORMS.filter((pl) => !pl.mandatory)
      : [platform];
    const row = document.createElement('div');
    row.style.cssText = 'margin-top:16px;display:flex;flex-direction:column;gap:8px;';
    targets.forEach((pl) => {
      const link = document.createElement('button');
      link.style.cssText = 'font-size:13px;font-weight:700;border:none;background:#1d8bf1;color:#fff;border-radius:8px;padding:9px 16px;cursor:pointer;';
      link.textContent = `${t('accessPageOpenSite')} — ${pl.name}`;
      link.addEventListener('click', () => {
        window.location.href = pl.url || `https://${pl.domains[0]}/`;
      });
      row.appendChild(link);
    });
    document.body.appendChild(row);
    if (!isAll) {
      setTimeout(() => {
        window.location.href = platform.url || `https://${platform.domains[0]}/`;
      }, 1200);
    }
  }
});
