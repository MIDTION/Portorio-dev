import { useState, type PointerEvent } from "react";

function reset(event: PointerEvent<HTMLButtonElement>) {
  for (const key of ["--x","--y","--rx","--ry","--shine","--depth"])
    event.currentTarget.style.removeProperty(key);
}

const portrait = {
  src: "/images/aniwat-home.png",
  width: 1086,
  height: 1448,
};

export function Portrait() {
  const [locked, setLocked] = useState(false);
  return <button className="portrait" type="button" aria-description="Toggle the graphite effect on Aniwat Yakham’s portrait" aria-pressed={locked}
    onClick={()=>setLocked(!locked)}
    onPointerLeave={reset}
    onPointerCancel={reset}
    onPointerUp={e=>{if(e.pointerType!=="mouse") reset(e)}}
    onPointerMove={e=>{
      const card=e.currentTarget;
      const rect=card.getBoundingClientRect();
      const clamp=(n:number)=>Math.max(-1,Math.min(1,n));
      const x=clamp(2*(e.clientX-rect.left)/rect.width-1);
      const y=clamp(2*(e.clientY-rect.top)/rect.height-1);
      card.style.setProperty("--x",50+x*50+"%");
      card.style.setProperty("--y",50+y*50+"%");
      card.style.setProperty("--rx",-y*8+"deg");
      card.style.setProperty("--ry",x*10+"deg");
      card.style.setProperty("--shine",x*5+"px");
      card.style.setProperty("--depth",y*4+"px");
    }}>
    <svg width="0" height="0" aria-hidden="true">
      <filter id="graphite" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" result="gray"/>
        <feGaussianBlur stdDeviation="2.5" result="blur"/>
        <feComposite in="gray" in2="blur" operator="arithmetic" k2="3.6" k3="-3" k4=".42" result="sketch"/>
        <feComposite in="sketch" in2="SourceAlpha" operator="in"/>
      </filter>
    </svg>
    <span className="rim">
      <img {...portrait} fetchPriority="high" alt="Aniwat Yakham" draggable="false"/>
      <img {...portrait} className="graphite" alt="" draggable="false"/>
    </span>
    <span>AY / 01 <span>Portrait</span></span>
    <span>{locked?"Graphite locked":"Sketch reveal"}<span>{locked?"Unlock −":"Lock +"}</span></span>
  </button>;
}
