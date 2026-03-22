import "./content.css";
import { 
  showMenu, 
  hideMenu, 
  showResultPopup, 
  hideResultPopup, 
  showLoading, 
  hideLoading, 
  ProcessMode 
} from "./ui";
import { getEditableElement, replaceSelectedText } from "./utils";

(() => {
  /* ─── State ─── */
  let selectedText = '';
  let selectionRange: Range | null = null;
  let activeElement: HTMLElement | null = null;
  let selectionStart: number | null = null;
  let selectionEnd: number | null = null;

  /* ─── Handlers ─── */
  const handleReplace = (newText: string) => {
    replaceSelectedText(newText, activeElement, selectionRange, selectionStart, selectionEnd);
  };

  const handleAction = (mode: ProcessMode) => {
    if (!selectedText) return;

    const rect = selectionRange?.getBoundingClientRect();
    const menuX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const menuY = rect ? rect.bottom : 200;

    showLoading(mode);

    try {
      chrome.runtime.sendMessage(
        { action: 'process_text', text: selectedText, mode },
        (response) => {
          hideLoading();
          hideMenu();

          if (chrome.runtime.lastError) {
            const errMsg = chrome.runtime.lastError.message || '';
            if (errMsg.includes('Extension context invalidated')) {
              showResultPopup(
                '🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.',
                menuX,
                menuY,
                mode,
                handleReplace
              );
            } else {
              showResultPopup(
                '⚠️ Extension error: ' + errMsg,
                menuX,
                menuY,
                mode,
                handleReplace
              );
            }
            return;
          }

          if (response?.success) {
            showResultPopup(response.result, menuX, menuY, mode, handleReplace);
          } else {
            showResultPopup(
              '⚠️ ' + (response?.error || 'Unknown error occurred.'),
              menuX,
              menuY,
              mode,
              handleReplace
            );
          }
        }
      );
    } catch (err) {
      hideLoading();
      hideMenu();
      showResultPopup(
        '🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.',
        menuX,
        menuY,
        mode,
        handleReplace
      );
    }
  };

  /* ─── Listen for Text Selection ─── */
  document.addEventListener('mouseup', (e) => {
    const target = e.target as HTMLElement | null;
    // Don't trigger if clicking on our own UI
    if (target?.closest('#gg-floating-menu') || target?.closest('#gg-result-popup')) return;

    // Small delay to let the selection finalize
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();

      const active = document.activeElement as HTMLElement | null;
      
      let editableNode: Node | null = null;
      if (selection && selection.rangeCount > 0) {
        editableNode = selection.getRangeAt(0).commonAncestorContainer;
      }

      // Check if the current context is editable
      const targetEditable = getEditableElement(active) || getEditableElement(editableNode) || getEditableElement(target);

      if (!targetEditable) {
        hideMenu();
        return;
      }

      // Check active element for input/textarea
      if (targetEditable.tagName === 'TEXTAREA' || targetEditable.tagName === 'INPUT') {
        const inputEl = targetEditable as HTMLInputElement | HTMLTextAreaElement;
        const start = inputEl.selectionStart || 0;
        const end = inputEl.selectionEnd || 0;
        const inputText = inputEl.value.substring(start, end).trim();
        
        if (inputText && inputText.length > 1) {
          selectedText = inputText;
          selectionRange = null;
          activeElement = targetEditable;
          selectionStart = start;
          selectionEnd = end;

          const rect = targetEditable.getBoundingClientRect();
          showMenu(e.clientX || (rect.left + rect.width / 2), rect.top, handleAction);
          return;
        }
      } else {
        // Regular text selection inside contenteditable
        if (text && text.length > 1 && selection) {
          selectedText = text;
          if (selection.rangeCount > 0) {
            selectionRange = selection.getRangeAt(0).cloneRange();
          }
          activeElement = targetEditable;
          selectionStart = null;
          selectionEnd = null;

          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          const menuX = rect.left + rect.width / 2;
          const menuY = rect.top;
          
          if (menuX === 0 && menuY === 0) {
            showMenu(e.clientX, e.clientY, handleAction);
          } else {
            showMenu(menuX, menuY, handleAction);
          }
          return;
        }
      }

      hideMenu();
    }, 10);
  });

  // Hide menu on scroll / click elsewhere
  document.addEventListener('mousedown', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('#gg-floating-menu') || target?.closest('#gg-result-popup')) return;
    hideMenu();
    hideResultPopup();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideMenu();
      hideResultPopup();
    }
  });
})();
