import R from "@dimforge/rapier3d-compat";

export const ready = R.init();

export function pendulum(length:number) {
  const world=new R.World({x:0,y:-28,z:0});
  const origin={x:0,y:0,z:0};
  const pin=world.createRigidBody(R.RigidBodyDesc.fixed());
  const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
    .setTranslation(.33,-1.4,0).setLinearDamping(2.5).setAngularDamping(4));
  body.setEnabledTranslations(true,true,false,true);
  body.setEnabledRotations(false,false,true,true);
  world.createCollider(R.ColliderDesc.cuboid(1,1.45,.04).setMass(1),body);
  world.createImpulseJoint(R.JointData.rope(length,origin,{x:0,y:1.45,z:0}),pin,body,true);
  const step=1/90;
  world.timestep=step;
  let elapsed=0;
  return {
    dispose:()=>world.free(),
    push(speed:number){
      const v=body.linvel();
      const x=Math.max(-2.7,Math.min(2.7,v.x+speed));
      body.setLinvel({...v,x},true);
    },
    tick(dt:number,drag:{x:number;y:number}|null){
      if(drag){
        const previous=body.translation();
        const vx=Math.max(-3,Math.min(3,(drag.x-previous.x)/Math.max(dt,.01)));
        body.setTranslation({...drag,z:0},true);
        body.setLinvel({x:vx,y:0,z:0},true);
        body.setRotation({x:0,y:0,z:0,w:1},true);
        body.setAngvel({x:0,y:0,z:0},true);
        return {...drag,angle:0};
      }
      elapsed+=Math.min(dt,.067);
      while(elapsed>=step){
        world.step();
        elapsed-=step;
      }
      const pos=body.translation();
      return {x:pos.x,y:pos.y,angle:2*Math.atan2(body.rotation().z,body.rotation().w)};
    }
  };
}
