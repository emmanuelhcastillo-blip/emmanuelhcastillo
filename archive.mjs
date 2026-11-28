import {mountScene} from './castle-motion.mjs';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const lang=()=>document.documentElement.lang.slice(0,2);
const labels={
 es:{skip:'Saltar al contenido',frames:'Fotogramas',frame:'Ver fotograma',index:'Índice visual',front:'Portada',spine:'Lomo',pages:'Páginas',pause:'Pausar muestra',play:'Reproducir muestra',demo:'Muestra de edición · no son métricas reales',inquiry:'¿Creamos algo juntos?',desc:'Fotografía comercial y artística, audiovisuales, campañas, UGC, locución, edición, patrocinios y colaboraciones.',cta:'Hablemos de tu proyecto',msg:'Hola, me gustaría conversar sobre un proyecto creativo.'},
 pt:{skip:'Pular para o conteúdo',frames:'Fotogramas',frame:'Ver fotograma',index:'Índice visual',front:'Capa',spine:'Lombada',pages:'Páginas',pause:'Pausar amostra',play:'Reproduzir amostra',demo:'Amostra de edição · não são métricas reais',inquiry:'Vamos criar algo juntos?',desc:'Fotografia comercial e artística, audiovisual, campanhas, UGC, locução, edição, patrocínios e colaborações.',cta:'Vamos conversar sobre seu projeto',msg:'Olá, gostaria de conversar sobre um projeto criativo.'},
 en:{skip:'Skip to content',frames:'Frames',frame:'View frame',index:'Visual index',front:'Cover',spine:'Spine',pages:'Pages',pause:'Pause sample',play:'Play sample',demo:'Editing sample · not real metrics',inquiry:'Shall we make something together?',desc:'Commercial and artistic photography, audiovisual work, campaigns, UGC, voice-over, editing, sponsorships and collaborations.',cta:'Let’s talk about your project',msg:'Hi, I’d like to discuss a creative project.'}
};
const t=k=>(labels[lang()]||labels.es)[k];
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};
const hero=$('.hero'), main=$('main'), photo=$('.h-ph .fr img');
const skip=el('a','skip-archive');skip.href='#archive-main';main.id='archive-main';main.tabIndex=-1;document.body.prepend(skip);
skip.addEventListener('click',()=>main.focus({preventScroll:true}));
const frames=['fotograma-14a.jpg','abertura.jpg','olhar.jpg','editorial.jpg'];
const tools=el('div','archive-tools'),label=el('span','archive-label'),strip=el('div','archive-frames'),count=el('output');let selected=0;
strip.setAttribute('role','group');count.setAttribute('aria-live','polite');
frames.forEach((src,i)=>{const b=el('button');b.type='button';const im=el('img');im.src=src;im.alt='';im.loading='lazy';b.append(im);b.addEventListener('click',()=>{selected=i;photo.src=src;updateFrames()});strip.append(b)});
tools.append(label,strip,count);hero.append(tools);
function updateFrames(){label.textContent=t('frames');strip.setAttribute('aria-label',t('frames'));[...strip.children].forEach((b,i)=>{b.setAttribute('aria-label',t('frame')+' '+(i+1));b.setAttribute('aria-pressed',String(i===selected))});count.textContent=String(selected+1).padStart(2,'0')+' / 04'}
const idx=$('#indice'),plate=el('figure','archive-plate'),plateImg=el('img'),caption=el('figcaption'),capL=el('span'),capR=el('span');
plateImg.alt='';plateImg.loading='lazy';caption.append(capL,capR);plate.append(plateImg,caption);idx.querySelector('.wrap').append(plate);
const idxPhotos=['abertura.jpg','a-la-sombra-de-una-tinosa.jpg','editorial.jpg','pasta-a.jpg','poster.jpg','fotograma-14a.jpg'];
const entries=$$('#indice ol a');let active=0;
function showPlate(i){active=i;plateImg.src=idxPhotos[i];capL.textContent=t('index')+' / '+String(i+1).padStart(2,'0');capR.textContent=entries[i].querySelector('b').textContent}
entries.forEach((a,i)=>{a.addEventListener('pointerenter',()=>showPlate(i));a.addEventListener('focus',()=>showPlate(i))});
const bookControls=el('div','archive-book-tools');const views=[['front',0,0],['spine',-90,0],['pages',62,8]];let view=-1;
views.forEach(([key,y,x],i)=>{const b=el('button');b.type='button';b.addEventListener('click',()=>{view=i;setBook()});bookControls.append(b)});
function setBook(){const b3=$('#b3');[...bookControls.children].forEach((b,i)=>{b.textContent=t(views[i][0]);b.setAttribute('aria-pressed',String(view===i))});if(view>=0&&b3){b3.closest(".stage").dataset.archiveView=String(view+1);const [,y,x]=views[view];b3.style.setProperty('--ry',y+'deg');b3.style.setProperty('--rx',x+'deg')}}
function mountBook(){const stage=$('#feat .stage');if(!stage)return;stage.append(bookControls);view=-1;setBook()}
new MutationObserver(mountBook).observe($('#feat'),{childList:true});mountBook();
const reelTools=el('div','archive-reel-tools'),reelBtn=el('button'),reelNote=el('small');reelBtn.type='button';reelTools.append(reelBtn,reelNote);$('.r-cta').after(reelTools);
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
function updateReel(){document.documentElement.dataset.reelPaused=String(paused);reelBtn.textContent=t(paused?'play':'pause');reelBtn.setAttribute('aria-pressed',String(paused));reelNote.textContent=t('demo')}
reelBtn.addEventListener('click',()=>{paused=!paused;updateReel();window.dispatchEvent(new Event('ehc:reel'))});
const inquiry=el('div','archive-inquiry'),copy=el('div'),ih=el('h3'),ip=el('p'),ia=el('a');copy.append(ih,ip);inquiry.append(copy,ia);$('#contacto footer').before(inquiry);
function updateInquiry(){ih.textContent=t('inquiry');ip.textContent=t('desc');ia.textContent=t('cta')+' ↗';const wa=$('#chan a[href^="https://wa.me/"]');if(wa){const u=new URL(wa.href);u.searchParams.set('text',t('msg'));ia.href=u.href;ia.target='_blank';ia.rel='noopener';ia.hidden=false}else{ia.hidden=true}}
function update(){skip.textContent=t('skip');updateFrames();showPlate(active);setBook();updateReel();updateInquiry()}
new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
update();
const cleanup=mountScene(hero);window.addEventListener('pagehide',cleanup,{once:true});
/* Keep existing open/close implementations, add keyboard focus management without rewriting them. */
const menu=$('#menu'),lb=$('#lb'),studio=$('#studio'),top=$('#top');let previous=null,modal=null;
function isOpen(e){return e===menu?e.classList.contains('open'):!e.hidden}
function focusables(e){return [...e.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter(x=>!x.closest('[hidden]')&&x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden')}
function syncModal(){const next=[studio,lb,menu].find(isOpen)||null;if(next===modal)return;
 if(next){if(!modal)previous=document.activeElement;modal=next;main.inert=true;top.inert=true;skip.inert=true;[menu,lb,studio].forEach(x=>x.inert=x!==next);focusables(next)[0]?.focus({preventScroll:true})}
 else{modal=null;main.inert=false;top.inert=false;skip.inert=false;[menu,lb,studio].forEach(x=>x.inert=false);if(previous?.isConnected)previous.focus({preventScroll:true});previous=null}
}
menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-label',t('index'));lb.setAttribute('aria-label',t('frames'));
const mo=new MutationObserver(syncModal);[menu,lb,studio].forEach(x=>mo.observe(x,{attributes:true,attributeFilter:['hidden','class']}));syncModal();
document.addEventListener('keydown',e=>{if(!modal||e.key!=='Tab')return;const f=focusables(modal);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||!modal.contains(document.activeElement))){e.preventDefault();z.focus()}else if(!e.shiftKey&&(document.activeElement===z||!modal.contains(document.activeElement))){e.preventDefault();a.focus()}});

