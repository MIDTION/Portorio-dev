import { useState, type PointerEvent } from "react";

function reset(event: PointerEvent<HTMLButtonElement>) {
  for (const key of ["--x","--y","--rx","--ry","--shine","--depth"])
    event.currentTarget.style.removeProperty(key);
}

export function Portrait() {
  const [locked, setLocked] = useState(false);
  return <button className="portrait" type="button" aria-label="Lock graphite portrait" aria-pressed={locked}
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
      <clipPath id="silhouette" clipPathUnits="objectBoundingBox">
        <path transform="scale(0.001594896 0.001169591)" d="
          M102 855 L106 827 Q99 823 94 801 Q90 790 78 783
          Q45 769 42 760 L28 731 Q18 675 12 603 Q5 538 26 469
          L53 447 Q77 417 98 417 L143 394 L177 370 L191 338
          L183 294 Q198 298 209 314 Q213 304 226 303 L225 286
          Q215 265 211 245 Q190 251 186 225 Q168 171 183 164
          Q153 104 185 57 Q201 24 231 18 Q292 -13 365 13
          Q407 27 424 73 Q438 103 420 156 Q431 156 423 197
          L415 235 Q414 240 409 240 Q403 275 379 301 L375 337
          L415 384 Q469 402 505 429 L523 458 Q546 472 568 542
          L627 692 L627 855 Z"/>
      </clipPath>
      <filter id="graphite" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" result="gray"/>
        <feGaussianBlur stdDeviation="2.5" result="blur"/>
        <feComposite in="gray" in2="blur" operator="arithmetic" k2="3.6" k3="-3" k4=".42" />
      </filter>
    </svg>
    <span className="rim"><span className="cutout">
      <img width="627" height="855" fetchPriority="high" src="/images/aniwat.webp" alt="Aniwat Yakham" draggable="false"/>
      <img width="627" height="855" className="graphite" src="/images/aniwat.webp" alt="" draggable="false"/>
    </span></span>
    <span>AY / 01 <span>Portrait</span></span>
    <span>{locked?"Graphite locked":"Sketch reveal"}<span>{locked?"Unlock −":"Lock +"}</span></span>
  </button>;
}
