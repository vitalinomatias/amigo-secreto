import { shuffle } from "./utils.js";
import { SOLVER_STEP_LIMIT } from "../config.js";

export function prepareRules(participants, rules){
  if(participants.length < 2) throw new Error("Agrega al menos 2 participantes.");
  const set = {};
  participants.forEach(function(p){ set[p] = true; });
  if(Object.keys(set).length !== participants.length) throw new Error("Hay nombres repetidos.");

  const forbidden = {}, forced = {};
  participants.forEach(function(p){ forbidden[p] = {}; forbidden[p][p] = true; });
  const errors = [];

  rules.forEach(function(rule){
    if(!set[rule.a] || !set[rule.b]){ errors.push("Una regla usa un nombre que ya no existe."); return; }
    if(rule.type === "must"){
      if(rule.a === rule.b){ errors.push('"' + rule.a + '" no puede darse a sí mismo.'); return; }
      if(forced[rule.a] && forced[rule.a] !== rule.b){
        errors.push('"' + rule.a + '" tiene dos destinos obligatorios distintos.');
        return;
      }
      forced[rule.a] = rule.b;
    }
  });
  rules.forEach(function(rule){
    if(rule.type === "forbid"){
      if(forced[rule.a] === rule.b){ errors.push('"' + rule.a + '" debe dar a "' + rule.b + '" y a la vez está prohibido.'); return; }
      forbidden[rule.a][rule.b] = true;
    } else if(rule.type === "pair"){
      if(forced[rule.a] === rule.b || forced[rule.b] === rule.a){
        errors.push('"' + rule.a + '" y "' + rule.b + '" están obligados entre sí pero marcados como prohibidos.');
      }
      forbidden[rule.a][rule.b] = true;
      forbidden[rule.b][rule.a] = true;
    }
  });
  const seenReceiver = {};
  Object.keys(forced).forEach(function(giver){
    const receiver = forced[giver];
    if(seenReceiver[receiver]) errors.push('"' + seenReceiver[receiver] + '" y "' + giver + '" no pueden dar ambos a "' + receiver + '".');
    else seenReceiver[receiver] = giver;
    if(forbidden[giver] && forbidden[giver][receiver]) errors.push('"' + giver + '" no puede dar a "' + receiver + '" según las reglas.');
  });
  if(errors.length){
    throw new Error(Array.from(new Set(errors)).join(" "));
  }
  return { forbidden: forbidden, forced: forced };
}

export function solveAssignments(participants, forbidden, forced){
  const n = participants.length;
  const index = {};
  participants.forEach(function(p,i){ index[p] = i; });
  const result = new Array(n).fill(-1);
  const used = new Array(n).fill(false);
  Object.keys(forced).forEach(function(giver){
    const gi = index[giver], ri = index[forced[giver]];
    result[gi] = ri; used[ri] = true;
  });
  let steps = 0;

  function backtrack(){
    if(steps++ > SOLVER_STEP_LIMIT) throw new Error("El sorteo es demasiado complejo con esas reglas. Prueba quitar alguna.");
    let gi = -1, best = Infinity, candidates = null;
    for(let i=0;i<n;i++){
      if(result[i] !== -1) continue;
      const opts = [];
      for(let j=0;j<n;j++){
        if(!used[j] && !(forbidden[participants[i]] && forbidden[participants[i]][participants[j]])) opts.push(j);
      }
      if(opts.length < best){ best = opts.length; gi = i; candidates = opts; if(best === 0) break; }
    }
    if(gi === -1) return true;
    if(best === 0) return false;
    shuffle(candidates);
    for(let k=0;k<candidates.length;k++){
      const receiver = candidates[k];
      result[gi] = receiver; used[receiver] = true;
      if(backtrack()) return true;
      result[gi] = -1; used[receiver] = false;
    }
    return false;
  }

  if(!backtrack()) throw new Error("No existe un sorteo válido con esas reglas. Ajusta las reglas o los participantes.");
  const assignment = participants.map(function(p,i){ return participants[result[i]]; });
  const receivers = {};
  assignment.forEach(function(receiver){ receivers[receiver] = true; });
  if(Object.keys(receivers).length !== n) throw new Error("El sorteo quedó inconsistente. Intenta de nuevo.");
  participants.forEach(function(giver,i){
    if(assignment[i] === giver) throw new Error("El sorteo quedó inconsistente. Intenta de nuevo.");
    if(forbidden[giver] && forbidden[giver][assignment[i]]) throw new Error("El sorteo no cumple las reglas. Intenta de nuevo.");
  });
  Object.keys(forced).forEach(function(giver){
    if(assignment[index[giver]] !== forced[giver]) throw new Error("El sorteo no cumple una regla obligatoria. Intenta de nuevo.");
  });
  return assignment;
}
