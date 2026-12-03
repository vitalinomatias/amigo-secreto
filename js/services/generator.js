import { ITERATIONS } from "../config.js";
import { hasCrypto, encryptText, buildPayload, randomPin } from "../lib/crypto.js";
import { prepareRules, solveAssignments } from "../lib/rules.js";
import { touch } from "../lib/storage.js";
import { toast } from "../ui/feedback.js";
import { navigate } from "../router.js";

export function displayTitle(event, group){
  return [event.name, group.name]
    .map(function(value){ return (value || "").trim(); })
    .filter(Boolean).join(" · ") || "Amigo secreto";
}

export async function doGenerate(event, group){
  if(!hasCrypto()){
    toast("Abre la web con https (o localhost) para generar: el cifrado lo requiere.", "error");
    return false;
  }
  const prepared = prepareRules(group.participants, group.rules);
  const assignment = solveAssignments(group.participants, prepared.forbidden, prepared.forced);

  const pins = {}, usedPins = {};
  group.participants.forEach(function(person){
    let pin;
    do { pin = randomPin(); } while(usedPins[pin]);
    usedPins[pin] = true; pins[person] = pin;
  });

  const encMap = {};
  await Promise.all(group.participants.map(async function(person, index){
    encMap[person] = await encryptText(assignment[index], pins[person], ITERATIONS);
  }));

  const assignments = {};
  group.participants.forEach(function(person, index){ assignments[person] = assignment[index]; });

  group.generated = {
    at: Date.now(), pins: pins, assignments: assignments,
    payload: buildPayload(displayTitle(event, group), group.participants, encMap, ITERATIONS)
  };
  touch(group, event);
  toast("Sorteo generado");
  navigate("/result/" + event.id + "/" + group.id);
  return true;
}

export async function generateFromButton(button, event, group){
  const previous = button.textContent;
  button.disabled = true;
  button.textContent = "Generando…";
  try{
    if(await doGenerate(event, group)) return;
  }catch(e){
    toast(e.message || "No se pudo generar el sorteo.", "error");
  }
  button.disabled = false;
  button.textContent = previous;
}
