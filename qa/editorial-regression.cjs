/* Source-level DOM mock checks, not a browser test. */
const fs=require('node:fs');const path=require('node:path');
function editorialRegression(source,html,css){
 const results=[];function check(n,c){if(!c)throw Error(n);results.push(n);}
 new Function(source);check("Editorial script parses",true);
 check("HTML mounts both new files",html.includes('href="experiencia/archivo.css"')&&html.includes('src="experiencia/archivo.js"'));
 check("Contact sheet has mobile and desktop grid",css.includes('repeat(2,minmax(0,1fr))')&&css.includes('repeat(4,minmax(0,1fr))'));
 class E{
 constructor(tag="div"){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.events={};this._text="";this._classes=new Set();this.map={};this.classList={toggle:(k,v)=>{v?this._classes.add(k):this._classes.delete(k)},contains:k=>this._classes.has(k)};this.isConnected=true;}
 set className(s){this._classes=new Set(s.split(/\s+/).filter(Boolean));}get className(){return [...this._classes].join(" ");}
 set textContent(s){this._text=String(s);}get textContent(){return this._text;}
 append(...children){for(const c of children){this.children.push(c);c.parent=this;}}
 before(e){this.inserted=e;if(this.parent){e.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,e);}}
 addEventListener(k,fn){this.events[k]=fn;}setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return k==="src"?this.src??null:this.attrs[k]??null;}
 allDesc(){return this.children.flatMap(c=>[c,...c.allDesc()]);}
 querySelectorAll(s){if(this.map[s])return Array.isArray(this.map[s])?this.map[s]:[this.map[s]];return this.allDesc().filter(e=>s[0]==="."?e.classList.contains(s.slice(1)):s==="[data-archive-label]"?!!e.dataset.archiveLabel:s==="button[data-grade]"?e.tag==="button"&&!!e.dataset.grade:s===e.tag);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}focus(){this.focused=true;}showModal(){this.open=true;}close(){this.open=false;this.events.close?.();}remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.isConnected=false;}
 }
 const doc=new E(),root=new E("html"),body=new E("body");root.lang="es";doc.documentElement=root;doc.body=body;doc.append(root);root.append(body);doc.createElement=t=>new E(t);
 const gal=new E(),viewer=new E(),feat=new E(),tx=new E(),svc=new E(),bio=new E();body.append(gal,viewer,feat,svc,bio);feat.append(tx);const title=new E("h3");title.textContent="Real book";const sy=new E("p");sy.className="sy";sy.textContent="Original synopsis";const sub=new E("p");sub.className="sub";sub.textContent="Real subtitle";const by=new E("p");by.className="by";by.textContent="Author";const link=new E("a");link.href="https://example.com/book";tx.append(title,sy,sub,by,link);tx.map["a[href]"]=link;feat.map[".f-tx"]=tx;
 doc.map={"#gal":gal,"#lb":viewer,"#feat":feat,"#svc-edit .svc-vis":svc,"#sobre .sobre-grid > .rv":bio};
 const observers=[];class MO{constructor(cb){this.cb=cb;}observe(el){observers.push({el,cb:this.cb});}}
 new Function("document","MutationObserver",source)(doc,MO);
 const controls=gal.inserted.children.slice(1);check("Three gallery modes",controls.length===3&&controls[0].attrs["aria-pressed"]==="true");
 controls[1].events.click();check("Contact sheet switches layout",gal.classList.contains("archive-contact")&&!gal.classList.contains("archive-negative"));
 controls[2].events.click();check("Negative mode applies to grid and viewer",gal.classList.contains("archive-negative")&&viewer.classList.contains("archive-negative"));
 controls[0].events.click();check("Editorial restores original layout",!gal.classList.contains("archive-contact")&&!viewer.classList.contains("archive-negative"));
 const read=tx.querySelector(".archive-read");check("Synopsis reader inserted",!!read);read.events.click();const dialog=body.children.find(e=>e.tag==="dialog");check("Reader uses existing synopsis, title and purchase URL",dialog.open&&dialog.querySelector(".archive-reader-copy").textContent==="Original synopsis"&&dialog.querySelector(".archive-reader-title").textContent==="Real book"&&dialog.querySelector("a").href===link.href);
 dialog.querySelector("button").events.click();check("Reader closes and restores focus",!dialog.open&&read.focused&&dialog.isConnected===false);
 const lab=svc.querySelector(".archive-lab"),img=lab.querySelector("img"),range=lab.querySelector("input"),gradeButtons=lab.querySelectorAll("button[data-grade]");check("Three editing treatments",gradeButtons.length===3);range.value="2";range.events.input();check("Manual scrub selects actual third frame",img.src==="editorial.jpg");gradeButtons[2].events.click();check("Monochrome applies CSS without rewriting photo",img.style.filter==="grayscale(1) contrast(1.13)"&&gradeButtons[2].attrs["aria-pressed"]==="true");
 root.lang="pt-BR";observers.find(o=>o.el===root).cb();check("Portuguese translation refreshes controls and slider",controls[1].textContent==="Folha de contato"&&range.attrs["aria-label"]==="Fotografia selecionada");
 check("Biography renders three source-grounded moments",bio.querySelectorAll("article").length===3);
 return results;
}
const r=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(r,p),'utf8');const checks=editorialRegression(read('experiencia/archivo.js'),read('index.html'),read('experiencia/archivo.css'));for(const c of checks)console.log('PASS',c);console.log(checks.length+' checks passed');
