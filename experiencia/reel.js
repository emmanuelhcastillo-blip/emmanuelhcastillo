/* Independent short film, never a slideshow of portfolio portraits. */
(()=>{"use strict";
const v=document.querySelector("#reelFilm"),b=document.querySelector("#reelPlay"),status=document.querySelector("#reelStatus"),wrap=document.querySelector(".reel-demo");
if(!v||!b)return;
const labels={es:["Reproducir","Pausar","No se pudo reproducir la película."],pt:["Reproduzir","Pausar","Não foi possível reproduzir o filme."],en:["Play","Pause","The film could not be played."]};
const lang=()=>labels[document.documentElement.lang.slice(0,2)]||labels.es;
const mq=matchMedia("(prefers-reduced-motion: reduce)");let visible=false,manual=false,stopped=false,serial=0;
function label(){b.textContent=lang()[v.paused?0:1];b.setAttribute("aria-pressed",String(!v.paused));wrap.classList.toggle("is-playing",!v.paused);}
function sync(){const paused=document.documentElement.classList.contains("sequences-paused");const allowed=visible&&!document.hidden&&!stopped&&(manual||(!mq.matches&&!paused&&!navigator.connection?.saveData));const id=++serial;if(!allowed){v.pause();label();return;}v.play().then(()=>{if(id===serial)label();}).catch(()=>{if(id===serial){label();if(manual)status.textContent=lang()[2];}});}
b.addEventListener("click",()=>{if(!v.paused){stopped=true;manual=false;}else{stopped=false;manual=true;visible=true;status.textContent="";}sync();});
v.addEventListener("play",label);v.addEventListener("pause",label);v.addEventListener("error",()=>{status.textContent=lang()[2];label();});
if("IntersectionObserver" in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.45}).observe(wrap);else{visible=true;sync();}
document.addEventListener("visibilitychange",sync);mq.addEventListener?.("change",sync);
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
window.ehcReelSync=()=>{if(document.documentElement.classList.contains("sequences-paused")&&!mq.matches)manual=false;sync();};window.ehcReelLabel=label;label();
})();
