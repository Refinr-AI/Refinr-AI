/* ── Refinr AI Popup Script ── */

const DEFAULTS = {
  grammarPrompt:
    'Fix the grammar of the following text. Return ONLY the corrected text, nothing else. Do not add any explanation or quotes around the text.',
  rephrasePrompt:
    'Rephrase the following text to make it clearer and more professional. Return ONLY the rephrased text, nothing else. Do not add any explanation or quotes around the text.',
};

/* ─── DOM Refs ─── */
const apiProvider = document.querySelector<HTMLSelectElement>('#apiProvider')!;
const apiKey = document.querySelector<HTMLInputElement>('#apiKey')!;
const toggleKey = document.querySelector<HTMLButtonElement>('#toggleKey')!;
const grammarPrompt = document.querySelector<HTMLTextAreaElement>('#grammarPrompt')!;
const rephrasePrompt = document.querySelector<HTMLTextAreaElement>('#rephrasePrompt')!;
const saveSettingsBtn = document.querySelector<HTMLButtonElement>('#saveSettings')!;
const savePromptsBtn = document.querySelector<HTMLButtonElement>('#savePrompts')!;
const statusBar = document.querySelector<HTMLDivElement>('#statusBar')!;

/* ─── Load Saved Data ─── */
chrome.storage.local.get(
  ['apiKey', 'apiProvider', 'grammarPrompt', 'rephrasePrompt'],
  (data) => {
    if (data.apiKey) apiKey.value = data.apiKey as string;
    if (data.apiProvider) apiProvider.value = data.apiProvider as string;
    grammarPrompt.value = (data.grammarPrompt as string) || DEFAULTS.grammarPrompt;
    rephrasePrompt.value = (data.rephrasePrompt as string) || DEFAULTS.rephrasePrompt;
  }
);

/* ─── Tab Switching ─── */
document.querySelectorAll<HTMLButtonElement>('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    tab.classList.add('active');
    const tabContent = document.querySelector(`#tab-${tab.dataset.tab}`);
    tabContent?.classList.add('active');
  });
});

/* ─── Toggle API Key Visibility ─── */
toggleKey.addEventListener('click', () => {
  const isPassword = apiKey.type === 'password';
  apiKey.type = isPassword ? 'text' : 'password';
  toggleKey.innerHTML = isPassword
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
      </svg>`;
});

/* ─── Save Settings ─── */
saveSettingsBtn.addEventListener('click', () => {
  const key = apiKey.value.trim();
  if (!key) {
    showStatus('Please enter an API key.', 'error');
    return;
  }

  chrome.storage.local.set(
    { apiKey: key, apiProvider: apiProvider.value },
    () => showStatus('Settings saved successfully!', 'success')
  );
});

/* ─── Save Prompts ─── */
savePromptsBtn.addEventListener('click', () => {
  chrome.storage.local.set(
    {
      grammarPrompt: grammarPrompt.value.trim() || DEFAULTS.grammarPrompt,
      rephrasePrompt: rephrasePrompt.value.trim() || DEFAULTS.rephrasePrompt,
    },
    () => showStatus('Prompts saved successfully!', 'success')
  );
});

/* ─── Reset Prompt Buttons ─── */
document.querySelectorAll<HTMLButtonElement>('.reset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    if (target === 'grammarPrompt') {
      grammarPrompt.value = DEFAULTS.grammarPrompt;
    } else if (target === 'rephrasePrompt') {
      rephrasePrompt.value = DEFAULTS.rephrasePrompt;
    }
  });
});

/* ─── Status Message ─── */
function showStatus(message: string, type: 'success' | 'error'): void {
  statusBar.textContent = message;
  statusBar.className = `status-bar visible ${type}`;
  setTimeout(() => {
    statusBar.className = 'status-bar';
  }, 2500);
}
