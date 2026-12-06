// Page-world bridge for composer writes. Content scripts run in an isolated
// world where the page's expando properties — Lexical's `__lexicalEditor` and
// Tiptap's `.editor` — are invisible, so the extension cannot drive those
// editors directly. This script is injected as a page script: it receives
// write requests via the `vtt-write` CustomEvent and performs them here,
// where the editor instances are reachable. The result is reported back
// through a DOM attribute, which unlike expandos is shared between worlds.
(() => {
  if (window.__vttPageBridgeInstalled) {
    return;
  }
  window.__vttPageBridgeInstalled = true;

  const createLexicalState = (text) => ({
    root: {
      children: [{
        children: text ? [{
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          text,
          type: 'text',
          version: 1,
        }] : [],
        direction: null,
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
        textFormat: 0,
        textStyle: '',
      }],
      direction: null,
      format: '',
      indent: 0,
      type: 'root',
      version: 1,
    },
  });

  const writeLexical = (el, value) => {
    const editor = el.__lexicalEditor;
    if (!editor || typeof editor.parseEditorState !== 'function' || typeof editor.setEditorState !== 'function') {
      return false;
    }
    try {
      editor.setEditorState(editor.parseEditorState(JSON.stringify(createLexicalState(value))));
      editor.focus?.(() => {}, { defaultSelection: 'rootEnd' });
      return true;
    } catch {
      return false;
    }
  };

  const writeTiptap = (el, value) => {
    const editor = el.editor;
    if (typeof editor?.commands?.clearContent !== 'function' || typeof editor.commands.insertContent !== 'function') {
      return false;
    }
    try {
      if (typeof editor.chain === 'function') {
        let chain = editor.chain().clearContent();
        if (value) {
          chain = chain.insertContent({ type: 'paragraph', content: [{ type: 'text', text: value }] });
        }
        chain.focus('end').run();
      } else {
        editor.commands.clearContent();
        if (value) {
          editor.commands.insertContent({ type: 'paragraph', content: [{ type: 'text', text: value }] });
        }
        editor.commands.focus?.('end');
      }
      return true;
    } catch {
      return false;
    }
  };

  document.addEventListener('vtt-write', (event) => {
    const el = event.target;
    if (!(el instanceof Element)) {
      return;
    }
    const value = typeof event.detail?.text === 'string' ? event.detail.text : '';
    const ok = writeLexical(el, value) || writeTiptap(el, value);
    el.setAttribute('data-vtt-write-result', ok ? '1' : '0');
  }, true);
})();
