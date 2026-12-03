import { getEvent, getGroup } from "../lib/storage.js";
import { esc, baseUrl, download, slug, $ } from "../lib/utils.js";
import { copyText } from "../lib/clipboard.js";
import { confirmRegenerate } from "../ui/dialogs.js";
import { uiState } from "../ui/view-state.js";
import { generateFromButton } from "../services/generator.js";
import { navigate } from "../router.js";

export function renderResult(eid, gid){
  const app = $("#app");
  const event = getEvent(eid);
  const group = getGroup(eid, gid);
  if(!event || !group || !group.generated){ navigate(event && group ? "/group/" + event.id + "/" + group.id : "/"); return; }

  const link = baseUrl() + "#/play/" + group.generated.payload;
  const showAssignments = uiState.showAssignments;
  const cols = showAssignments ? "<th>Le da a</th>" : "";
  const rows = group.participants.map(function(person){
    return '<tr><td>' + esc(person) + '</td><td><span class="pin">' + esc(group.generated.pins[person]) + '</span></td>' +
      (showAssignments ? '<td><b>' + esc(group.generated.assignments[person]) + '</b></td>' : '') + '</tr>';
  }).join("");

  app.innerHTML = '<div class="wrap">' +
    '<p class="crumb"><a href="#/">Inicio</a> › <a href="#/event/' + event.id + '">' + esc(event.name || "Juego") + '</a> › Enlace</p>' +
    '<div class="top"><a href="#/event/' + event.id + '" class="btn ghost sm" title="Volver">←</a>' +
    '<div class="brand" style="font-size:19px">' + esc(group.name || "Grupo") + '</div></div>' +

    '<div class="card"><b>Enlace para participantes</b>' +
    '<p class="hint" style="margin-top:4px">Compártelo en el grupo. Cada persona entra, elige su nombre y usa su PIN privado.</p>' +
    '<div class="linkbox"><input type="text" id="link" readonly value="' + esc(link) + '">' +
    '<button class="btn sm" id="copylink">Copiar</button></div>' +
    '<div class="row" style="margin-top:10px">' +
    '<a class="btn sec sm" href="' + esc(link) + '" target="_blank" rel="noopener">Abrir como participante</a>' +
    '<button class="btn ghost sm" id="regenerate">Volver a sortear</button></div></div>' +

    '<div class="card"><div class="row" style="justify-content:space-between">' +
    '<b>PINs y asignaciones</b><button class="btn ghost sm" id="toggle">' + (showAssignments ? "Ocultar" : "Mostrar") + ' asignaciones</button></div>' +
    '<p class="hint" style="margin-top:4px">Envía cada PIN en privado. No compartas esta tabla.</p>' +
    '<div style="overflow-x:auto;margin-top:10px"><table class="table"><thead><tr><th>Persona</th><th>PIN</th>' + cols + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn sec sm" id="copypins">Copiar todos los PINs</button>' +
    '<button class="btn ghost sm" id="csv">Descargar CSV</button></div></div>' +

    '<p class="foot">Si cambias de dispositivo, exporta un respaldo en la pantalla principal.</p>' +
    '</div>';

  $("#copylink").addEventListener("click", function(){ copyText(link); });

  $("#regenerate").addEventListener("click", async function(){
    if(!await confirmRegenerate()) return;
    await generateFromButton(this, event, group);
  });

  $("#toggle").addEventListener("click", function(){
    uiState.showAssignments = !uiState.showAssignments; renderResult(eid, gid);
  });

  $("#copypins").addEventListener("click", function(){
    const text = group.participants.map(function(person){ return person + ": " + group.generated.pins[person]; }).join("\n");
    copyText(text);
  });

  $("#csv").addEventListener("click", function(){
    const quote = function(value){ return '"' + String(value).replace(/"/g,'""') + '"'; };
    const csv = "\uFEFFPersona,PIN,Le da a\n" + group.participants.map(function(person){
      return quote(person) + "," + group.generated.pins[person] + "," + quote(group.generated.assignments[person]);
    }).join("\n");
    download(slug(event.name + "-" + group.name) + "-pins.csv", csv, "text/csv;charset=utf-8");
  });
}
