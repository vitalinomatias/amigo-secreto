import { toast } from "../ui/feedback.js";

export function copyText(text){
  function fallback(){
    const area = document.createElement("textarea");
    area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
    document.body.appendChild(area); area.focus(); area.select();
    try{ document.execCommand("copy"); toast("Copiado"); }
    catch(e){ toast("No se pudo copiar. Copia manualmente.", "error"); }
    area.remove();
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ toast("Copiado"); }, fallback);
  } else fallback();
}
