import { encodeBase64, decodeBase64, encodeBase64Url, encodeUtf8, decodeUtf8, randomInt } from "./utils.js";

export function hasCrypto(){
  return !!(window.crypto && window.crypto.subtle);
}

export function randomPin(){
  return String(100000 + randomInt(900000));
}

async function deriveKey(pin, salt, iterations){
  const base = await crypto.subtle.importKey("raw", encodeUtf8(pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name:"PBKDF2", salt:salt, iterations:iterations, hash:"SHA-256" },
    base, { name:"AES-GCM", length:256 }, false, ["encrypt","decrypt"]
  );
}

export async function encryptText(text, pin, iterations){
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt, iterations);
  const cipherText = await crypto.subtle.encrypt({ name:"AES-GCM", iv:iv }, key, encodeUtf8(text));
  return { s:encodeBase64(salt), iv:encodeBase64(iv), c:encodeBase64(cipherText) };
}

export async function decryptText(enc, pin, iterations){
  const key = await deriveKey(pin, decodeBase64(enc.s), iterations);
  const plain = await crypto.subtle.decrypt({ name:"AES-GCM", iv:decodeBase64(enc.iv) }, key, decodeBase64(enc.c));
  return decodeUtf8(plain);
}

export function buildPayload(title, participants, encMap, iterations){
  return encodeBase64Url(JSON.stringify({ v:1, it:iterations, t:title || "Amigo secreto", p:participants, a:encMap }));
}
