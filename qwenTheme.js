import {getState} from './state.js';

// Qwen ships a complete dark theme in its CSS (variable overrides under the
// .dark class on <html>) but never enables it for users — the app boots into
// .light and rewrites localStorage back to "light". The extension therefore
// owns the class itself: applyDark swaps it and a MutationObserver re-applies
// it whenever the site's own scripts restore the light class.
let observer = null;

const applyDark = () => {
  const html = document.documentElement;
  if (!html.classList.contains('dark')) {
    html.classList.remove('light');
    html.classList.add('dark');
  }
};

export const syncQwenDarkTheme = () => {
  const html = document.documentElement;
  if (getState().qwenDarkTheme) {
    applyDark();
    if (!observer) {
      observer = new MutationObserver(() => {
        // Guarded by applyDark's contains() check — re-adding the class
        // triggers this observer once more and then stops.
        applyDark();
      });
      observer.observe(html, {attributes: true, attributeFilter: ['class']});
    }
  } else {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (html.classList.contains('dark')) {
      html.classList.remove('dark');
      html.classList.add('light');
    }
  }
};

export const initQwenDarkTheme = () => {
  if (getState().qwenDarkTheme) {
    syncQwenDarkTheme();
  }
};
