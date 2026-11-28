/* Node 18+: node qa/darkroom-regression.cjs. Source-level regression tests with DOM/timer mocks; not a browser audit. */
const fs=require('node:fs');const path=require('node:path');
function regression(html,scene){
 const results=[];const check=(name,cond)=>{if(!cond)throw Error(name);results.push(name);};
 const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];new Function(script);new Function(scene.replace(/^import .*;\n/m,''));check("Both scripts parse",true);
 const start=script.indexOf('const motionQuery=matchMedia('),end=script.indexOf('/* ───────── apoyo',start);check("Sequence module found",start>=0&&end>start);
 function item(active=false){return {hidden:false,textContent:"",attrs:{},listeners:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.listeners[k]=v},classList:{has:active,contains(){return this.has},toggle(k,v){this.has=v}}};}
 const buttons=[item(),item()],reels=[item(true),item(),item()],hero=[item(true),item()],timers=new Map();let id=0;const doc={hidden:false,documentElement:{classList:{toggle(){}}},addEventListener(){}},mq={matches:false,addEventListener(){}};
 const all=s=>({".sequence-toggle":buttons,".reel-frame":reels,"#hFr img":hero})[s]||[];
 const run=new Function("$$","matchMedia","document","setInterval","clearInterval","lang",script.slice(start,end)+`return {visibility(h,r){heroVisible=h;reelVisible=r;syncSequences()},setLang(l){lang=l;syncSequences()},syncSequences};`)(all,()=>mq,doc,(cb,ms)=>{timers.set(++id,{cb,ms});return id},i=>timers.delete(i),"es");
 run.visibility(true,true);check("Two sequences start in viewport",timers.size===2);
 run.syncSequences();check("No duplicate timers",timers.size===2);
 [...timers.values()].find(t=>t.ms===3200).cb();check("Reel advances",reels[1].classList.has&&!reels[0].classList.has);
 run.visibility(true,false);check("Offscreen reel stops",timers.size===1&&[...timers.values()][0].ms===4800);
 doc.hidden=true;run.syncSequences();check("Hidden tab stops sequences",timers.size===0);
 doc.hidden=false;run.visibility(true,true);check("Visible tab resumes",timers.size===2);
 buttons[0].listeners.click();check("Pause synchronizes controls",timers.size===0&&buttons.every(b=>b.attrs["aria-pressed"]==="true"));
 run.setLang("pt");check("Portuguese pause label",buttons.every(b=>b.textContent==="Retomar sequências"));
 buttons[1].listeners.click();check("Second control resumes both",timers.size===2&&buttons.every(b=>b.attrs["aria-pressed"]==="false"));
 mq.matches=true;run.syncSequences();check("Reduced motion stops sequences",timers.size===0&&buttons.every(b=>b.hidden));
 mq.matches=false;run.setLang("en");check("English label",timers.size===2&&buttons.every(b=>b.textContent==="Pause sequences"));
 const serv=script.slice(script.indexOf("function renderSvc()"),script.indexOf("const motionQuery=matchMedia("));const els=Object.fromEntries(["waEdit","waContent","waVoz","waFoto"].map(k=>["#"+k,{innerHTML:""}]));let num="5512345678900";const svc=new Function("$","waNum","t","I","ext","document","lang",serv+"return renderSvc;")(q=>els[q],()=>num,k=>k,{wa:""},(url)=>url,{querySelectorAll:()=>[]},"pt");svc();
 check("Four localized service links use configured number",Object.values(els).every(e=>e.innerHTML.startsWith("https://wa.me/"+num+"?text=")&&decodeURIComponent(e.innerHTML).includes("Olá")));
 num="";svc();check("No hardcoded WhatsApp fallback",Object.values(els).every(e=>e.innerHTML===""));
 const a=script.indexOf("let lb=-1, lbReturn=null;"),b=script.indexOf('$("#lbX").onclick=closeLB;',a);const lbels={"#lbImg":{style:{}},"#lbN":{},"#lb":{hidden:true},"#lbX":{focus(){focuses++}}};let focuses=0,restores=0;const opener={isConnected:true,focus(){restores++}};const gdoc={activeElement:opener,body:{style:{}}};const gal=new Function("$","$$","SHOTS","document","window","lang",script.slice(a,b)+"return {openLB,closeLB};")(q=>lbels[q],()=>[],[["a.jpg"],["b.jpg"]],gdoc,{},"es");
 gal.openLB(0);gal.openLB(1);check("Gallery navigation retains focus",focuses===1&&lbels["#lbImg"].src==="b.jpg");gal.closeLB();check("Gallery close restores focus",restores===1&&lbels["#lb"].hidden);
 check("Three WebGL context-loss handlers present",(scene.match(/addEventListener\("webglcontextlost"/g)||[]).length===3);
 check("Ordered smoothstep edges",scene.includes("1.0-smoothstep(0.05,0.58,d)")&&scene.includes("1.0-smoothstep(0.0,0.18,d)"));
 check("Kinetic headings support word wrapping and accessible phrase",script.includes('wrap.setAttribute("aria-hidden","true")')&&script.includes('document.createTextNode(word)'));
 return results;
}
const root=path.resolve(__dirname,'..');const results=regression(fs.readFileSync(path.join(root,'index.html'),'utf8'),fs.readFileSync(path.join(root,'experiencia/escena.js'),'utf8'));for(const result of results)console.log('PASS',result);console.log(results.length+' checks passed');
