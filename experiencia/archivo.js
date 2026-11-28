/* Archivo de luz: progressive enhancement, no new dependencies or invented artwork. */
(()=>{
"use strict";
const q=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const L={
es:{archive:"Archivo fotográfico / modos de visión",editorial:"Editorial",contact:"Hoja de contacto",negative:"Negativos",read:"Leer sinopsis",reader:"Sala de lectura · sinopsis editorial",close:"Cerrar",shop:"Ver libro en Amazon",lab:"Mesa de montaje / demostración interactiva",natural:"Original",amber:"Ámbar",mono:"Monocromo",cut:"Posición del montaje",prev:"Fotograma anterior",next:"Siguiente fotograma",note:"Estudio de color y encuadre con fotografías originales. No es una edición de vídeo.",bio:"Trayectoria / tres tiempos",places:["Matanzas, Cuba","Retratos","Boa Vista, Brasil"],dates:["Origen","2022","2026"],stories:["Radio, escritura y vocación cinematográfica.","Comienza el trabajo de retrato, con una mirada de cine.","Una nueva etapa creativa, con la cámara y los guiones."]},
pt:{archive:"Arquivo fotográfico / modos de visão",editorial:"Editorial",contact:"Folha de contato",negative:"Negativos",read:"Ler sinopse",reader:"Sala de leitura · sinopse editorial",close:"Fechar",shop:"Ver livro na Amazon",lab:"Mesa de montagem / demonstração interativa",natural:"Original",amber:"Âmbar",mono:"Monocromático",cut:"Posição da montagem",prev:"Fotograma anterior",next:"Próximo fotograma",note:"Estudo de cor e enquadramento com fotografias originais. Não é edição de vídeo.",bio:"Trajetória / três tempos",places:["Matanzas, Cuba","Retratos","Boa Vista, Brasil"],dates:["Origem","2022","2026"],stories:["Rádio, escrita e vocação cinematográfica.","Início do trabalho de retrato, com um olhar de cinema.","Uma nova etapa criativa, com a câmera e os roteiros."]},
en:{archive:"Photographic archive / viewing modes",editorial:"Editorial",contact:"Contact sheet",negative:"Negatives",read:"Read synopsis",reader:"Reading room · editorial synopsis",close:"Close",shop:"View book on Amazon",lab:"Editing desk / interactive demonstration",natural:"Original",amber:"Amber",mono:"Monochrome",cut:"Edit position",prev:"Previous frame",next:"Next frame",note:"Colour and framing study using original photographs. Not a video edit.",bio:"Journey / three moments",places:["Matanzas, Cuba","Portraits","Boa Vista, Brazil"],dates:["Origins","2022","2026"],stories:["Radio, writing and a passion for cinema.","Portrait work begins, with a cinematic eye.","A new creative chapter, with the camera and scripts."]}
};
const lang=()=>L[(document.documentElement.lang||"es").slice(0,2)]||L.es;
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function button(cls,key,handler){const b=node("button",cls);b.type="button";b.dataset.archiveLabel=key;b.textContent=lang()[key];b.addEventListener("click",handler);return b;}
function label(el,key){el.dataset.archiveLabel=key;el.textContent=lang()[key];return el;}
function translate(){all("[data-archive-label]").forEach(e=>{e.textContent=lang()[e.dataset.archiveLabel]||"";});}
const gal=q("#gal"), viewer=q("#lb");
if(gal){
 let mode="editorial";
 const tools=node("div","archive-tools"), kicker=label(node("span","archive-kicker"),"archive");tools.append(kicker);
 const buttons=[];
 function select(m){mode=m;gal.classList.toggle("archive-contact",m!=="editorial");gal.classList.toggle("archive-negative",m==="negative");viewer?.classList.toggle("archive-negative",m==="negative");for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.mode===m));}
 for(const key of ["editorial","contact","negative"]){const b=button("",key,()=>select(key));b.dataset.mode=key;buttons.push(b);tools.append(b);}
 gal.before(tools);select(mode);
}
const feat=q("#feat");
let reading=null;
function mountReader(){
 const tx=q(".f-tx",feat);if(!tx||q(".archive-read",tx)||!q(".sy",tx)?.textContent.trim())return;
 const b=button("archive-read","read",()=>{
  if(reading?.open)return;
  const d=node("dialog","archive-reader"), header=node("header"), heading=label(node("span","archive-reader-label"),"reader"), close=button("","close",()=>d.close());
  d.setAttribute("aria-labelledby","archive-reading-title");header.append(heading,close);
  const title=node("h2","archive-reader-title",q("h3",tx)?.textContent||"");title.id="archive-reading-title";
  const sub=node("p","archive-reader-sub",q(".sub",tx)?.textContent||"");const copy=node("p","archive-reader-copy",q(".sy",tx).textContent);
  const foot=node("footer"),author=node("span","",q(".by",tx)?.textContent||"");foot.append(author);
  const original=q("a[href]",tx);if(original){const link=node("a","",lang().shop);link.href=original.href;link.target="_blank";link.rel="noopener noreferrer";foot.append(link);}
  d.append(header,title,sub,copy,foot);document.body.append(d);reading=d;
  const previousOverflow=document.body.style.overflow;
  d.addEventListener("close",()=>{d.remove();reading=null;document.body.style.overflow=previousOverflow;if(b.isConnected)b.focus({preventScroll:true});},{once:true});
  try{d.showModal();document.body.style.overflow="hidden";close.focus();}catch(_){d.remove();reading=null;}
 });tx.append(b);
}
if(feat){mountReader();new MutationObserver(mountReader).observe(feat,{childList:true,subtree:true});}
const svc=q("#svc-edit .svc-vis");
let labRefresh=()=>{};
if(svc){
 const frames=["fotograma-15.jpg","moda.jpg","editorial.jpg"],filters={natural:"none",amber:"sepia(.26) saturate(1.12) contrast(1.12)",mono:"grayscale(1) contrast(1.13)"};
 let selected=0,grade="natural";
 const box=node("section","archive-lab"), title=label(node("p","archive-lab-label"),"lab");
 const fig=node("figure","archive-lab-frame"),image=node("img");image.alt="";image.loading="lazy";image.decoding="async";const caption=node("figcaption");caption.setAttribute("aria-live","polite");fig.append(image,caption);
 const seek=node("input");seek.type="range";seek.min="0";seek.max="2";seek.step="1";seek.value="0";
 const row=node("div","archive-lab-row"), colors=node("div","archive-lab-row"), note=label(node("p","archive-lab-note"),"note");
 function draw(){if(image.getAttribute("src")!==frames[selected])image.src=frames[selected];image.style.filter=filters[grade];seek.value=String(selected);caption.textContent=String(selected+1).padStart(2,"0")+" / 03 · "+lang()[grade];seek.setAttribute("aria-label",lang().cut);seek.setAttribute("aria-valuetext",String(selected+1)+" / 3");all("button[data-grade]",colors).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.grade===grade)));}
 function move(n){selected=(n+frames.length)%frames.length;draw();}
 row.append(button("","prev",()=>move(selected-1)),button("","next",()=>move(selected+1)));
 seek.addEventListener("input",()=>{selected=Number(seek.value);draw();});
 for(const key of Object.keys(filters)){const b=button("",key,()=>{grade=key;draw();});b.dataset.grade=key;colors.append(b);}
 box.append(title,fig,seek,row,colors,note);svc.append(box);labRefresh=draw;draw();
}
const bio=q("#sobre .sobre-grid > .rv");
let bioRefresh=()=>{};
if(bio){
 const root=node("div","archive-bio");root.append(label(node("small"),"bio"));
 const entries=[];
 for(let i=0;i<3;i++){const a=node("article"),date=node("b"),body=node("div"),h=node("h3"),p=node("p");body.append(h,p);a.append(date,body);root.append(a);entries.push({date,h,p});}
 bio.append(root);bioRefresh=()=>{const d=lang();entries.forEach((e,i)=>{e.date.textContent=d.dates[i];e.h.textContent=d.places[i];e.p.textContent=d.stories[i];});};bioRefresh();
}
new MutationObserver(()=>{translate();labRefresh();bioRefresh();}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
