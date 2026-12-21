import {ink} from "./Ink";

export function atmosphere(c:CanvasRenderingContext2D) {
  const sections=Array.from(document.querySelectorAll<HTMLElement>("main > section"));
  const visible = new Set<Element>();
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){
      entry.target.classList.toggle("in-view",entry.isIntersecting);
      if(entry.isIntersecting)visible.add(entry.target);
      else visible.delete(entry.target);
    }
  });
  sections.forEach(section=>visibility.observe(section));
  let fluid: ReturnType<typeof ink> | undefined;
  const cursor={x:-800,y:-800};
  let last=0,prev=scrollY,velocity=0,time=0,quality=1;
  const move=(e:PointerEvent)=>{cursor.x=e.clientX;cursor.y=e.clientY};
  const leave=()=>{cursor.x=cursor.y=-800};
  window.addEventListener("pointermove",move,{passive:true});
  window.addEventListener("pointerdown",move,{passive:true});
  document.documentElement.addEventListener("pointerleave",leave);
  const points=Array.from({length:450},()=>({x:Math.random(),y:Math.random(),z:Math.random(),dx:0,dy:0}));
  const constellation=Array.from({length:200},()=>({
    x:Math.random()-.5,y:Math.random()-.5,z:Math.random()-.5
  }));
  let yaw=0,pitch=0;
  const trail:{x:number;y:number;life:number}[]=[];
  function render(now:number,w:number,h:number,light:boolean){
    const dt=Math.min(.08,(now-last)/1000);
    if(last)quality=Math.max(.48,Math.min(1,quality+(now-last>52?-.04:.004)));
    last=now;
    velocity=velocity*Math.exp(-dt*4)+Math.min(4,Math.abs(scrollY-prev)*.009);
    prev=scrollY;
    time+=dt*(1+Math.min(4,velocity));
    const blue=light?"#1852ac":"#418bff",cyan=light?"#057898":"#65f0ff";
    const mx=cursor.x,my=cursor.y;
    c.clearRect(0,0,w,h);
    c.save();
    const homeBottom=sections[0].getBoundingClientRect().bottom;
    if(!light && homeBottom>0){
      c.fillStyle="#000";
      c.fillRect(0,0,w,homeBottom);
    }
    const count=Math.floor(Math.min(450,w*h/2600)*quality);
    for(let i=0;i<count;i++){
      const p=points[i],z=p.z;
      const x=p.x*w+Math.sin(time*.18+p.y*12)*16;
      const y=((p.y*h-time*(2+z*7)-scrollY*(.03+.13*z))%h+h)%h;
      const r=Math.hypot(x-mx,y-my)||1;
      const push=Math.max(0,125-r)*.66;
      p.dx+=((x-mx)*push/r-p.dx)*.18;
      p.dy+=((y-my)*push/r-p.dy)*.18;
      c.globalAlpha=(y<homeBottom ? .43 : 1)*(.15+.5*z)*(.8+.2*Math.sin(i+time));
      c.fillStyle=z>.83&&!light?"#fff":i%2?cyan:blue;
      c.fillRect(x+p.dx,y+p.dy,.7+z*1.6,1+z*(1.3+Math.min(10,velocity*2)));
    }
    for(const section of sections){
      if(!visible.has(section))continue;
      const {top,bottom,height}=section.getBoundingClientRect();
      if(bottom<=0||top>=h)continue;
      const id=section.id;
      const active=my>top&&my<bottom;
      const fade=Math.min(1,bottom/220,(h-top)/220);
      c.save();
      c.beginPath();c.rect(0,top,w,height);c.clip();
      c.globalAlpha=fade;
      if(id==="intro"){
        // Rotate the cloud in world space, then project each point through a perspective camera.
        yaw+=((active?(mx/w-.5)*.5:0)-yaw)*.09;
        pitch+=((active?(my/h-.5)*.32:0)-pitch)*.09;
        const angle=yaw+.25*Math.sin(time*.12);
        const ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(pitch),sb=Math.sin(pitch);
        const depth=Math.min(w,height)*.52;
        const total=Math.min(w<760?82:160,Math.round(42+w*height/6800*(.65+.35*quality)));
        const reach=Math.min(208,Math.max(115,Math.sqrt(w*height/total)*2.35));
        const nodes=constellation.slice(0,total).map((p,i)=>{
          const u=p.x*w*1.14+Math.sin(time*.29+i)*22;
          const v=p.y*height*1.08+Math.cos(time*.24+i)*24;
          const a=p.z*depth*ca-u*sa;
          const z=a*cb+v*sb;
          const scale=1/(1-z/Math.max(w,height));
          const x=w/2+(u*ca+p.z*depth*sa)*scale;
          const y=top+height/2+(v*cb-a*sb)*scale;
          const distance=Math.hypot(x-mx,y-my)||1;
          const push=Math.max(0,115-distance)*.42/distance;
          return {x:x+(x-mx)*push,y:y+(y-my)*push,z,scale,hot:Math.max(0,1-distance/200)};
        });
        for(let i=0;i<nodes.length;i++){
          const p=nodes[i];
          for(let j=0;j<i;j++){
            const q=nodes[j],dx=p.x-q.x,dy=p.y-q.y,dz=(p.z-q.z)*.55;
            const d2=dx*dx+dy*dy+dz*dz;
            if(d2>reach*reach)continue;
            const hot=Math.max(p.hot,q.hot);
            c.strokeStyle=hot>.3?cyan:blue;
            c.globalAlpha=fade*(.34+.44*hot)*(1-Math.sqrt(d2)/reach);
            c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();
          }
          c.fillStyle=i%4===0&&!light?"#fff":i%2?cyan:blue;
          const radius=(1.4+p.hot)*p.scale;
          c.globalAlpha=fade*.12;
          c.beginPath();c.arc(p.x,p.y,radius*2.8,0,7);c.fill();
          c.globalAlpha=fade*Math.min(1,.72*p.scale+p.hot);
          c.beginPath();c.arc(p.x,p.y,radius,0,7);c.fill();
        }
      }else if(id==="projects"){
        const size=52;
        if(active){
          const x=Math.floor((mx-w/2)/size)*size+w/2,y=Math.floor((my-top-height/2)/size)*size+height/2;
          if(!trail.length||x!==trail[0].x||y!==trail[0].y)trail.unshift({x,y,life:1});
          trail[0].life=1;
        }
        trail.length=Math.min(14,trail.length);
        c.fillStyle=blue;c.strokeStyle=cyan;
        for(const cell of trail){
          cell.life=Math.max(0,cell.life-dt);
          c.globalAlpha=cell.life*.31*fade;
          c.fillRect(cell.x,top+cell.y,size,size);c.strokeRect(cell.x,top+cell.y,size,size);
        }
      }else if(id==="experience"){
        const n=Math.round(28*quality);
        for(let j=0;j<n;j++){
          c.beginPath();
          for(let x=0;x<=w+8;x+=8){
            const y=top+height*(.46+.21*Math.sin(x/w*5+time*.45+j*.042))+(j-n/2)*5;
            const split=Math.max(0,1-Math.hypot(mx-x,my-y)/210);
            c.lineTo(x,y+(y<my?-1:1)*split*split*110);
          }
          c.globalAlpha=fade*(.08+.19*j/n);c.strokeStyle=j%3?blue:cyan;c.stroke();
        }
      }else if(id==="certificate"){
        const nodes=points.slice(0,Math.floor(75*quality)).map((p,i)=>({
          x:p.x*w+Math.sin(time*.4+i)*26,y:top+p.y*height+Math.cos(time*.33+i)*32
        }));
        c.fillStyle=cyan;c.strokeStyle=blue;
        nodes.forEach((p,i)=>{
          c.globalAlpha=fade*.75;c.beginPath();c.arc(p.x,p.y,1.7,0,7);c.fill();
          for(let j=0;j<i;j++){
            const q=nodes[j],r=Math.hypot(p.x-q.x,p.y-q.y);
            if(r>165)continue;
            c.globalAlpha=fade*.45*(1-r/165);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();
          }
        });
      }else if(id==="resume"){
        const grad=c.createLinearGradient(0,0,w,0);
        grad.addColorStop(0,cyan);grad.addColorStop(.5,blue);grad.addColorStop(1,"#866aff");
        c.strokeStyle=grad;c.lineWidth=5;
        for(let j=0;j<54;j++){
          c.globalAlpha=fade*.052*Math.sin(Math.PI*j/54);
          c.beginPath();
          for(let x=0;x<=w+12;x+=12){
            const y=top+height*.42+Math.sin(x/w*6+time*.54+j*.016)*64+Math.sin(x/w*12-time*.4)*18;
            c.lineTo(x,y+(j-27)*3+(active?(my-y)*.36*Math.exp(-(((mx-x)/240)**2)):0));
          }
          c.stroke();
        }
      }else if(id==="contact"){
        fluid ??= ink();
        c.drawImage(fluid(active?mx/w:-1,(my-top)/height,time,light),0,top,w,height);
      }
      c.restore();
    }
    c.restore();
  }
  return {render,dispose(){
    visibility.disconnect();
    window.removeEventListener("pointermove",move);
    window.removeEventListener("pointerdown",move);
    document.documentElement.removeEventListener("pointerleave",leave);
  }};
}
