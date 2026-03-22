export type ProcessMode = 'grammar' | 'rephrase';

export interface UIState {
  floatingMenu: HTMLElement | null;
  resultPopup: HTMLElement | null;
}

export const uiState: UIState = {
  floatingMenu: null,
  resultPopup: null,
};

export function createFloatingMenu(onAction: (mode: ProcessMode) => void): HTMLElement {
  if (uiState.floatingMenu) return uiState.floatingMenu;

  const menu = document.createElement('div');
  menu.id = 'gg-floating-menu';
  menu.innerHTML = `
    <button id="gg-btn-grammar" class="gg-btn" data-mode="grammar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
      Fix Grammar
    </button>
    <div class="gg-divider"></div>
    <button id="gg-btn-rephrase" class="gg-btn" data-mode="rephrase">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/>
        <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
      Rephrase
    </button>
  `;

  document.body.appendChild(menu);

  menu.querySelector('#gg-btn-grammar')?.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAction('grammar');
  });

  menu.querySelector('#gg-btn-rephrase')?.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAction('rephrase');
  });

  uiState.floatingMenu = menu;
  return menu;
}

export function createResultPopup(onReplace: (newText: string) => void): HTMLElement {
  if (uiState.resultPopup) {
    uiState.resultPopup.remove();
  }

  const popup = document.createElement('div');
  popup.id = 'gg-result-popup';
  popup.innerHTML = `
    <div class="gg-result-header">
      <span class="gg-result-title">Result</span>
      <button class="gg-result-close" id="gg-result-close">&times;</button>
    </div>
    <div class="gg-result-body" id="gg-result-body"></div>
    <div class="gg-result-actions">
      <button class="gg-action-btn gg-action-copy" id="gg-copy-btn">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        Copy
      </button>
      <button class="gg-action-btn gg-action-replace" id="gg-replace-btn">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Replace
      </button>
    </div>
  `;

  document.body.appendChild(popup);

  popup.querySelector('#gg-result-close')?.addEventListener('click', () => {
    hideResultPopup();
  });

  popup.querySelector('#gg-copy-btn')?.addEventListener('click', () => {
    const text = popup.querySelector('#gg-result-body')?.textContent || '';
    navigator.clipboard.writeText(text).then(() => {
      const btn = popup.querySelector('#gg-copy-btn');
      if (btn) {
        btn.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Copied!
        `;
        setTimeout(() => {
          btn.innerHTML = `
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            Copy
          `;
        }, 1500);
      }
    });
  });

  popup.querySelector('#gg-replace-btn')?.addEventListener('click', () => {
    const newText = popup.querySelector('#gg-result-body')?.textContent || '';
    onReplace(newText);
    hideResultPopup();
  });

  uiState.resultPopup = popup;
  return popup;
}

export function showMenu(x: number, y: number, onAction: (mode: ProcessMode) => void) {
  const menu = createFloatingMenu(onAction);
  menu.style.visibility = 'hidden';
  menu.classList.add('gg-visible');

  const menuWidth = menu.offsetWidth || 240;
  const menuHeight = menu.offsetHeight || 44;
  const padding = 8;

  let left = x - menuWidth / 2;
  let top = y - menuHeight - 12;

  left = Math.max(padding, Math.min(left, window.innerWidth - menuWidth - padding));
  
  if (top < padding) {
    top = y + 20;
  }
  if (top + menuHeight > window.innerHeight - padding) {
    top = window.innerHeight - menuHeight - padding;
  }

  menu.style.left = `${left + window.scrollX}px`;
  menu.style.top = `${top + window.scrollY}px`;
  menu.style.visibility = '';
}

export function hideMenu() {
  if (uiState.floatingMenu) {
    uiState.floatingMenu.classList.remove('gg-visible');
  }
}

export function showResultPopup(text: string, x: number, y: number, mode: ProcessMode, onReplace: (newText: string) => void) {
  const popup = createResultPopup(onReplace);
  const titleEl = popup.querySelector('.gg-result-title');
  if (titleEl) {
    titleEl.textContent = mode === 'grammar' ? 'Grammar Fixed' : 'Rephrased';
  }

  const bodyEl = popup.querySelector('#gg-result-body');
  if (bodyEl) {
    bodyEl.textContent = text;
  }

  popup.style.visibility = 'hidden';
  popup.classList.add('gg-visible');

  const popupWidth = popup.offsetWidth || 360;
  const popupHeight = popup.offsetHeight || 150;
  const padding = 12;

  let left = x - popupWidth / 2;
  left = Math.max(padding, Math.min(left, window.innerWidth - popupWidth - padding));

  let top = y + 16;

  if (top + popupHeight > window.innerHeight - padding) {
    top = window.innerHeight - popupHeight - padding;
  }

  if (top < padding) {
    top = padding;
    popup.style.maxHeight = `${window.innerHeight - (padding * 2)}px`;
  }

  popup.style.left = `${left + window.scrollX}px`;
  popup.style.top = `${top + window.scrollY}px`;
  popup.style.visibility = '';
}

export function hideResultPopup() {
  if (uiState.resultPopup) {
    uiState.resultPopup.classList.remove('gg-visible');
    setTimeout(() => {
      if (uiState.resultPopup) {
        uiState.resultPopup.remove();
        uiState.resultPopup = null;
      }
    }, 200);
  }
}

export function showLoading(mode: ProcessMode) {
  if (!uiState.floatingMenu) return;
  const btn = uiState.floatingMenu.querySelector(`[data-mode="${mode}"]`) as HTMLButtonElement | null;
  if (btn) {
    btn.classList.add('gg-loading');
    btn.disabled = true;
    const otherBtn = uiState.floatingMenu.querySelector(`[data-mode="${mode === 'grammar' ? 'rephrase' : 'grammar'}"]`) as HTMLButtonElement | null;
    if (otherBtn) otherBtn.disabled = true;
  }
}

export function hideLoading() {
  if (!uiState.floatingMenu) return;
  uiState.floatingMenu.querySelectorAll('.gg-btn').forEach(node => {
    const btn = node as HTMLButtonElement;
    btn.classList.remove('gg-loading');
    btn.disabled = false;
  });
}
