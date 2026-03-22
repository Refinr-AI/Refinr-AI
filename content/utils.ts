export function getEditableElement(node: Node | null): HTMLElement | null {
  if (!node) return null;
  
  // If it's a text node, check its parent
  if (node.nodeType === 3) {
    if (node.parentElement && node.parentElement.isContentEditable) {
      return node.parentElement;
    }
    const parent = node.parentElement ? (node.parentElement.closest('[contenteditable="true"]') || node.parentElement.closest('[contenteditable="plaintext-only"]')) : null;
    if (parent && (parent as HTMLElement).isContentEditable) return parent as HTMLElement;
    return null;
  }

  const elementNode = node as HTMLElement;

  if (elementNode.tagName === 'INPUT' || elementNode.tagName === 'TEXTAREA') {
    if (elementNode.tagName === 'INPUT') {
      const type = ((elementNode as HTMLInputElement).type || 'text').toLowerCase();
      // Types that support selectionStart/selectionEnd in most browsers
      const allowedTypes = ['text', 'search', 'url', 'tel', 'password'];
      if (!allowedTypes.includes(type)) return null;
    }
    if ((elementNode as HTMLInputElement).readOnly || (elementNode as HTMLInputElement).disabled) return null;
    return elementNode;
  }
  
  if (elementNode.isContentEditable) return elementNode;
  
  if (elementNode.closest) {
    const parent = elementNode.closest('[contenteditable="true"]') || elementNode.closest('[contenteditable="plaintext-only"]');
    if (parent && (parent as HTMLElement).isContentEditable) return parent as HTMLElement;
  }
  
  return null;
}

export function replaceSelectedText(
  newText: string,
  activeElement: HTMLElement | null,
  selectionRange: Range | null,
  selectionStart: number | null,
  selectionEnd: number | null
) {
  if (!activeElement) return;

  // If selection was in an input/textarea
  if (activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'INPUT') {
    if (selectionStart !== null && selectionEnd !== null) {
      const inputEl = activeElement as HTMLInputElement | HTMLTextAreaElement;
      const val = inputEl.value;
      const newValue = val.substring(0, selectionStart) + newText + val.substring(selectionEnd);
      
      // React 15/16/17/18 input value setter workaround
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set;

      if (activeElement.tagName === 'INPUT' && nativeInputValueSetter) {
        nativeInputValueSetter.call(activeElement, newValue);
      } else if (activeElement.tagName === 'TEXTAREA' && nativeTextAreaValueSetter) {
        nativeTextAreaValueSetter.call(activeElement, newValue);
      } else {
        inputEl.value = newValue;
      }

      inputEl.selectionStart = selectionStart;
      inputEl.selectionEnd = selectionStart + newText.length;
      activeElement.dispatchEvent(new Event('input', { bubbles: true }));
      activeElement.focus();
    }
    return;
  }

  // For contenteditable elements
  if (selectionRange) {
    activeElement.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(selectionRange);
      document.execCommand('insertText', false, newText);
    }
  }
}
