/* Node 18+: node qa/darkroom-regression.cjs. Source-level regression tests with DOM/timer mocks; not a browser audit. */
const fs=require('node:fs');const path=require('node:path');
function regression(html,scene){
 const results=[];const check=(name,cond)=>{if(!cond)throw Error(name);results.push(name);};
 const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];new Function(script);new Function(scene.replace(/^import .*;\n/m,''));check("Both scripts parse",true);
 check("No obsolete portrait slideshow",!script.includes("#hFr img")&&!html.includes('class="reel-frame'));
 check("Real video is mounted",html.includes('id="reelFilm"')&&html.includes("um-segundo-de-luz.mp4"));
 check("No unverified author portrait",!html.includes("sombrero.webp"));
 check("Global motion pause retained",script.includes("window.ehcReelSync?.()")&&script.includes("sequences-paused"));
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
