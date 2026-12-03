import { state, getEvent, removeEvent, importData } from "../lib/storage.js";
import { esc, download, $, $$, bindActivation, plural } from "../lib/utils.js";
import { toast } from "../ui/feedback.js";
import { confirmDeleteEvent } from "../ui/dialogs.js";
import { TRASH_SVG } from "../ui/icons.js";
import { hasCrypto } from "../lib/crypto.js";
import { uiState } from "../ui/view-state.js";
import { navigate } from "../router.js";

export function renderHome(){
  const events = state.events.slice().sort(function(a,b){ return (b.updatedAt||0) - (a.updatedAt||0); });
  uiState.showAssignments = false;
  const app = $("#app");

  let list;
  if(!events.length){
    list = '<p class="hint">Aún no tienes juegos. Crea el primero.</p>';
  } else {
    list = events.map(function(event){
      const total = event.groups.length;
      const done = event.groups.filter(function(group){ return group.generated; }).length;
      return '<div class="game" data-open-event="' + esc(event.id) + '" role="button" tabindex="0" aria-label="Abrir juego ' + esc(event.name || "Sin título") + '">' +
        '<div class="info"><b>' + esc(event.name || "Sin título") + '</b>' +
        '<div class="meta">' + total + ' ' + plural(total, "grupo") + ' · ' + done + ' ' + plural(done, "sorteado") + '</div></div>' +
        '<span class="badge ' + (done === total && total > 0 ? "done" : "") + '">' + (done === total && total > 0 ? "Listo" : "Borrador") + '</span>' +
        '<button class="delbtn" data-del-event="' + esc(event.id) + '" title="Eliminar juego completo" aria-label="Eliminar juego ' + esc(event.name || "Sin título") + '">' + TRASH_SVG + '<span class="lbl">Eliminar</span></button>' +
        '<span class="chev" aria-hidden="true">›</span>' +
        '</div>';
    }).join("");
  }

  const cryptoWarn = hasCrypto() ? "" :
    '<div class="banner">Para generar enlaces, abre esta página con <b>https</b> (GitHub Pages, Vercel…) o en <b>localhost</b>. Abrir el archivo con doble clic bloquea el cifrado.</div>';

  app.innerHTML = '<div class="wrap">' +
    '<div class="top"><div class="brand">🎄 Amigo <span>Secreto</span></div></div>' +
    '<p class="sub">Crea un juego, elige cuántos grupos tendrá y comparte un enlace por grupo.</p>' +
    cryptoWarn +
    '<div class="card"><button class="btn block" id="newgame">＋ Crear juego</button>' +
    '<p class="hint">Un juego puede tener dos o más grupos (ej. Grupo A y Grupo B). Cada grupo genera su propio enlace y pertenece solo a ese juego.</p></div>' +
    '<div class="card"><div class="row" style="justify-content:space-between"><b>Tus juegos</b><span class="badge">' + events.length + '</span></div>' + list + '</div>' +
    '<div class="card"><b style="display:block;margin-bottom:4px">Respaldo</b>' +
    '<p class="hint" style="margin-top:0">Los juegos se guardan en este navegador. Exporta un respaldo para moverlos a otro dispositivo.</p>' +
    '<div class="row"><button class="btn sec sm" id="export">Exportar respaldo</button>' +
    '<button class="btn ghost sm" id="import">Importar respaldo</button>' +
    '<input type="file" id="file" accept="application/json,.json" hidden></div></div>' +
    '<p class="foot">Hecho para jugar en familia · Funciona en el móvil</p>' +
    '</div>';

  $("#newgame").addEventListener("click", function(){ navigate("/new"); });

  bindActivation("[data-open-event]", function(row){
    navigate("/event/" + row.getAttribute("data-open-event"));
  });

  $$("[data-del-event]").forEach(function(btn){
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      const id = btn.getAttribute("data-del-event");
      const event = getEvent(id);
      if(!event) return;
      confirmDeleteEvent(event).then(function(ok){
        if(!ok) return;
        removeEvent(id);
        toast("Juego eliminado");
        renderHome();
      });
    });
  });

  $("#export").addEventListener("click", function(){
    download("amigo-secreto-respaldo.json", JSON.stringify(state, null, 2), "application/json");
  });

  const file = $("#file");
  $("#import").addEventListener("click", function(){ file.click(); });
  file.addEventListener("change", function(){
    const selected = file.files && file.files[0];
    if(!selected) return;
    const reader = new FileReader();
    reader.onload = function(){
      try{
        const added = importData(JSON.parse(reader.result));
        toast(added + " " + plural(added, "juego") + " importado" + plural(added, "", "s"));
        renderHome();
      }catch(e){ toast("No se pudo importar el archivo.", "error"); }
    };
    reader.readAsText(selected);
    file.value = "";
  });
}
