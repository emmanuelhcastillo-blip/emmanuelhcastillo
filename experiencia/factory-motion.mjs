// Shared native-scroll motion primitives. No hidden text, scroll hijacking or endless loops.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const progress=(top,height,viewport)=>clamp(-top/Math.max(1,height-viewport));
export function mountScene(el,{onProgress=()=>{},staticProgress=1}={}){
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let id=0,active=true,visible=true;
 const draw=()=>{id=0;if(!active||!visible)return;const r=el.getBoundingClientRect();const p=mq.matches?staticProgress:progress(r.top,r.height,innerHeight);el.style.setProperty('--scene-p',p.toFixed(5));onProgress(p,mq.matches)};
 const schedule=()=>{if(active&&visible&&!id)id=requestAnimationFrame(draw)};
 const observer='IntersectionObserver'in window?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule()},{rootMargin:'200px'}):null;
 observer?.observe(el);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});mq.addEventListener('change',schedule);draw();
 return()=>{active=false;if(id)cancelAnimationFrame(id);observer?.disconnect();removeEventListener('scroll',schedule);removeEventListener('resize',schedule);mq.removeEventListener('change',schedule)}
}
export function seekController(video,{epsilon=.045}={}){
 let desired=null,closed=false;
 const flush=()=>{if(closed||desired===null||video.seeking||!Number.isFinite(video.duration)||video.duration<=0||video.readyState<1)return;const t=clamp(desired*video.duration,0,Math.max(0,video.duration-.05));if(Math.abs(video.currentTime-t)>epsilon)video.currentTime=t};
 video.addEventListener('seeked',flush);video.addEventListener('loadedmetadata',flush);
 return {set(p){desired=clamp(p);flush()},dispose(){closed=true;video.removeEventListener('seeked',flush);video.removeEventListener('loadedmetadata',flush)}}
}
