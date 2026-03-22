import "/content/content.css.js";
import {
  showMenu,
  hideMenu,
  showResultPopup,
  hideResultPopup,
  showLoading,
  hideLoading
} from "/content/ui.ts.js";
import { getEditableElement, replaceSelectedText } from "/content/utils.ts.js";
(() => {
  let selectedText = "";
  let selectionRange = null;
  let activeElement = null;
  let selectionStart = null;
  let selectionEnd = null;
  const handleReplace = (newText) => {
    replaceSelectedText(newText, activeElement, selectionRange, selectionStart, selectionEnd);
  };
  const handleAction = (mode) => {
    if (!selectedText) return;
    const rect = selectionRange?.getBoundingClientRect();
    const menuX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const menuY = rect ? rect.bottom : 200;
    showLoading(mode);
    try {
      chrome.runtime.sendMessage(
        { action: "process_text", text: selectedText, mode },
        (response) => {
          hideLoading();
          hideMenu();
          if (chrome.runtime.lastError) {
            const errMsg = chrome.runtime.lastError.message || "";
            if (errMsg.includes("Extension context invalidated")) {
              showResultPopup(
                "🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.",
                menuX,
                menuY,
                mode,
                handleReplace
              );
            } else {
              showResultPopup(
                "⚠️ Extension error: " + errMsg,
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
              "⚠️ " + (response?.error || "Unknown error occurred."),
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
        "🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.",
        menuX,
        menuY,
        mode,
        handleReplace
      );
    }
  };
  document.addEventListener("mouseup", (e) => {
    const target = e.target;
    if (target?.closest("#gg-floating-menu") || target?.closest("#gg-result-popup")) return;
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      const active = document.activeElement;
      let editableNode = null;
      if (selection && selection.rangeCount > 0) {
        editableNode = selection.getRangeAt(0).commonAncestorContainer;
      }
      const targetEditable = getEditableElement(active) || getEditableElement(editableNode) || getEditableElement(target);
      if (!targetEditable) {
        hideMenu();
        return;
      }
      if (targetEditable.tagName === "TEXTAREA" || targetEditable.tagName === "INPUT") {
        const inputEl = targetEditable;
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
          showMenu(e.clientX || rect.left + rect.width / 2, rect.top, handleAction);
          return;
        }
      } else {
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
  document.addEventListener("mousedown", (e) => {
    const target = e.target;
    if (target?.closest("#gg-floating-menu") || target?.closest("#gg-result-popup")) return;
    hideMenu();
    hideResultPopup();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideMenu();
      hideResultPopup();
    }
  });
})();
