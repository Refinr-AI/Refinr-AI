export function getEditableElement(node) {
  if (!node) return null;
  if (node.nodeType === 3) {
    if (node.parentElement && node.parentElement.isContentEditable) {
      return node.parentElement;
    }
    const parent = node.parentElement ? node.parentElement.closest('[contenteditable="true"]') || node.parentElement.closest('[contenteditable="plaintext-only"]') : null;
    if (parent && parent.isContentEditable) return parent;
    return null;
  }
  const elementNode = node;
  if (elementNode.tagName === "INPUT" || elementNode.tagName === "TEXTAREA") {
    if (elementNode.tagName === "INPUT") {
      const type = (elementNode.type || "text").toLowerCase();
      const allowedTypes = ["text", "search", "url", "tel", "password"];
      if (!allowedTypes.includes(type)) return null;
    }
    if (elementNode.readOnly || elementNode.disabled) return null;
    return elementNode;
  }
  if (elementNode.isContentEditable) return elementNode;
  if (elementNode.closest) {
    const parent = elementNode.closest('[contenteditable="true"]') || elementNode.closest('[contenteditable="plaintext-only"]');
    if (parent && parent.isContentEditable) return parent;
  }
  return null;
}
export function replaceSelectedText(newText, activeElement, selectionRange, selectionStart, selectionEnd) {
  if (!activeElement) return;
  if (activeElement.tagName === "TEXTAREA" || activeElement.tagName === "INPUT") {
    if (selectionStart !== null && selectionEnd !== null) {
      const inputEl = activeElement;
      const val = inputEl.value;
      const newValue = val.substring(0, selectionStart) + newText + val.substring(selectionEnd);
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value"
      )?.set;
      if (activeElement.tagName === "INPUT" && nativeInputValueSetter) {
        nativeInputValueSetter.call(activeElement, newValue);
      } else if (activeElement.tagName === "TEXTAREA" && nativeTextAreaValueSetter) {
        nativeTextAreaValueSetter.call(activeElement, newValue);
      } else {
        inputEl.value = newValue;
      }
      inputEl.selectionStart = selectionStart;
      inputEl.selectionEnd = selectionStart + newText.length;
      activeElement.dispatchEvent(new Event("input", { bubbles: true }));
      activeElement.focus();
    }
    return;
  }
  if (selectionRange) {
    activeElement.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(selectionRange);
      document.execCommand("insertText", false, newText);
    }
  }
}
