import { getEvent, getGroup, touch, removeGroup } from "../lib/storage.js";
import { esc, $, $$, parseNames, optionsHtml } from "../lib/utils.js";
import { toast } from "../ui/feedback.js";
import { confirmDeleteGroup } from "../ui/dialogs.js";
import { uiState } from "../ui/view-state.js";
import { generateFromButton } from "../services/generator.js";
import { navigate } from "../router.js";

const RULE_TAGS = { must:"Obligatoria", forbid:"Prohibida", pair:"No entre sí" };

function ruleText(rule){
  if(rule.type === "must") return esc(rule.a) + ' <b>debe</b> dar a <b>' + esc(rule.b) + '</b>';
  if(rule.type === "forbid") return esc(rule.a) + ' <b>no</b> debe dar a <b>' + esc(rule.b) + '</b>';
  return '<b>' + esc(rule.a) + '</b> y <b>' + esc(rule.b) + '</b> no se pueden dar entre sí';
}

export function renderEditor(eid, gid){
  const app = $("#app");
  const event = getEvent(eid);
  const group = getGroup(eid, gid);
  if(!event || !group){ navigate(event ? "/event/" + event.id : "/"); return; }
  uiState.showAssignments = false;

  const chips = group.participants.length
    ? group.participants.map(function(person){
        return '<span class="chip">' + esc(person) + '<button data-rm="' + esc(person) + '" title="Quitar">×</button></span>';
      }).join("")
    : '<p class="hint">Todavía no hay participantes.</p>';

  const rules = group.rules.length
    ? group.rules.map(function(rule, index){
        return '<div class="rule"><span class="tag ' + rule.type + '">' + RULE_TAGS[rule.type] + '</span>' +
          '<span class="txt">' + ruleText(rule) + '</span>' +
          '<button data-delrule="' + index + '" title="Quitar">×</button></div>';
      }).join("")
    : '<p class="hint">Sin reglas. El sorteo será totalmente al azar.</p>';

  const disabled = group.participants.length < 2 ? " disabled" : "";
  const genLabel = group.generated ? "Volver a sortear y generar nuevo enlace" : "Generar sorteo y enlace";

  app.innerHTML = '<div class="wrap">' +
    '<p class="crumb"><a href="#/">Inicio</a> › <a href="#/event/' + event.id + '">' + esc(event.name || "Juego") + '</a> › Grupo</p>' +
    '<div class="top"><a href="#/event/' + event.id + '" class="btn ghost sm" title="Volver">←</a><div class="brand" style="font-size:19px">Editar grupo</div></div>' +

    '<div class="card"><label class="lbl">Nombre del grupo</label>' +
    '<input type="text" id="gname" maxlength="40" value="' + esc(group.name) + '">' +
    '<p class="hint">Ej. “Grupo 1” o “Equipo A”. Aparecerá en el enlace del grupo.</p></div>' +

    '<div class="card"><div class="row" style="justify-content:space-between"><b>Participantes</b><span class="badge">' + group.participants.length + '</span></div>' +
    '<div class="chips">' + chips + '</div>' +
    '<div class="field"><label class="lbl">Agregar participantes</label>' +
    '<textarea id="nuevos" placeholder="Un nombre por línea o separados por coma.\nEj: Lucía, Mateo, Sofía"></textarea>' +
    '<button class="btn sec sm" id="addp" style="margin-top:10px">Agregar</button></div></div>' +

    '<div class="card"><b>Reglas</b>' +
    '<p class="hint" style="margin-top:4px">Opcional. Nadie se saca a sí mismo automáticamente.</p>' +
    '<div class="field"><label class="lbl">Tipo de regla</label>' +
    '<select id="rtype"><option value="must">Debe dar a…</option><option value="forbid">No debe dar a…</option><option value="pair">Estos dos no se pueden dar entre sí</option></select></div>' +
    '<label class="lbl">Persona</label><select id="ra">' + optionsHtml(group.participants) + '</select>' +
    '<label class="lbl" style="margin-top:10px">La otra persona</label><select id="rb">' + optionsHtml(group.participants) + '</select>' +
    '<button class="btn sec sm" id="addr" style="margin-top:12px"' + disabled + '>Agregar regla</button>' +
    '<div style="margin-top:6px">' + rules + '</div></div>' +

    '<div class="card"><button class="btn block" id="gen"' + disabled + '>' + genLabel + '</button>' +
    (group.generated ? '<a class="btn ghost block" style="margin-top:10px" href="#/result/' + event.id + '/' + group.id + '">Ver enlace y PINs actuales</a>' : '') +
    '<button class="btn danger block sm" id="delgroup" style="margin-top:10px">Eliminar grupo</button></div>' +
    '</div>';

  $("#gname").addEventListener("input", function(e){
    group.name = e.target.value;
    touch(group, event);
  });

  $$("[data-rm]").forEach(function(btn){
    btn.addEventListener("click", function(){
      const name = btn.getAttribute("data-rm");
      group.participants = group.participants.filter(function(person){ return person !== name; });
      group.rules = group.rules.filter(function(rule){ return rule.a !== name && rule.b !== name; });
      touch(group, event);
      renderEditor(eid, gid);
    });
  });

  $("#addp").addEventListener("click", function(){
    const names = parseNames($("#nuevos").value);
    let added = 0;
    names.forEach(function(name){
      if(group.participants.indexOf(name) === -1){ group.participants.push(name); added++; }
    });
    if(added) touch(group, event);
    else if(names.length) toast("Esos nombres ya están en la lista.");
    renderEditor(eid, gid);
  });

  $("#addr").addEventListener("click", function(){
    const type = $("#rtype").value;
    const a = $("#ra").value;
    const b = $("#rb").value;
    if(!a || !b){ toast("Elige las dos personas."); return; }
    if(a === b){
      toast(type === "pair" ? "Elige dos personas distintas." : "Una persona no puede darse a sí misma.", "error");
      return;
    }
    group.rules.push({ type:type, a:a, b:b });
    touch(group, event);
    renderEditor(eid, gid);
  });

  $$("[data-delrule]").forEach(function(btn){
    btn.addEventListener("click", function(){
      const index = parseInt(btn.getAttribute("data-delrule"), 10);
      group.rules.splice(index, 1);
      touch(group, event);
      renderEditor(eid, gid);
    });
  });

  $("#gen").addEventListener("click", function(){
    generateFromButton(this, event, group);
  });

  $("#delgroup").addEventListener("click", function(){
    confirmDeleteGroup(group).then(function(ok){
      if(!ok) return;
      removeGroup(event, gid);
      toast("Grupo eliminado");
      navigate("/event/" + event.id);
    });
  });
}
