import {useEffect,useRef} from "react";
import {siReact,siNextdotjs,siTypescript,siDocker,siPython,siFigma,siGit,siTailwindcss,siJavascript,siFastapi,siHtml5,siCss} from "simple-icons";

const logos=[siReact,siNextdotjs,siTypescript,siDocker,siPython,siFigma,siGit,siTailwindcss,siJavascript,siFastapi,siHtml5,siCss];

export function LogoPit(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const pit=ref.current!;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    const balls=Array.from(pit.querySelectorAll("button"),(el,i)=>({
      el,x:0,y:0,vx:0,vy:0,phase:i*3.8
    }));
    type Ball=typeof balls[number];
    let width=0,height=0,r=0,frame=0,last=0,visible=false;
    let grip:{ball:Ball;id:number;x:number;y:number;time:number}|null=null;
    const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
    function draw(){
      for(const p of balls)p.el.style.transform="translate3d("+(p.x-r)+"px,"+(p.y-r)+"px,0)";
    }
    function layout(){
      if(!visible)return;
      width=pit.clientWidth;height=pit.clientHeight;r=balls[0].el.offsetWidth/2;
      const cols=width<6*r*2?4:6;
      const rows=Math.ceil(balls.length/cols);
      balls.forEach((p,i)=>{
        p.x=width*(i%cols+.5)/cols;
        p.y=height*(Math.floor(i/cols)+.5)/rows;
        p.vx=100*Math.sin(i*12);p.vy=0;
      });
      draw();wake();
    }
    function wake(){
      if(visible&&!document.hidden&&!frame&&!motion.matches){
        last=performance.now();
        frame=requestAnimationFrame(step);
      }
    }
    function step(now:number){
      frame=0;
      if(!visible||document.hidden||motion.matches)return;
      if(now-last<16){frame=requestAnimationFrame(step);return;}
      const dt=clamp((now-last)/1000,0,.033);
      last=now;
      for(let sub=0;sub<3;sub++){
        for(const p of balls){
          if(p===grip?.ball)continue;
          p.vy+=dt*215;
          p.vx+=Math.sin(now*.001+p.phase)*dt*12;
          p.x+=p.vx*dt/3;p.y+=p.vy*dt/3;
        }
        for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
          const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y;
          const dist=Math.hypot(dx,dy)||.001;
          if(dist>=2*r)continue;
          const nx=dx/dist,ny=dy/dist;
          const ma=grip?.ball===a?0:1,mb=grip?.ball===b?0:1;
          const offset=(2*r-dist)/(ma+mb);
          a.x-=nx*offset*ma;a.y-=ny*offset*ma;
          b.x+=nx*offset*mb;b.y+=ny*offset*mb;
          const impulse=1.78*Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)/(ma+mb);
          a.vx-=nx*impulse*ma;a.vy-=ny*impulse*ma;
          b.vx+=nx*impulse*mb;b.vy+=ny*impulse*mb;
        }
        for(const p of balls){
          if(p===grip?.ball)continue;
          if(p.x<r||p.x>width-r)p.vx*=-.84;
          if(p.y<r||p.y>height-r)p.vy*=-.77;
          p.x=clamp(p.x,r,width-r);p.y=clamp(p.y,r,height-r);
          p.vx=clamp(p.vx,-980,980);p.vy=clamp(p.vy,-980,980);
        }
      }
      draw();frame=requestAnimationFrame(step);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){
        if(width!==pit.clientWidth || height!==pit.clientHeight)layout();
        else wake();
      }
    });
    observer.observe(pit);
    document.addEventListener("visibilitychange",wake);
    const resize=new ResizeObserver(layout);resize.observe(pit);
    motion.addEventListener("change",layout);
    for(const p of balls){
      p.el.onpointerdown=e=>{
        if(grip||e.button!==0||motion.matches)return;
        p.el.setPointerCapture(e.pointerId);
        grip={ball:p,id:e.pointerId,x:e.clientX-p.x,y:e.clientY-p.y,time:e.timeStamp};
        p.vx=p.vy=0;
      };
      p.el.onpointermove=e=>{
        if(grip?.id!==e.pointerId)return;
        const x=clamp(e.clientX-grip.x,r,width-r),y=clamp(e.clientY-grip.y,r,height-r);
        const dt=Math.max(.012,(e.timeStamp-grip.time)/1000);
        p.vx=clamp((x-p.x)/dt,-950,950);p.vy=clamp((y-p.y)/dt,-950,950);
        p.x=x;p.y=y;grip.time=e.timeStamp;
      };
      p.el.onlostpointercapture=e=>{
        if(grip?.id!==e.pointerId)return;
        if(e.timeStamp-grip.time>100)p.vx=p.vy=0;
        if(Math.hypot(p.vx,p.vy)<20)p.vy=-390;
        grip=null;
      };
      p.el.onclick=e=>{if(!e.detail)p.vy=-400};
    }
    return ()=>{
      document.removeEventListener("visibilitychange",wake);
      cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();
      motion.removeEventListener("change",layout);
      balls.forEach(({el})=>{el.onpointerdown=el.onpointermove=el.onlostpointercapture=el.onclick=null});
    };
  },[]);
  return <div className="logo-pit" ref={ref}>
    <small>Drag, toss or tap a logo</small>
    {logos.map(icon=><button type="button" key={icon.slug} title={icon.title} aria-label={"Toss "+icon.title}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d={icon.path}/></svg>
    </button>)}
  </div>;
}
