// Advect dye and velocity on a small grid. Project velocity to remove divergence.
export function ink() {
  const canvas=document.createElement("canvas");
  const w=canvas.width=120,h=canvas.height=52;
  const c=canvas.getContext("2d")!, image=c.createImageData(w,h);
  const field=()=>new Float32Array(w*h);
  let u=field(),v=field(),d=field(),a=field(),b=field(),q=field();
  const pressure=field(),div=field();
  let lastX=-1,lastY=0;
  return (x:number,y:number,t:number,light:boolean)=>{
    const px=x<0?60+36*Math.sin(t*.65):x*w;
    const py=x<0?38+6*Math.cos(t):y*h;
    const dx=lastX<0?0:Math.max(-3,Math.min(3,px-lastX));
    const dy=lastX<0?0:Math.max(-3,Math.min(3,py-lastY));
    lastX=px;lastY=py;
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
      const k=j*w+i,rx=i-px,ry=j-py;
      const force=Math.max(0,1-(rx*rx+ry*ry)/65)**2;
      u[k]+=force*(dx*.55-ry*.12);
      v[k]+=force*(dy*.55+rx*.12-.16);
      d[k]=Math.min(1,d[k]+force*.35);
    }
    pressure.fill(0);
    for(let k=w;k<w*(h-1);k++)div[k]=(u[k+1]-u[k-1]+v[k+w]-v[k-w])*.5;
    for(let n=0;n<8;n++)for(let k=w;k<w*(h-1);k++)
      if(k%w && k%w!==w-1)pressure[k]=(pressure[k-1]+pressure[k+1]+pressure[k-w]+pressure[k+w]-div[k])*.25;
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
      const k=j*w+i;
      u[k]-=(pressure[k+1]-pressure[k-1])*.5;
      v[k]-=(pressure[k+w]-pressure[k-w])*.5;
    }
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
      const k=j*w+i;
      const X=Math.max(0,Math.min(w-1.01,i-u[k])),Y=Math.max(0,Math.min(h-1.01,j-v[k]));
      const f=X%1,g=Y%1,m=Math.floor(Y)*w+Math.floor(X);
      const sample=(s:Float32Array)=>((1-f)*s[m]+f*s[m+1])*(1-g)+g*((1-f)*s[m+w]+f*s[m+w+1]);
      a[k]=sample(u)*.965;b[k]=sample(v)*.965;q[k]=sample(d)*.978;
      const p=4*k;
      image.data[p]=20;image.data[p+1]=85+145*q[k];image.data[p+2]=255;
      image.data[p+3]=Math.sqrt(q[k])*(light?88:126)*Math.min(1,j/10,(h-1-j)/9);
    }
    [u,a]=[a,u];[v,b]=[b,v];[d,q]=[q,d];
    c.putImageData(image,0,0);
    return canvas;
  };
}
