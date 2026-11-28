"""Original digital paper-cut stop motion. 96 distinct exposures, 12 fps, no photos."""
import math, random, subprocess, tempfile, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=480,854
def render_film(out):
    out=Path(out);out.mkdir(parents=True,exist_ok=True)
    rng=random.Random(713)
    base=Image.new("RGB",(W,H));px=base.load()
    for y in range(H):
        for x in range(W):
            glow=max(0,1-math.hypot((x-220)/380,(y-350)/650))
            n=rng.randint(-5,5);px[x,y]=(max(0,int(24+22*glow+n)),max(0,int(17+14*glow+n)),max(0,int(13+9*glow+n)))
    fontpath="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    serifpath="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
    f=ImageFont.truetype(fontpath,12);large=ImageFont.truetype(serifpath,36)
    ivory=(222,203,166);copper=(179,105,62);dark=(32,24,19)
    def paper(im,points,color):
        layer=Image.new("RGBA",(W,H));d=ImageDraw.Draw(layer);d.polygon([(x+4,y+6) for x,y in points],fill=(0,0,0,135));im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(4)))
        d=ImageDraw.Draw(im);d.polygon(points,fill=color);d.line(points+[points[0]],fill=tuple(min(255,v+13) for v in color),width=1)
    def frame(k):
        im=base.convert("RGBA");d=ImageDraw.Draw(im)
        d.rectangle((28,31,452,823),outline=(104,79,56),width=1)
        for j in range(10):
            y=52+j*81;d.rounded_rectangle((38,y,48,y+24),radius=2,fill=(91,67,47));d.rounded_rectangle((432,y,442,y+24),radius=2,fill=(91,67,47))
        d.text((66,49),"EHC / STUDY 01",font=f,fill=ivory);d.text((66,790),f"EXPOSURE {k+1:02d} / 96",font=f,fill=ivory)
        cx,cy=240,410
        if k<32:
            p=k/31;opening=20+94*math.sin(p*math.pi/2);r=145
            d.ellipse((cx-r-9,cy-r-9,cx+r+9,cy+r+9),outline=(140,89,53),width=2)
            for j in range(6):
                ang=j*math.tau/6+p*.7
                pts=[(cx+math.cos(ang)*r,cy+math.sin(ang)*r),(cx+math.cos(ang+.95)*r,cy+math.sin(ang+.95)*r),(cx+math.cos(ang+1.9)*opening,cy+math.sin(ang+1.9)*opening),(cx+math.cos(ang+.4)*opening,cy+math.sin(ang+.4)*opening)]
                paper(im,pts,ivory if j%2==0 else copper)
            d=ImageDraw.Draw(im);d.ellipse((cx-17,cy-17,cx+17,cy+17),fill=(242,218,164))
        elif k<68:
            p=(k-32)/35;wing=math.sin(p*math.tau*2.5);y=cy-65*p
            # Paper bird assembled from three separately moving pieces.
            paper(im,[(cx-8,y),(cx-155,y-45-64*wing),(cx-87,y+55),(cx-26,y+38)],ivory)
            paper(im,[(cx+8,y),(cx+155,y-45-64*wing),(cx+87,y+55),(cx+26,y+38)],copper)
            paper(im,[(cx-23,y-15),(cx+8,y-36),(cx+42,y-13),(cx+17,y+29),(cx,y+87),(cx-22,y+26)],ivory)
            paper(im,[(cx+32,y-20),(cx+62,y-9),(cx+33,y+2)],copper)
            d=ImageDraw.Draw(im);d.ellipse((cx+20,y-17,cx+24,y-13),fill=dark)
        else:
            p=(k-68)/27;r=64+48*math.sin(p*math.pi)
            pts=[]
            for j in range(16):
                ang=-math.pi/2+j*math.pi/8+p*.45;rr=r if j%2==0 else r*.36
                pts.append((cx+math.cos(ang)*rr,cy+math.sin(ang)*rr))
            paper(im,pts,ivory);d=ImageDraw.Draw(im);d.ellipse((cx-145,cy-145,cx+145,cy+145),outline=copper,width=1)
        d=ImageDraw.Draw(im);d.text((240,685),"L U Z",anchor="mm",font=large,fill=ivory)
        # Individual exposures contain slight tactile surface variation.
        noise=random.Random(1000+k)
        for _ in range(1300):
            x=noise.randrange(60,420);y=noise.randrange(80,765);d.point((x,y),fill=(111,82,53,170))
        return im.convert("RGB")
    with tempfile.TemporaryDirectory() as td:
        for k in range(96):frame(k).save(Path(td)/f"{k:03d}.png")
        frame(14).save(out/"poster.jpg",quality=87)
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate","12","-i",str(Path(td)/"%03d.png"),"-c:v","libx264","-pix_fmt","yuv420p","-crf","21","-preset","medium","-movflags","+faststart",str(out/"um-segundo-de-luz.mp4")],check=True)
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate","12","-i",str(Path(td)/"%03d.png"),"-c:v","libvpx-vp9","-pix_fmt","yuv420p","-crf","34","-b:v","0","-cpu-used","4",str(out/"um-segundo-de-luz.webm")],check=True)
        probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height,nb_frames","-of","json",str(out/"um-segundo-de-luz.mp4")],text=True))["streams"][0]
        assert (probe["width"],probe["height"],int(probe["nb_frames"]))==(480,854,96),probe
        print("STOP MOTION:",probe)
