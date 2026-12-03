const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function $(selector, root = document){ return root.querySelector(selector); }
export function $$(selector, root = document){ return Array.from(root.querySelectorAll(selector)); }

export function bindActivation(selector, open, ignoreButtons){
  $$(selector).forEach(function(el){
    el.addEventListener("click", function(e){
      if(ignoreButtons && e.target.closest("button")) return;
      open(el);
    });
    el.addEventListener("keydown", function(e){
      if(e.target !== el) return;
      if(e.key === "Enter" || e.key === " "){ e.preventDefault(); open(el); }
    });
  });
}

export function uid(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "g" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

export function esc(value){
  return String(value == null ? "" : value)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

export function slug(value){
  return String(value || "amigo-secreto").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50) || "amigo-secreto";
}

export function baseUrl(){
  return location.href.split("#")[0];
}

export function encodeUtf8(text){
  return encoder.encode(text);
}

export function decodeUtf8(bytes){
  return decoder.decode(bytes);
}

function bytesToBase64(bytes){
  const arr = new Uint8Array(bytes);
  let binary = "";
  for(let i=0;i<arr.length;i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary);
}

function base64ToBytes(value){
  const binary = atob(value);
  const arr = new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) arr[i] = binary.charCodeAt(i);
  return arr;
}

export function encodeBase64(bytes){
  return bytesToBase64(bytes);
}

export function decodeBase64(value){
  return base64ToBytes(value);
}

export function encodeBase64Url(text){
  return bytesToBase64(encodeUtf8(text)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}

export function decodeBase64Url(value){
  const normalized = value.replace(/-/g,"+").replace(/_/g,"/");
  const padding = normalized.length % 4 ? "=".repeat(4 - (normalized.length % 4)) : "";
  return decodeUtf8(base64ToBytes(normalized + padding));
}

export function plural(count, one, many){
  return count === 1 ? one : (many || one + "s");
}

export function parseNames(raw){
  return String(raw || "").split(/[\n,;]+/).map(function(value){ return value.trim(); }).filter(Boolean);
}

export function optionsHtml(names, placeholder){
  const options = names.map(function(name){
    return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
  }).join("");
  return (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : "") + options;
}

export function randomInt(max){
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] % max;
}

export function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = randomInt(i+1);
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

export function download(filename, content, mime){
  const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
}
