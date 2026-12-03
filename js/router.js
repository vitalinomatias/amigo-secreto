const routes = [];
let fallback = null;

export function registerRoute(pattern, render){
  routes.push({ pattern: pattern, render: render });
}

export function setFallback(render){
  fallback = render;
}

export function navigate(path){
  if(("#" + path) === location.hash) render();
  else location.hash = path;
}

export function render(){
  window.scrollTo(0, 0);
  const raw = location.hash.replace(/^#/, "").replace(/^\//, "");
  for(let i=0;i<routes.length;i++){
    const match = raw.match(routes[i].pattern);
    if(match){
      routes[i].render.apply(null, match.slice(1));
      return;
    }
  }
  if(fallback) fallback();
}

export function startRouter(){
  window.addEventListener("hashchange", render);
  render();
}
