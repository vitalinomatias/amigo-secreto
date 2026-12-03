import { registerRoute, setFallback, startRouter } from "./router.js";
import { renderHome } from "./views/home.js";
import { renderNew } from "./views/new-game.js";
import { renderEvent } from "./views/event.js";
import { renderEditor } from "./views/editor.js";
import { renderResult } from "./views/result.js";
import { renderPlay } from "./views/play.js";

registerRoute(/^play\/(.+)$/, renderPlay);
registerRoute(/^new$/, renderNew);
registerRoute(/^event\/([^/]+)$/, renderEvent);
registerRoute(/^group\/([^/]+)\/([^/]+)$/, renderEditor);
registerRoute(/^result\/([^/]+)\/([^/]+)$/, renderResult);
setFallback(renderHome);
startRouter();

if("serviceWorker" in navigator){
  window.addEventListener("load", function(){
    navigator.serviceWorker.register("sw.js").catch(function(){});
  });
}
