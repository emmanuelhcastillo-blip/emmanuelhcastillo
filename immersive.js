(()=>{"use strict";
const root=document.documentElement, hero=document.querySelector(".hero"), stage=document.querySelector(".av-prologue"), toggle=document.querySelector(".av-motion"), gallery=document.querySelector(".gal"), quote=document.querySelector(".st5 .q");
if(!stage||!toggle)return;root.classList.add("av-on");
const mq=matchMedia("(prefers-reduced-motion: reduce)");let manual=false,queued=0;const clamp=n=>Math.max(0,Math.min(1,n));const vids=[...document.querySelectorAll(".av-video")];const lang=()=>root.lang.slice(0,2);const labels={es:["Reducir movimiento","Activar movimiento"],pt:["Reduzir movimento","Ativar movimento"],en:["Reduce motion","Enable motion"]};
function reduce(){return manual||mq.matches}
function state(){const r=reduce();root.classList.toggle("av-reduced",r);toggle.setAttribute("aria-pressed",String(r));toggle.textContent=(labels[lang()]||labels.es)[r?1:0];vids.forEach(v=>{if(r)v.pause();else if(v.dataset.visible==="true"&&navigator.connection?.saveData!==true){if(!v.getAttribute("src")&&v.dataset.src)v.src=v.dataset.src;v.play().catch(()=>{})}});}
function draw(){queued=0;const r=reduce(),rect=stage.getBoundingClientRect(),p=r?1:clamp(-rect.top/Math.max(1,rect.height-innerHeight));stage.style.setProperty("--av-p",p.toFixed(4));stage.style.setProperty("--av-x",r?0:Math.sin(p*Math.PI).toFixed(4));stage.style.setProperty("--av-y",r?0:Math.sin(p*Math.PI).toFixed(4));
if(hero){const h=hero.getBoundingClientRect(),hp=r?0:clamp(-h.top/Math.max(1,h.height));hero.style.setProperty("--av-hero-y",(hp*45).toFixed(1)+"px");hero.style.setProperty("--av-hero-r",(hp*-3).toFixed(2)+"deg");hero.style.setProperty("--av-hero-p",(hp*100).toFixed(1)+"%")}
if(gallery){const g=gallery.getBoundingClientRect();gallery.style.setProperty("--av-gallery",r?1:clamp((innerHeight-g.top)/(innerHeight+g.height)))}
if(quote){const q=quote.getBoundingClientRect();quote.style.setProperty("--av-quote",r?1:clamp((innerHeight-q.top)/Math.max(1,innerHeight*.65)))}
}
function schedule(){if(!queued)queued=requestAnimationFrame(draw)}
const update=()=>{state();schedule()};
toggle.addEventListener("click",()=>{if(!mq.matches)manual=!manual;update()});mq.addEventListener("change",update);addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});
new MutationObserver(()=>{state();schedule()}).observe(root,{attributes:true,attributeFilter:["lang"]});
if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{const v=e.target;v.dataset.visible=String(e.isIntersecting);if(e.isIntersecting&&!reduce()&&navigator.connection?.saveData!==true){if(!v.getAttribute("src")&&v.dataset.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:"120px"});vids.forEach(v=>io.observe(v))}
update();
})();