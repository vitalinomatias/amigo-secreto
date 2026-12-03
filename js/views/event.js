import { getEvent, emptyGroup, touch, removeEvent, removeGroup } from "../lib/storage.js";
import { esc, $, $$, bindActivation, plural } from "../lib/utils.js";
import { toast } from "../ui/feedback.js";
import { confirmDeleteEvent, confirmDeleteGroup } from "../ui/dialogs.js";
import { TRASH_SVG } from "../ui/icons.js";
import { uiState } from "../ui/view-state.js";
import { navigate } from "../router.js";

export function renderEvent(eid){
  const app = $("#app");
  const event = getEvent(eid);
  if(!event){ navigate("/"); return; }
  uiState.showAssignments = false;

  const rows = event.groups.map(function(group){
    const done = !!group.generated;
    const participants = group.participants.length;
    const rules = group.rules.length;
    return '<div class="grouprow" data-open-group="' + esc(group.id) + '" role="button" tabindex="0" aria-label="Abrir grupo ' + esc(group.name) + '">' +
      '<div class="gname"><span class="gname-text">' + esc(group.name) + '</span></div>' +
      '<span class="badge ' + (done ? "done" : "") + '">' + (done ? "Sorteado" : "Borrador") + '</span>' +
      '<div class="acts">' +
        (done ? '<button class="btn sm" data-link="' + esc(group.id) + '">Ver enlace</button>' : '') +
        '<button class="delbtn" data-del-group="' + esc(group.id) + '" title="Eliminar grupo" aria-label="Eliminar grupo ' + esc(group.name) + '">' + TRASH_SVG + '<span class="lbl">Eliminar</span></button>' +
        '<span class="chev" aria-hidden="true">›</span>' +
      '</div>' +
      '<div class="meta">' + participants + ' ' + plural(participants, "participante") + (rules ? ' · ' + rules + ' ' + plural(rules, "regla") : "") + '</div>' +
      '</div>';
  }).join("");

  const counts = {};
  event.groups.forEach(function(group){ group.participants.forEach(function(person){ counts[person] = (counts[person] || 0) + 1; }); });
  const duplicates = Object.keys(counts).filter(function(person){ return counts[person] > 1; });
  const dupWarn = duplicates.length
    ? '<div class="banner">Estos nombres aparecen en más de un grupo: <b>' + esc(duplicates.join(", ")) + '</b>. Revisa si es intencional.</div>'
    : "";

  app.innerHTML = '<div class="wrap">' +
    '<div class="top"><a href="#/" class="btn ghost sm" title="Volver">←</a><div class="brand" style="font-size:19px">Juego</div></div>' +
    '<div class="card"><label class="lbl">Nombre del juego</label>' +
    '<input type="text" id="ename" maxlength="60" value="' + esc(event.name) + '">' +
    '<p class="hint">Cada grupo pertenece únicamente a este juego.</p></div>' +
    dupWarn +
    '<div class="card"><div class="row" style="justify-content:space-between"><b>Grupos</b><span class="badge">' + event.groups.length + '</span></div>' +
    (rows || '<p class="hint">Este juego no tiene grupos. Agrega uno.</p>') +
    '<button class="btn sec block sm" id="addgroup" style="margin-top:14px">＋ Agregar grupo</button></div>' +
    '<div class="card"><button class="btn danger block sm" id="delevent">Eliminar juego completo</button></div>' +
    '<p class="foot">“Amigo secreto” organizado por grupos · comparte un enlace por grupo</p>' +
    '</div>';

  $("#ename").addEventListener("input", function(e){
    event.name = e.target.value;
    touch(event);
  });

  bindActivation("[data-open-group]", function(row){
    navigate("/group/" + event.id + "/" + row.getAttribute("data-open-group"));
  }, true);

  $$("[data-link]").forEach(function(btn){
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      navigate("/result/" + event.id + "/" + btn.getAttribute("data-link"));
    });
  });

  $$("[data-del-group]").forEach(function(btn){
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      const gid = btn.getAttribute("data-del-group");
      const group = event.groups.find(function(item){ return item.id === gid; });
      if(!group) return;
      confirmDeleteGroup(group).then(function(ok){
        if(!ok) return;
        removeGroup(event, gid);
        toast("Grupo eliminado");
        renderEvent(eid);
      });
    });
  });

  $("#addgroup").addEventListener("click", function(){
    event.groups.push(emptyGroup("Grupo " + (event.groups.length + 1)));
    touch(event);
    renderEvent(eid);
  });

  $("#delevent").addEventListener("click", function(){
    confirmDeleteEvent(event).then(function(ok){
      if(!ok) return;
      removeEvent(eid);
      toast("Juego eliminado");
      navigate("/");
    });
  });
}
