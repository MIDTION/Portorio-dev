import { useState, type PointerEvent } from "react";

function reset(event: PointerEvent<HTMLButtonElement>) {
  for (const key of ["--x","--y","--rx","--ry","--shine","--depth"])
    event.currentTarget.style.removeProperty(key);
}

const portrait = {
  src: "/images/aniwat-resume.webp",
  srcSet: "/images/aniwat-540.webp 540w, /images/aniwat-780.webp 780w, /images/aniwat-resume.webp 1076w",
  sizes: "(max-width: 480px) 65vw, (max-width: 760px) 295px, 359px",
  width: 1076,
  height: 1461,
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
      <clipPath id="silhouette" clipPathUnits="objectBoundingBox">
        <path transform="scale(0.00454545 0.00334448)" clipRule="evenodd" d="
          M61 299 L31 251 L26 252 L22 246 L23 243 L19 238 L21 235
          L18 229 L20 221 L18 218 L21 211 L22 201 L24 193
          Q20 183 25 176 L28 163 Q29 138 43 130 L57 122 L81 107
          L87 93 L91 93 L91 75 Q89 71 86 73 Q79 69 79 54
          L81 52 Q70 31 86 17 Q90 10 102 9 Q118 1 133 12
          Q154 25 146 51 L144 61 Q144 82 132 94 L132 103
          L139 109 L144 118 Q167 131 172 140 Q180 167 178 196
          L181 218 L179 221 L184 225 L183 230 L187 239 L185 242
          L189 254 L185 256 L191 299 Z
          M59 217 L72 245 L64 260 L58 246 Q61 241 58 238 L54 230 L53 224 Z"/>
      </clipPath>
      <filter id="graphite" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" result="gray"/>
        <feGaussianBlur stdDeviation="2.5" result="blur"/>
        <feComposite in="gray" in2="blur" operator="arithmetic" k2="3.6" k3="-3" k4=".42" />
      </filter>
    </svg>
    <span className="rim"><span className="cutout">
      <img {...portrait} fetchPriority="high" alt="Aniwat Yakham" draggable="false"/>
      <img {...portrait} className="graphite" alt="" draggable="false"/>
    </span></span>
    <span>AY / 01 <span>Portrait</span></span>
    <span>{locked?"Graphite locked":"Sketch reveal"}<span>{locked?"Unlock −":"Lock +"}</span></span>
  </button>;
}
