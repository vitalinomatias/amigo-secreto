import { esc } from "../lib/utils.js";
import { confirmDialog } from "./feedback.js";

export function confirmDeleteEvent(event){
  const count = event.groups.length;
  return confirmDialog({
    title: "Eliminar juego",
    message: 'Se eliminará el juego <b>"' + esc(event.name || "Sin título") + '"</b> y todos sus grupos' +
      (count ? ' (' + count + ')' : '') + ', incluyendo sus enlaces y PINs. <b>Esta acción no se puede deshacer.</b>',
    okText: "Sí, eliminar juego"
  });
}

export function confirmDeleteGroup(group){
  return confirmDialog({
    title: "Eliminar grupo",
    message: 'Se eliminará el grupo <b>"' + esc(group.name) + '"</b> con sus participantes, reglas, enlace y PINs. <b>Esta acción no se puede deshacer.</b>',
    okText: "Sí, eliminar grupo"
  });
}

export function confirmRegenerate(){
  return confirmDialog({
    title: "Volver a sortear",
    message: "Se generarán PINs nuevos y el enlace anterior dejará de ser válido. ¿Quieres continuar?",
    okText: "Sí, volver a sortear",
    icon: ""
  });
}
