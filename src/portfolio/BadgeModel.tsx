import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as T from "three";
function silverEdge(){
  const shape=new T.Shape();
  const x=.975,y=1.425,r=.126;
  shape.moveTo(-x+r,-y);
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);
  shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  return new T.ExtrudeGeometry(shape,{depth:.05,bevelThickness:.02,bevelSize:.025,bevelSegments:5}).translate(0,0,-.025);
}
// A small normal-mapped studio gradient avoids baking a full environment on load.
function silverFinish(){
  const sheet=document.createElement("canvas");
  sheet.width=sheet.height=128;
  const ctx=sheet.getContext("2d")!;
  const gradient=ctx.createLinearGradient(24,0,104,128);
  const stops=["#394458","#eaf5ff","#73839e","#30394a","#ffffff","#a5b5cb","#485774","#fbfdff","#7c879c"];
  stops.forEach((color,i)=>gradient.addColorStop(i/(stops.length-1),color));
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

function printFace(image:HTMLImageElement, back:boolean){
  const sheet=document.createElement("canvas");
  sheet.width=800; sheet.height=1160;
  const c=sheet.getContext("2d")!;
  c.fillStyle="#10141b";
  c.beginPath();c.roundRect(0,0,800,1160,48);c.fill();c.clip();
  c.fillStyle="#246bff";
  c.fillRect(0,0,18,1160);
  c.fillRect(55,145,690,5);
  c.font="bold 64px Arial";
  c.fillStyle="#f3f7ff";c.fillText("AY",55,107);
  c.font="bold 31px monospace";c.textAlign="right";
  c.fillStyle="#65caff";c.fillText(back?"GITHUB":"KMITL PCC / CE",745,100);
  c.textAlign="center";
  c.save();c.beginPath();c.roundRect(55,190,690,610,22);c.clip();
  if(back){
    c.fillStyle="white";c.fillRect(55,190,690,610);
    c.imageSmoothingEnabled=false;
    c.drawImage(image,95,190,610,610);
  }else{
    c.drawImage(image,0,image.naturalHeight*.055,image.naturalWidth,image.naturalWidth*610/690,55,190,690,610);
  }
  c.restore();
  c.fillStyle="#ffffff";c.font="bold 68px Arial";
  c.fillText(back?"GitHub Profile":"Aniwat Yakham",400,892);
  c.fillStyle="#afcaff";c.font="36px Arial";
  c.fillText(back?"React  /  TypeScript  /  REST API":"Computer Engineering",400,954);
  if(back){
    c.font="30px Arial";c.fillText("linkedin.com/in/aniwat-yakham",400,1072);
  }else{
    for(let x=96;x<704;x+=7+(x%9))c.fillRect(x,1014,2+x%6,74);
  }
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

type Props={stage:HTMLDivElement; pose:RefObject<{x:number;y:number;angle:number;tilt:number}>;back:boolean};
function Model({stage,pose,back}:Props){
  const holder=useRef<T.Group>(null!);
  const flip=useRef<T.Group>(null!);
  const {gl,invalidate}=useThree();
  useEffect(()=>{
    const update=()=>invalidate();
    stage.addEventListener("posechange",update);
    return ()=>stage.removeEventListener("posechange",update);
  },[stage,invalidate]);
  const assets=useMemo(()=>{
    const images=stage.querySelectorAll("img");
    return {
      rim:silverEdge(), silver:silverFinish(),
      front:printFace(images[0],false),rear:printFace(images[1],true)
    };
  },[stage]);
  useEffect(()=>{
    const lost=()=>stage.classList.remove("rendered");
    gl.domElement.addEventListener("webglcontextlost",lost);
    return ()=>{
      lost();gl.domElement.removeEventListener("webglcontextlost",lost);
      assets.silver.dispose();assets.front.dispose();assets.rear.dispose();assets.rim.dispose();
    };
  },[gl,stage,assets]);
  useFrame(({size},dt)=>{
    const card=stage.querySelector("button")!;
    const scale=card.offsetWidth/2;
    const {x,y,angle,tilt}=pose.current;
    holder.current.scale.setScalar(scale);
    holder.current.position.set(x,size.height/2-card.offsetTop-card.offsetHeight/2-y,0);
    holder.current.rotation.z=angle;
    const target=(back?Math.PI:0)+tilt;
    flip.current.rotation.y=T.MathUtils.damp(flip.current.rotation.y,target,10,Math.min(dt,.05));
    if(!document.hidden && Math.abs(flip.current.rotation.y-target)>.002) invalidate();
    if(!stage.classList.contains("rendered") && !gl.getContext().isContextLost())stage.classList.add("rendered");
  });
  return <group ref={holder}>
    <mesh position={[0,1.52,0]}>
      <boxGeometry args={[.19,.28,.11]}/>
      <meshMatcapMaterial matcap={assets.silver}/>
    </mesh>
    <mesh position={[0,1.56,.064]}>
      <boxGeometry args={[.14,.066,.012]}/>
      <meshBasicMaterial color="#12151b"/>
    </mesh>
    <mesh position={[0,1.47,.06]}>
      <sphereGeometry args={[.031,20,12]}/>
      <meshMatcapMaterial matcap={assets.silver}/>
    </mesh>
    <group ref={flip}>
      <mesh geometry={assets.rim}>
        <meshMatcapMaterial matcap={assets.silver}/>
      </mesh>
      {[assets.front,assets.rear].map((map,i)=>
        <mesh key={i} position={[0,0,i?-.046:.046]} rotation={[0,i*Math.PI,0]}>
          <planeGeometry args={[1.94,2.84]}/>
          <meshBasicMaterial map={map} alphaTest={.5} toneMapped={false} />
        </mesh>)}
    </group>
  </group>;
}

export default function BadgeModel(props:Props){
  return <div className="model" aria-hidden="true">
    <Canvas frameloop="demand" orthographic camera={{position:[0,0,900],near:1,far:2000}} dpr={[1,innerWidth<760?1:1.35]}
      gl={{alpha:true,antialias:true,toneMapping:T.NoToneMapping}}>
      <Model {...props}/>
    </Canvas>
  </div>
}
