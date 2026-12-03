import { ITERATIONS } from "../config.js";
import { esc, decodeBase64Url, $, optionsHtml } from "../lib/utils.js";
import { hasCrypto, decryptText } from "../lib/crypto.js";

export function renderPlay(payload){
  const app = $("#app");
  let data;
  try{
    data = JSON.parse(decodeBase64Url(payload));
    if(!data || !data.a || !data.p) throw new Error("bad");
  }catch(e){
    app.innerHTML = '<div class="wrap"><div class="card play"><div class="emoji">😕</div>' +
      '<h1>Enlace inválido</h1><p class="hint" style="text-align:center">Este enlace no es válido o está incompleto. Pide de nuevo el enlace a quien organiza el juego.</p>' +
      '<a class="btn block" href="#/" style="margin-top:16px">Ir al inicio</a></div></div>';
    return;
  }

  const names = Object.keys(data.a).sort(function(a,b){ return a.localeCompare(b, "es"); });
  app.innerHTML = '<div class="wrap"><div class="card play">' +
    '<div class="emoji">🎄🎁</div><h1>' + esc(data.t || "Amigo secreto") + '</h1>' +
    '<p class="hint" style="text-align:center">Elige tu nombre y escribe tu PIN privado.</p>' +
    '<label class="lbl" for="quien" style="margin-top:18px">¿Quién eres?</label>' +
    '<select id="quien">' + optionsHtml(names, "Elige tu nombre…") + '</select>' +
    '<label class="lbl" for="pin" style="margin-top:14px">Tu PIN (6 dígitos)</label>' +
    '<input type="password" id="pin" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="off">' +
    '<button class="btn block" id="ver" style="margin-top:18px">Ver mi amigo secreto</button>' +
    '<div class="msg" id="msg"></div>' +
    '<div class="res" id="res"><p>Tu amigo secreto es</p><div class="name" id="amigo"></div>' +
    '<p>🤫 Mantenlo en secreto hasta el intercambio.</p></div>' +
    '<p class="foot">¿Quieres organizar el tuyo? <a href="#/" style="color:var(--rojo);font-weight:700">Crear un juego</a></p>' +
    '</div></div>';

  const personSelect = $("#quien");
  const pinInput = $("#pin");
  const message = $("#msg");
  const result = $("#res");
  const friend = $("#amigo");

  async function reveal(){
    result.classList.remove("show"); message.textContent = "";
    if(!personSelect.value){ message.textContent = "Elige tu nombre."; return; }
    const pin = pinInput.value.trim();
    if(!/^\d{6}$/.test(pin)){ message.textContent = "El PIN tiene 6 dígitos."; return; }
    if(!hasCrypto()){ message.textContent = "Abre este enlace con https para poder descifrar."; return; }
    try{
      const text = await decryptText(data.a[personSelect.value], pin, data.it || ITERATIONS);
      friend.textContent = text; result.classList.add("show");
    }catch(e){ message.textContent = "PIN incorrecto. Revisa e intenta de nuevo."; }
  }

  $("#ver").addEventListener("click", reveal);
  pinInput.addEventListener("keydown", function(e){ if(e.key === "Enter") reveal(); });
}
