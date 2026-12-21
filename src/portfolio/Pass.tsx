import { Component, lazy, Suspense, type ReactNode, useLayoutEffect, useRef, useState } from "react";

const loadBadge = ()=>import("./BadgeModel");
const BadgeModel = lazy(loadBadge);
class Fallback extends Component<{children:ReactNode}> {
  state = {failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed ? null : this.props.children}
}

export function Pass() {
  const mount = useRef<HTMLDivElement>(null);
  const [back, flip] = useState(false);
  const pose=useRef({x:0,y:0,angle:0,tilt:0});
  const [enabled,setEnabled]=useState(false);
  const [reducedMotion,setReduced]=useState(false);
  const dragged = useRef(false);

  useLayoutEffect(() => {
    const stage = mount.current!;
    const card = stage.querySelector("button")!;
    const strap = stage.querySelector("path")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>{dragged.current=false;setReduced(reduced.matches)};
    change();
    reduced.addEventListener("change",change);
    card.style.transformOrigin="";
    setEnabled(false);
    let x = 0, y = 0, vx = 0, vy = 0, frame = 0, last = 0;
    let grip: {id:number; x:number; y:number} | undefined;

    let sim:ReturnType<typeof import("./pendulum").pendulum> | undefined;
    let running=true, visible=false, target:{x:number;y:number}|null=null;
    let simulationFrame=0, clock=0, tilt=0;
    let loading=false, idle=0;
    let lastMovement=0;
    function wake(){
      lastMovement=performance.now();
      if(!simulationFrame && visible && sim && !document.hidden){
        clock=lastMovement;
        simulationFrame=requestAnimationFrame(run);
      }
    }
    function suspend(){
      cancelAnimationFrame(simulationFrame);
      simulationFrame=0;
      cancelAnimationFrame(frame);
      frame=0;
      if(idle)clearTimeout(idle);
      idle=0;
    }
    function prepare(){
      if(!running)return;
      if(!visible || document.hidden){suspend();return;}
      if(!loading && !idle && !reduced.matches && !document.documentElement.matches(".forming,.holding,.bursting,.revealing")){
        // Keep the CSS pass interactive while the user scrolls past Education.
        idle=window.setTimeout(()=>{
          idle=0;
          if(!running || !visible || document.hidden || grip)return;
          loading=true;
          void upgrade().catch(()=>setEnabled(false));
        },380);
      }
      if(sim){setEnabled(true);wake();}
      else if(!frame && !grip && (x || y)){last=performance.now();settle(last);}
    }
    const phase=new MutationObserver(prepare);
    phase.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    const visibility=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      prepare();
    });
    visibility.observe(stage);
    document.addEventListener("visibilitychange",prepare);
    card.addEventListener("click",wake);
    function connect(angle:number) {
      const unit=card.offsetWidth/2;
      const mid=stage.clientWidth/2;
      const endX=mid+x-1.56*unit*Math.sin(angle);
      const endY=card.offsetTop+card.offsetHeight/2+y-1.56*unit*Math.cos(angle);
      strap.setAttribute("d",`M${mid} 0 Q${mid+(endX-mid)*.25} ${endY*.62} ${endX} ${endY}`);
      stage.querySelector("text")!.style.visibility=endY<83?"hidden":"visible";
    }
    function run(now:number){
      simulationFrame=0;
      if(!sim || !visible || document.hidden || document.documentElement.matches(".forming,.holding")){
        clock=now;
        return;
      }

      if(now-lastMovement<4200 || grip)simulationFrame=requestAnimationFrame(run);
      if(!grip && now-clock<15)return;
      const unit=card.offsetWidth/2;
      const center=card.offsetTop+card.offsetHeight/2;
      const p=sim.tick((now-clock)/1000,target);
      clock=now;
      x=p.x*unit;
      y=-p.y*unit-center;
      const angle=target ? .001*p.x*unit : Math.max(-.28,Math.min(.28,p.angle-.045));
      const room=Math.max(0,(stage.clientWidth-card.offsetWidth)/2-Math.abs(Math.sin(angle))*unit*1.45-4);
      x=Math.max(-room,Math.min(room,x));
      y=Math.max(-card.offsetTop+48,Math.min(30,y));
      pose.current={x,y,angle,tilt:tilt+x/unit*.2};
      card.style.transformOrigin="center";
      card.style.transform=`translate(${x}px,${y}px) rotate(${-angle}rad)`;
      connect(angle);
      stage.dispatchEvent(new Event("posechange"));
    }
    let physicsObserver:ResizeObserver | undefined;
    async function upgrade(){
      if(reduced.matches || !window.WebGL2RenderingContext)return;

      const [physics]=await Promise.all([import("./pendulum"),loadBadge()]);
      await Promise.all([physics.ready,...Array.from(stage.querySelectorAll("img"),img=>img.decode())]);
      if(!running || reduced.matches)return;
      let length=0;
      const rebuild=()=>{
        const next=2*card.offsetTop/card.offsetWidth;
        if(next===length)return;
        length=next;
        sim?.dispose();
        sim=physics.pendulum(length);
        wake();

      };
      cancelAnimationFrame(frame);
      rebuild();
      // The HTML pass stays visible until the first WebGL frame.
      prepare();

      physicsObserver=new ResizeObserver(rebuild);
      physicsObserver.observe(card);
      physicsObserver.observe(stage);
      wake();
    }

    function draw() {
      if(sim)return;
      const length = card.offsetTop - 12;
      const angle = -Math.atan2(x, Math.max(130, length + y)) * 0.36;
      card.style.transform = `translate(${x}px,${y}px) rotate(${angle - .045}rad)`;
      connect(.045-angle);
    }
    function settle(now:number) {
      frame = 0;
      const dt = Math.min(.032, (now-last)/1000);
      last = now;
      vx -= (44*x + 6*vx)*dt;
      vy -= (115*y + 12*vy)*dt;
      const space=Math.max(0,(stage.clientWidth-card.offsetWidth)/2-18);
      x=Math.max(-space,Math.min(space,x+vx*dt));
      y += vy*dt;
      if (reduced.matches || Math.hypot(x,y,vx,vy)<.3) x=y=vx=vy=0;
      else frame = requestAnimationFrame(settle);
      draw();
    }
    let previousScroll = window.scrollY;
    function swingOnScroll() {
      const delta = window.scrollY - previousScroll;
      previousScroll = window.scrollY;
      if (!visible || !delta || grip || reduced.matches || stage.getBoundingClientRect().bottom <= 0) return;

      if(sim){
        wake();
        sim.push(Math.max(-2.6,Math.min(2.6,delta*.017)));
        return;
      }
      // Feed scroll impulses into the same spring that handles drag release.
      const limit = Math.min(340, stage.clientWidth * .65);
      if (vx * delta < 0) vx *= .25;
      vx = Math.max(-limit, Math.min(limit, vx + delta * 2.6));
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(settle);
      }
    }
    function down(e:PointerEvent) {
      if (reduced.matches || grip || e.button !== 0) return;
      cancelAnimationFrame(frame);
      wake();
      card.setPointerCapture(e.pointerId);
      grip = {id:e.pointerId, x:e.clientX-x, y:e.clientY-y};
      dragged.current = false;
    }
    function move(e:PointerEvent) {
      if (grip?.id !== e.pointerId) return;
      const limit = Math.max(12,(stage.clientWidth-card.offsetWidth)/2-10);
      const nx = Math.max(-limit, Math.min(limit,e.clientX-grip.x));
      const ny = Math.max(55-card.offsetTop, Math.min(30,e.clientY-grip.y));
      if (!dragged.current && Math.hypot(nx-x,ny-y)<5) return;
      dragged.current = true;
      if(sim){
        const unit=card.offsetWidth/2;
        target={x:nx/unit,y:-(card.offsetTop+card.offsetHeight/2+ny)/unit};
        return;
      }
      x=nx; y=ny;
      draw();
    }
    function release(e:PointerEvent) {
      if (grip?.id !== e.pointerId) return;
      grip=undefined;
      target=null;
      if(!loading && !idle)prepare();
      if(sim){wake();return;}
      cancelAnimationFrame(frame);
      vx=vy=0;
      settle(performance.now());
    }
    card.onpointerleave=()=>{tilt=0;wake()};
    card.onpointerenter=e=>{wake();tilt=e.pointerType==="mouse" ? .09 : 0};
    const observer = new ResizeObserver(draw);
    observer.observe(stage);
    window.addEventListener("scroll", swingOnScroll, { passive: true });
    card.onpointerdown=down;
    card.onpointermove=move;
    card.onpointerup=card.onpointercancel=card.onlostpointercapture=release;
    
    last=performance.now();
    settle(last);
    document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(running)prepare()}));
    return () => {
      reduced.removeEventListener("change",change);
      running=false;
      suspend();
      document.removeEventListener("visibilitychange",prepare);
      card.removeEventListener("click",wake);
      phase.disconnect();
      visibility.disconnect();
      physicsObserver?.disconnect();
      cancelAnimationFrame(simulationFrame);
      sim?.dispose();
      card.onpointerleave=card.onpointerenter=null;
      window.removeEventListener("scroll", swingOnScroll);
      cancelAnimationFrame(frame);
      observer.disconnect();
      card.onpointerdown=card.onpointermove=card.onpointerup=card.onpointercancel=card.onlostpointercapture=null;
    };
  }, [reducedMotion]);

  return <div className="rig" ref={mount}>
    <svg className="strap" aria-hidden="true">
      <defs><path id="cord" fill="none" /></defs>
      <use href="#cord" stroke="#060919" strokeWidth="22" />
      <use href="#cord" stroke="#215eb0" strokeWidth="20" />
      <use href="#cord" stroke="#0a224d" strokeWidth="17" strokeDasharray="1 1"/>
      <text fill="white" dy="5"><textPath href="#cord" startOffset="26%">KMITL</textPath></text>
    </svg>
    <button type="button" className="pass" aria-description={back?"Show Aniwat Yakham’s KMITL student badge":"Flip Aniwat Yakham’s KMITL student badge to GitHub QR code"} aria-pressed={back}
      onClick={e=>{if (!e.detail || !dragged.current) flip(!back)}}>
      <span className="clasp" />
      <span className="sleeve">
        <span className="face" aria-hidden={back}>
          <strong>AY <small>KMITL / CE</small></strong>
          <img loading="lazy" width="1086" height="1448" draggable="false" src="/images/aniwat-kmitl.webp" alt="Aniwat Yakham" />
          <b>Aniwat Yakham</b>
          <small>Computer Engineering</small>
          <i />
        </span>
        <span className="face reverse" aria-hidden={!back}>
          <strong>AY <small>GITHUB</small></strong>
          <img draggable="false" src="/images/github.svg" alt="GitHub QR code" />
          <b>GitHub Profile</b>
          <small>React · TypeScript · REST API</small>
          <small>linkedin.com/in/aniwat-yakham</small>
        </span>
      </span>
    </button>
    {enabled && mount.current && <Fallback><Suspense fallback={null}>
      <BadgeModel stage={mount.current} pose={pose} back={back}/>
    </Suspense></Fallback>}
    <span className="hint">{reducedMotion ? "Tap to flip" : "Drag to swing \u00b7 Tap to flip"} · <a href="https://github.com/MIDTION" target="_blank" rel="noopener noreferrer">GitHub ↗</a></span>
  </div>;
}
