import { STORAGE_KEY } from "../config.js";
import { uid } from "./utils.js";
import { toast } from "../ui/feedback.js";

export const state = loadState();

export function emptyGroup(name){
  const now = Date.now();
  return { id:uid(), name:name, participants:[], rules:[], generated:null, createdAt:now, updatedAt:now };
}

export function migrate(old){
  const now = Date.now();
  const events = (old.games || []).map(function(game){
    return {
      id: game.id || uid(), name: game.title || "Juego",
      createdAt: game.createdAt || now, updatedAt: game.updatedAt || now,
      groups: [{
        id: uid(), name: game.title || "Grupo",
        participants: game.participants || [], rules: game.rules || [], generated: game.generated || null,
        createdAt: game.createdAt || now, updatedAt: game.updatedAt || now
      }]
    };
  });
  return { version:2, events:events };
}

export function loadState(){
  let saved = null;
  try{ saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); }catch(e){}
  if(saved && saved.version === 2 && Array.isArray(saved.events)) return saved;
  if(saved && Array.isArray(saved.games)) return migrate(saved);
  return { version:2, events:[] };
}

export function saveState(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch(e){ toast("No se pudo guardar en este navegador.", "error"); }
}

export function touch(...items){
  const now = Date.now();
  items.forEach(function(item){ if(item) item.updatedAt = now; });
  saveState();
}

export function getEvent(id){
  return state.events.find(function(event){ return event.id === id; });
}

export function getGroup(eid, gid){
  const event = getEvent(eid);
  return event ? event.groups.find(function(group){ return group.id === gid; }) : null;
}

export function removeEvent(id){
  const next = state.events.filter(function(event){ return event.id !== id; });
  if(next.length === state.events.length) return false;
  state.events = next;
  saveState();
  return true;
}

export function removeGroup(event, gid){
  const next = event.groups.filter(function(group){ return group.id !== gid; });
  if(next.length === event.groups.length) return false;
  event.groups = next;
  touch(event);
  return true;
}

export function importData(data){
  let incoming;
  if(data && data.version === 2 && Array.isArray(data.events)) incoming = data.events;
  else if(data && Array.isArray(data.games)) incoming = migrate(data).events;
  else throw new Error("Formato no válido");

  let added = 0;
  incoming.forEach(function(event){
    if(!event || !event.id || !Array.isArray(event.groups)) return;
    const existing = getEvent(event.id);
    if(existing) Object.assign(existing, event);
    else state.events.push(event);
    added++;
  });
  saveState();
  return added;
}
