import { state, emptyGroup, saveState } from "../lib/storage.js";
import { uid, $, $$ } from "../lib/utils.js";
import { navigate } from "../router.js";

function groupCount(value){
  return Math.max(1, Math.min(20, parseInt(value, 10) || 1));
}

export function renderNew(){
  const app = $("#app");
  app.innerHTML = '<div class="wrap">' +
    '<div class="top"><a href="#/" class="btn ghost sm" title="Volver">←</a><div class="brand" style="font-size:19px">Nuevo juego</div></div>' +
    '<div class="card"><label class="lbl">Nombre del juego</label>' +
    '<input type="text" id="ename" maxlength="60" placeholder="Ej. Mi juego 2026">' +
    '<p class="hint">Es el nombre que agrupa los grupos. Ej: “Mi juego 2026”.</p>' +
    '<div class="field"><label class="lbl">¿Cuántos grupos quieres crear?</label>' +
    '<input type="number" id="count" min="1" max="20" value="2">' +
    '<p class="hint">Ej: 2 grupos → “Grupo 1” y “Grupo 2”. Podrás añadir o quitar grupos después.</p></div>' +
    '<div class="gnames" id="gnames"></div></div>' +
    '<div class="card"><button class="btn block" id="create">Crear juego</button>' +
    '<a class="btn ghost block" href="#/" style="margin-top:10px">Cancelar</a></div>' +
    '</div>';

  const namesBox = $("#gnames");
  const countEl = $("#count");

  function drawNames(){
    const count = groupCount(countEl.value);
    let html = "";
    for(let i=0;i<count;i++){
      html += '<label class="lbl" style="margin-top:10px">Nombre del grupo ' + (i+1) + '</label>' +
        '<input type="text" data-gname maxlength="40" placeholder="Ej. Grupo ' + (i+1) + '" value="Grupo ' + (i+1) + '">';
    }
    namesBox.innerHTML = html;
  }
  countEl.addEventListener("input", drawNames);
  drawNames();

  $("#create").addEventListener("click", function(){
    const name = $("#ename").value.trim() || "Mi juego";
    const count = groupCount(countEl.value);
    const inputs = $$("[data-gname]");
    const groups = [];
    for(let i=0;i<count;i++){
      const value = inputs[i] ? inputs[i].value.trim() : "";
      groups.push(emptyGroup(value || ("Grupo " + (i+1))));
    }
    const now = Date.now();
    const event = { id:uid(), name:name, createdAt:now, updatedAt:now, groups:groups };
    state.events.push(event); saveState(); navigate("/event/" + event.id);
  });
}
