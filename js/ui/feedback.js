import { esc, $ } from "../lib/utils.js";
import { TRASH_SVG } from "./icons.js";

const toastBox = $("#toast");

export function toast(msg, type){
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " error" : "");
  el.textContent = msg;
  toastBox.appendChild(el);
  setTimeout(function(){ el.remove(); }, 3400);
}

export function confirmDialog(opts){
  return new Promise(function(resolve){
    const prev = document.activeElement;
    const icon = opts.icon === undefined ? TRASH_SVG : opts.icon;
    const wrap = document.createElement("div");
    wrap.className = "modal";
    wrap.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="md-title" aria-describedby="md-desc">' +
        (icon ? '<div class="modal-icon" aria-hidden="true">' + icon + '</div>' : '') +
        '<h3 id="md-title">' + esc(opts.title || "Confirmar") + '</h3>' +
        '<p id="md-desc">' + (opts.message || "") + '</p>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn sec" data-cancel>' + esc(opts.cancelText || "Cancelar") + '</button>' +
          '<button type="button" class="btn" data-ok>' + esc(opts.okText || "Eliminar") + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const cancel = wrap.querySelector("[data-cancel]");
    const ok = wrap.querySelector("[data-ok]");
    let done = false;

    function close(result){
      if(done) return;
      done = true;
      document.removeEventListener("keydown", onKey);
      wrap.remove();
      document.body.style.overflow = oldOverflow;
      if(prev && prev.focus){ try{ prev.focus(); }catch(e){} }
      resolve(result);
    }

    function onKey(e){
      if(e.key === "Escape"){ e.preventDefault(); close(false); return; }
      if(e.key !== "Tab") return;
      const items = [cancel, ok];
      const i = items.indexOf(document.activeElement);
      if(e.shiftKey && i <= 0){ e.preventDefault(); ok.focus(); }
      else if(!e.shiftKey && (i === -1 || i === items.length - 1)){ e.preventDefault(); cancel.focus(); }
    }

    cancel.addEventListener("click", function(){ close(false); });
    ok.addEventListener("click", function(){ close(true); });
    wrap.addEventListener("mousedown", function(e){ if(e.target === wrap) close(false); });
    document.addEventListener("keydown", onKey);
    cancel.focus();
  });
}
