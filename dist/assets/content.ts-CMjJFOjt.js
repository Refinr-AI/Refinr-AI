(function(){const d={floatingMenu:null,resultPopup:null};function C(n){var i,l;if(d.floatingMenu)return d.floatingMenu;const t=document.createElement("div");return t.id="gg-floating-menu",t.innerHTML=`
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
  `,document.body.appendChild(t),(i=t.querySelector("#gg-btn-grammar"))==null||i.addEventListener("mousedown",u=>{u.preventDefault(),u.stopPropagation(),n("grammar")}),(l=t.querySelector("#gg-btn-rephrase"))==null||l.addEventListener("mousedown",u=>{u.preventDefault(),u.stopPropagation(),n("rephrase")}),d.floatingMenu=t,t}function L(n){var i,l,u;d.resultPopup&&d.resultPopup.remove();const t=document.createElement("div");return t.id="gg-result-popup",t.innerHTML=`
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
  `,document.body.appendChild(t),(i=t.querySelector("#gg-result-close"))==null||i.addEventListener("click",()=>{x()}),(l=t.querySelector("#gg-copy-btn"))==null||l.addEventListener("click",()=>{var a;const r=((a=t.querySelector("#gg-result-body"))==null?void 0:a.textContent)||"";navigator.clipboard.writeText(r).then(()=>{const e=t.querySelector("#gg-copy-btn");e&&(e.innerHTML=`
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Copied!
        `,setTimeout(()=>{e.innerHTML=`
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            Copy
          `},1500))})}),(u=t.querySelector("#gg-replace-btn"))==null||u.addEventListener("click",()=>{var a;const r=((a=t.querySelector("#gg-result-body"))==null?void 0:a.textContent)||"";n(r),x()}),d.resultPopup=t,t}function M(n,t,i){const l=C(i);l.style.visibility="hidden",l.classList.add("gg-visible");const u=l.offsetWidth||240,r=l.offsetHeight||44,a=8;let e=n-u/2,o=t-r-12;e=Math.max(a,Math.min(e,window.innerWidth-u-a)),o<a&&(o=t+20),o+r>window.innerHeight-a&&(o=window.innerHeight-r-a),l.style.left=`${e+window.scrollX}px`,l.style.top=`${o+window.scrollY}px`,l.style.visibility=""}function w(){d.floatingMenu&&d.floatingMenu.classList.remove("gg-visible")}function y(n,t,i,l,u){const r=L(u),a=r.querySelector(".gg-result-title");a&&(a.textContent=l==="grammar"?"Grammar Fixed":"Rephrased");const e=r.querySelector("#gg-result-body");e&&(e.textContent=n),r.style.visibility="hidden",r.classList.add("gg-visible");const o=r.offsetWidth||360,s=r.offsetHeight||150,c=12;let g=t-o/2;g=Math.max(c,Math.min(g,window.innerWidth-o-c));let p=i+16;p+s>window.innerHeight-c&&(p=window.innerHeight-s-c),p<c&&(p=c,r.style.maxHeight=`${window.innerHeight-c*2}px`),r.style.left=`${g+window.scrollX}px`,r.style.top=`${p+window.scrollY}px`,r.style.visibility=""}function x(){d.resultPopup&&(d.resultPopup.classList.remove("gg-visible"),setTimeout(()=>{d.resultPopup&&(d.resultPopup.remove(),d.resultPopup=null)},200))}function P(n){if(!d.floatingMenu)return;const t=d.floatingMenu.querySelector(`[data-mode="${n}"]`);if(t){t.classList.add("gg-loading"),t.disabled=!0;const i=d.floatingMenu.querySelector(`[data-mode="${n==="grammar"?"rephrase":"grammar"}"]`);i&&(i.disabled=!0)}}function k(){d.floatingMenu&&d.floatingMenu.querySelectorAll(".gg-btn").forEach(n=>{const t=n;t.classList.remove("gg-loading"),t.disabled=!1})}function T(n){if(!n)return null;if(n.nodeType===3){if(n.parentElement&&n.parentElement.isContentEditable)return n.parentElement;const i=n.parentElement?n.parentElement.closest('[contenteditable="true"]')||n.parentElement.closest('[contenteditable="plaintext-only"]'):null;return i&&i.isContentEditable?i:null}const t=n;if(t.tagName==="INPUT"||t.tagName==="TEXTAREA"){if(t.tagName==="INPUT"){const i=(t.type||"text").toLowerCase();if(!["text","search","url","tel","password"].includes(i))return null}return t.readOnly||t.disabled?null:t}if(t.isContentEditable)return t;if(t.closest){const i=t.closest('[contenteditable="true"]')||t.closest('[contenteditable="plaintext-only"]');if(i&&i.isContentEditable)return i}return null}function R(n,t,i,l,u){var r,a;if(t){if(t.tagName==="TEXTAREA"||t.tagName==="INPUT"){if(l!==null&&u!==null){const e=t,o=e.value,s=o.substring(0,l)+n+o.substring(u),c=(r=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,"value"))==null?void 0:r.set,g=(a=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;t.tagName==="INPUT"&&c?c.call(t,s):t.tagName==="TEXTAREA"&&g?g.call(t,s):e.value=s,e.selectionStart=l,e.selectionEnd=l+n.length,t.dispatchEvent(new Event("input",{bubbles:!0})),t.focus()}return}if(i){t.focus();const e=window.getSelection();e&&(e.removeAllRanges(),e.addRange(i),document.execCommand("insertText",!1,n))}}}(()=>{let n="",t=null,i=null,l=null,u=null;const r=e=>{R(e,i,t,l,u)},a=e=>{if(!n)return;const o=t==null?void 0:t.getBoundingClientRect(),s=o?o.left+o.width/2:window.innerWidth/2,c=o?o.bottom:200;P(e);try{chrome.runtime.sendMessage({action:"process_text",text:n,mode:e},g=>{if(k(),w(),chrome.runtime.lastError){const p=chrome.runtime.lastError.message||"";p.includes("Extension context invalidated")?y("🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.",s,c,e,r):y("⚠️ Extension error: "+p,s,c,e,r);return}g!=null&&g.success?y(g.result,s,c,e,r):y("⚠️ "+((g==null?void 0:g.error)||"Unknown error occurred."),s,c,e,r)})}catch{k(),w(),y("🔄 Extension was updated. Please refresh this page (Ctrl+R / ⌘R) and try again.",s,c,e,r)}};document.addEventListener("mouseup",e=>{const o=e.target;o!=null&&o.closest("#gg-floating-menu")||o!=null&&o.closest("#gg-result-popup")||setTimeout(()=>{const s=window.getSelection(),c=s==null?void 0:s.toString().trim(),g=document.activeElement;let p=null;s&&s.rangeCount>0&&(p=s.getRangeAt(0).commonAncestorContainer);const f=T(g)||T(p)||T(o);if(!f){w();return}if(f.tagName==="TEXTAREA"||f.tagName==="INPUT"){const v=f,h=v.selectionStart||0,b=v.selectionEnd||0,m=v.value.substring(h,b).trim();if(m&&m.length>1){n=m,t=null,i=f,l=h,u=b;const E=f.getBoundingClientRect();M(e.clientX||E.left+E.width/2,E.top,a);return}}else if(c&&c.length>1&&s){n=c,s.rangeCount>0&&(t=s.getRangeAt(0).cloneRange()),i=f,l=null,u=null;const h=s.getRangeAt(0).getBoundingClientRect(),b=h.left+h.width/2,m=h.top;b===0&&m===0?M(e.clientX,e.clientY,a):M(b,m,a);return}w()},10)}),document.addEventListener("mousedown",e=>{const o=e.target;o!=null&&o.closest("#gg-floating-menu")||o!=null&&o.closest("#gg-result-popup")||(w(),x())}),document.addEventListener("keydown",e=>{e.key==="Escape"&&(w(),x())})})();
})()