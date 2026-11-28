#!/usr/bin/env python3
"""Create a portable static release. Never writes source photos or deploys."""
import argparse, hashlib, json, pathlib, re, shutil, subprocess, zipfile
from html.parser import HTMLParser
from PIL import Image, ImageOps
from render_stopmotion import render_film
ROOT=pathlib.Path(__file__).resolve().parents[1]
PHOTOS=("abertura.jpg","pasta-a.jpg","pasta-b.jpg","fotograma-12a.jpg","olhar.jpg","fotograma-13.jpg","fotograma-15.jpg","moda.jpg","editorial.jpg","medo.jpg","sessao.jpg","poster.jpg")
EXT={".html",".js",".mjs",".css",".jpg",".jpeg",".png",".webp",".avif",".gif",".svg",".mp3",".webm",".mp4",".woff2",".json",".ico",".txt",".pdf"}
def tracked():
    return [pathlib.PurePosixPath(p) for p in subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\0") if p]
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def optimize(out):
    media={}
    target=out/"experiencia"/"opt"; target.mkdir(parents=True,exist_ok=True)
    for name in PHOTOS:
        path=out/name
        if not path.is_file(): raise FileNotFoundError(name)
        with Image.open(path) as im:
            im=ImageOps.exif_transpose(im).convert("RGB")
            variants=[]
            for width in (480,960,1440):
                if width>im.width: continue
                h=round(im.height*width/im.width)
                rel=f"experiencia/opt/{path.stem}-{width}.webp"
                im.resize((width,h),Image.Resampling.LANCZOS).save(out/rel,"WEBP",quality=80,method=6)
                if (out/rel).stat().st_size>=path.stat().st_size:
                    (out/rel).unlink(); continue
                variants.append((width,rel))
            if variants:
                media[name]={"original":name,"fallback":variants[0][1],"srcset":", ".join(f"{rel} {w}w" for w,rel in variants)}
    (out/"experiencia"/"optimized-media.js").write_text("window.EHC_OPTIMIZED_MEDIA="+json.dumps(media,separators=(",",":"))+";\n",encoding="utf-8")
    return media
class Links(HTMLParser):
    def __init__(self): super().__init__(); self.links=[]
    def handle_starttag(self,tag,attrs):
        for key,val in attrs:
            if val and key in ("href","src","data-src","srcset","data-srcset","imagesrcset"):
                if key.endswith("srcset"): self.links.extend(x.strip().split()[0] for x in val.split(",") if x.strip())
                else: self.links.append(val)
def verify(out):
    missing=[]
    for page in out.rglob("*.html"):
        parser=Links(); parser.feed(page.read_text(encoding="utf-8"))
        for url in parser.links:
            if url.startswith(("#","/","http:","https:","data:","mailto:","tel:","javascript:")): continue
            clean=url.split("#",1)[0].split("?",1)[0]
            if clean and not (page.parent/clean).exists(): missing.append(f"{page.relative_to(out)}: {url}")
    if missing: raise RuntimeError("Missing local assets:\n"+"\n".join(sorted(set(missing))))
    for file in out.rglob("*"):
        if file.is_file() and file.stat().st_size==0: raise RuntimeError(f"Empty release file: {file}")
def main():
    p=argparse.ArgumentParser();p.add_argument("--out",default="dist");args=p.parse_args()
    out=(ROOT/args.out).resolve()
    if out.parent!=ROOT or out.name not in ("dist","dist-test"): raise SystemExit("Use dist or dist-test")
    if out.exists(): shutil.rmtree(out)
    out.mkdir()
    for rel in tracked():
        if rel.suffix.lower() not in EXT: continue
        if len(rel.parts)>1 and rel.parts[0] not in ("experiencia","laboratorio"): continue
        if rel.name.startswith(".") or rel.name.lower() in ("package.json","package-lock.json","tsconfig.json","vercel.json"):continue
        if str(rel)=="experiencia/bio/sombrero.webp":continue
        dest=out/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/rel,dest)
    for required in ("index.html","simple.html","contenido.js","experiencia/escena.js","experiencia/archivo.js","experiencia/factory-motion.mjs"):
        if not (out/required).is_file():raise FileNotFoundError(required)
    render_film(out/"experiencia"/"reel")
    media=optimize(out)
    index=out/"index.html";html=index.read_text(encoding="utf-8")
    marker="<!-- build:optimized-media -->"
    if html.count(marker)!=1:raise RuntimeError("Missing unique build marker")
    index.write_text(html.replace(marker,'<script src="experiencia/optimized-media.js"></script>'),encoding="utf-8")
    verify(out)
    entries=[{"path":str(f.relative_to(out)),"bytes":f.stat().st_size,"sha256":digest(f)} for f in sorted(out.rglob("*")) if f.is_file()]
    manifest={"source_commit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip(),"files":entries,"original_photo_bytes":sum((out/p).stat().st_size for p in PHOTOS),"optimized_photos":len(media),"total_bytes":sum(e["bytes"] for e in entries)}
    (out/"build-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    zip_path=ROOT/"archivo-de-luz.zip"
    with zipfile.ZipFile(zip_path,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for file in sorted(out.rglob("*")):
            if file.is_file():z.write(file,file.relative_to(out))
    print(json.dumps({k:v for k,v in manifest.items() if k!="files"}|{"file_count":len(entries)+1,"zip_bytes":zip_path.stat().st_size},indent=2))
if __name__=="__main__":main()
