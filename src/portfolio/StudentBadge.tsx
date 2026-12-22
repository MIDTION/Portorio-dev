import { useEffect, useRef } from "react";

export function StudentBadge() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const badge = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let angle=0, speed=0, frame=0, last=0, scroll=window.scrollY;
    let visible=false, pointer:number|null=null, start=0;
    const draw=()=>{badge.style.transform="rotate("+angle+"rad)"};
    let maxAngle=.24;
    const limit=(v:number)=>Math.max(-maxAngle,Math.min(maxAngle,v));
    const bounds=new ResizeObserver(([entry])=>{
      const room=(entry.contentRect.width-badge.offsetWidth)/2;
      maxAngle=Math.min(.24,Math.max(0,room)/(badge.offsetHeight+108));
      angle=limit(angle);
      draw();
    });
    bounds.observe(badge.parentElement!);
    function tick(now:number) {
      frame=0;
      if (!visible || pointer!==null || motion.matches) return;
      const dt=Math.min(.032,Math.max(0,(now-last)/1000));
      last=now;
      speed-=(32*Math.sin(angle)+2.9*speed)*dt;
      angle=limit(angle+speed*dt);
      if (Math.abs(angle)+Math.abs(speed)<.002) angle=speed=0;
      else frame=requestAnimationFrame(tick);
      draw();
    }
    function swing(push:number) {
      if (!visible || motion.matches || pointer!==null) return;
      speed=Math.max(-1.25,Math.min(1.25,speed+push));
      if (!frame) {
        last=performance.now();
        frame=requestAnimationFrame(tick);
      }
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      scroll=window.scrollY;
      if (visible) swing(.85);
    });
    observer.observe(badge.parentElement!);
    const onScroll=()=>{
      swing((window.scrollY-scroll)*.002);
      scroll=window.scrollY;
    };
    const down=(e:PointerEvent)=>{
      if (motion.matches || pointer!==null || e.button!==0) return;
      pointer=e.pointerId;
      badge.setPointerCapture(pointer);
      start=e.clientX+angle*300;
      speed=0;
    };
    const move=(e:PointerEvent)=>{
      if (pointer!==e.pointerId) return;
      angle=limit((start-e.clientX)/300);
      draw();
    };
    const release=()=>{
      pointer=null;
      swing(Math.abs(angle)<.02?1:0);
    };
    const reset=()=>{pointer=null;angle=speed=0;draw()};
    const activate=(e:MouseEvent)=>{if(!e.detail)swing(1)};
    window.addEventListener("scroll",onScroll,{passive:true});
    motion.addEventListener("change",reset);
    badge.addEventListener("pointerdown",down);
    badge.addEventListener("pointermove",move);
    badge.addEventListener("lostpointercapture",release);
    badge.addEventListener("click",activate);
    return ()=>{
      observer.disconnect();
      bounds.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",onScroll);
      motion.removeEventListener("change",reset);
      badge.removeEventListener("pointerdown",down);
      badge.removeEventListener("pointermove",move);
      badge.removeEventListener("lostpointercapture",release);
      badge.removeEventListener("click",activate);
    };
  },[]);
  return <div className="badge-stage">
    <button ref={ref} type="button" className="student-card" aria-label="Swing Aniwat Yakham’s KMITL PCC badge">
      <img src="/images/aniwat-kmitl.png" alt="Aniwat Yakham in uniform" draggable={false} loading="lazy"/>
      <strong>Aniwat Yakham</strong>
      <small>Computer Engineering</small>
      <b>KMITL PCC</b>
    </button>
  </div>;
}
