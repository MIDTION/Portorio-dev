import { atmosphere } from "./Atmosphere";
import { useEffect, useRef, useState } from "react";

const palette = ["#237aff", "#56eaff", "#f1fbff"];
const ease = (n:number) => {
  const t = Math.min(1, Math.max(0,n));
  return t*t*(3-2*t);
};

export function Lights() {
  const sky = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [intro, setIntro] = useState(false);
  const skip = useRef(()=>{});
  useEffect(()=>{
    const screen = canvas.current!;
    const stars=sky.current!.getContext("2d")!;
    const ctx = screen.getContext("2d");
    const title = document.querySelector<HTMLElement>(".hero h1")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;
    const scene=atmosphere(stars);
    let active = true, playing = false, start = 0, frame = 0, last = 0;
    const root=document.documentElement;
    const glow=document.createElement("canvas");
    glow.width=glow.height=32;
    const brush=glow.getContext("2d")!;
    const halo=brush.createRadialGradient(16,16,0,16,16,16);
    halo.addColorStop(0,"#b9faff");
    halo.addColorStop(.18,"#36bfff88");
    halo.addColorStop(1,"#006aff00");
    brush.fillStyle=halo;
    brush.fillRect(0,0,32,32);
    let w=0,h=0;
    let dust: {x:number;y:number;z:number}[]=[];
    let letters: {x:number;y:number;dx:number;dy:number;vx:number;vy:number;seed:number}[]=[];
    function measure(){
      const dpr=Math.min(devicePixelRatio,innerWidth<760?1.15:1.35);
      w=innerWidth; h=innerHeight;
      stars.canvas.width=w*dpr; stars.canvas.height=h*dpr;
      stars.setTransform(dpr,0,0,dpr,0,0);
      if(playing){screen.width=w*dpr; screen.height=h*dpr;}
      ctx!.setTransform(dpr,0,0,dpr,0,0);
      dust=Array.from({length:Math.min(440,w*h/2900)},()=>({x:Math.random()*w,y:Math.random()*h,z:Math.random()}));
      if(!playing)return;
      const word="PORTFOLIO";
      const mask=document.createElement("canvas");
      const pen=mask.getContext("2d",{willReadFrequently:true})!;
      const family=getComputedStyle(title).fontFamily;
      pen.font="700 100px "+family;
      const size=Math.min(220,h*.36,w*.84*100/pen.measureText(word).width);
      mask.width=Math.ceil(Math.min(w,12+size*7));
      mask.height=Math.ceil(size*1.4);
      pen.font="700 "+size+"px "+family;
      const bounds=pen.measureText(word);
      pen.fillText(word,(mask.width-bounds.width)/2,
        (mask.height+bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2);
      const data=pen.getImageData(0,0,mask.width,mask.height).data;
      letters=[];
      // Sample the actual glyphs, with a separate random origin inside the viewport.
      const pixels:number[]=[];
      for(let i=3;i<data.length;i+=4)if(data[i]>120)pixels.push((i-3)/4);
      const count=Math.min(pixels.length,w<760?1800:5500);
      for(let i=0;i<count;i++){
        const index=pixels[Math.floor(i*pixels.length/count)];
        const x=index%mask.width-mask.width/2;
        const y=Math.floor(index/mask.width)-mask.height/2;
        const angle=Math.atan2(y,x*.24)+(Math.random()-.5)*2.4;
        const speed=Math.hypot(w,h)*(.21+Math.random()*.66);
        letters.push({
          x:w/2+x, y:h/2+y,
          dx:Math.random()*w,dy:Math.random()*h,
          vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,seed:Math.random()
        });
      }
    }
    function finish(){
      if(!playing)return;
      playing=false;
      letters=[];
      setIntro(false);
      root.classList.remove("forming","holding","bursting","revealing");
      ctx!.clearRect(0,0,w,h);
      screen.width=screen.height=1;
    }
    skip.current=finish;
    function paint(now:number){
      frame=requestAnimationFrame(paint);
      // Pace particle draws independently of the display and the physics loop.
      const interval=1000/(playing?(w<760?30:45):30);
      if(now-last<interval-.5)return;
      last=now-last>interval*2 ? now : last+interval;
      let t=(now-start)/390;
      // Hold the complete word briefly before the burst.
      if(playing && root.classList.contains("holding")){
        if(t<4.2)return;
        start=now-3.65*390;
        t=3.65;
        root.classList.remove("holding");
        root.classList.add("bursting");
      }
      if(playing && t>=5.25)finish();
      const light=screen.parentElement!.classList.contains("light");
      if(!playing){scene.render(now,w,h,light);return;}
      {
        if(t>=3.95 && !root.classList.contains("revealing")){
          root.classList.replace("bursting","revealing");
        }
        ctx!.clearRect(0,0,w,h);
        ctx!.globalAlpha=1-ease((t-3.95)/.88);
        ctx!.fillStyle="#050914";
        ctx!.fillRect(0,0,w,h);
      }
      const field=ctx!;

      for(const p of dust){
        field.globalAlpha=.16+.46*p.z;
        field.fillStyle=light?"#3970cf":palette[Math.floor(p.z*3)];
        const size=.7+1.6*p.z;
        field.fillRect(p.x+Math.sin(t*.2+p.y)*14,(p.y+h-(t*(3+p.z*8))%h)%h,size,size);
      }
      const fade=1-ease((t-4.05)/.95);
      if(!fade){ctx!.globalAlpha=1;return;}
      ctx!.globalCompositeOperation="lighter";
      for(const p of letters){
        // Converge along curved paths, hold the word, then scatter in a radial wave.
        const spread=t>=2.86 ? 0 : 1-ease((t-.12-p.seed*.76)/1.98);
        const arc=spread ? Math.sin(spread*Math.PI)*.23 : 0;
        const dx=p.dx-p.x,dy=p.dy-p.y;
        const delay=Math.abs(p.x-w/2)/w*.42+p.seed*.13;
        const burst=Math.max(0,t-3.65-delay);
        const distance=burst*(.46+burst*.72);
        const x=p.x+dx*spread-dy*arc+p.vx*distance;
        const y=p.y+dy*spread+dx*arc+p.vy*distance;
        if(x<0||x>w||y<0||y>h)continue;
        ctx!.globalAlpha=fade*(.5+.5*p.seed)*(.84+.16*Math.sin(t*3+p.dx));
        ctx!.fillStyle=palette[Math.floor(p.seed*3)];
        const size=(w<760 ? .58:.88)+p.seed*.98;
        ctx!.fillRect(x,y,size,size);
        if(p.seed>.94){
          ctx!.globalAlpha*=.54;
          ctx!.drawImage(glow,x-4,y-4,9,9);
        }
      }
      ctx!.globalCompositeOperation="source-over";
      ctx!.globalAlpha=1;
      if(t>=2.86 && root.classList.contains("forming")){
        root.classList.replace("forming","holding");
      }
    }
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape"||e.key==="Tab")finish()};
    function reset(){
      cancelAnimationFrame(frame);
      if(motion.matches)finish();
      if(playing && root.classList.contains("holding"))root.classList.replace("holding","forming");

      measure();
      if(!motion.matches && !document.hidden)frame=requestAnimationFrame(paint);
    }
    let seen=false;
    try {seen=sessionStorage.getItem("portfolio.intro")==="seen";} catch {}
    // Allocate full-size buffers once, including on first visits with an intro.
    queueMicrotask(()=>{
      if(!active)return;
      if(!motion.matches && !document.hidden && !seen && !scrollY && (!location.hash || location.hash==="#intro")){
        begin();
        frame=requestAnimationFrame(paint);
      }else reset();
    });
    function begin(){
      if(motion.matches)return;
      start=performance.now();
      playing=true;
      // Resizing the star canvas clears it for the entire intro.
      measure();
      try {sessionStorage.setItem("portfolio.intro","seen");} catch {}
      setIntro(true);
      root.classList.remove("holding","bursting","revealing");
      root.classList.add("forming");
    }
    const visibility=()=>{if(document.hidden)finish();reset()};
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("replay-intro",begin);
    motion.addEventListener("change",reset);
    window.addEventListener("resize",reset);
    window.addEventListener("scroll",finish);
    window.addEventListener("keydown",key);
    return ()=>{
      scene.dispose(); active=false; finish(); cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange",visibility);
      window.removeEventListener("replay-intro",begin);
      motion.removeEventListener("change",reset);
      window.removeEventListener("resize",reset);
      window.removeEventListener("scroll",finish);
      window.removeEventListener("keydown",key);
    };
  },[]);
  return <>
    <canvas className="lightfield sky" ref={sky} aria-hidden="true"/>
    <canvas className="lightfield" ref={canvas} aria-hidden="true"/>
    {intro && <button className="skip-intro" onClick={()=>skip.current()}>Skip intro</button>}
  </>;
}
