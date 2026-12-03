import * as T from 'three';
import R from 'rapier';
import {height} from './terrain.js';
import {station} from './field-stations.js';
import {part} from './mechanics.js';

const lead='watch-station-bearing',open='watch-bridge-open',recovered='watch-log-recovered';
export const watchCompared='watch-log-compared';
const deck=9.5,x=22,hingeZ=-13;
export const nearFloodWatch=(px,pz,pad=0)=>
  Math.abs(px-x)<2.1+pad&&pz>-28-pad&&pz<16+pad||
  Math.abs(px-25)<3.5+pad&&Math.abs(pz+6)<3.8+pad;

export class FloodWatch {
  constructor(mechanics,bag,pipeline,models,notice,ending){
    Object.assign(this,{mechanics,bag,notice,ending});
    const m=mechanics,scene=m.scenes[0];
    this.entry=new T.Vector3(x,height(x,-27)+.04,-27);
    this.south=new T.Vector3(x,deck,-13);
    // A narrow raised footpath provides a flood-safe alternative to the old ford.
    const section=(a,b,rails=true)=>{
      const delta=b.clone().sub(a),center=a.clone().lerp(b,.5);
      const beam=m.staticBox([1.65,.16,delta.length()+.035],center.toArray(),0x756044);
      const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),delta.normalize());
      beam.visual.quaternion.copy(rotation);beam.collider.setRotation(rotation);
      for(const side of [-.77,.77]){
        const sideRail=rails&&!(side>0&&a.z>=-9&&b.z<=-3);
        for(const point of [a,b]){
          const top=point.y-.08,foot=height(point.x+side,point.z)-.08;
          if(top>foot)m.staticBox([.15,top-foot,.15],[point.x+side,(foot+top)/2,point.z],0x594b3c);
          if(sideRail)m.staticBox([.065,.85,.065],[point.x+side,point.y+.40,point.z],0x574e40);
        }
        if(sideRail){
          const rail=m.staticBox([.055,.065,delta.length()],center.clone().add(new T.Vector3(side,.83,0)).toArray(),0x796448);
          rail.visual.quaternion.copy(rotation);rail.collider.setRotation(rotation);
        }
      }
    };
    for(let z=-27;z<-13;z+=2){
      const p=t=>new T.Vector3(x,T.MathUtils.lerp(this.entry.y,deck,(t+27)/14),t);
      section(p(z),p(z+2));
    }
    for(let z=-9;z<15;z+=2)section(new T.Vector3(x,deck,z),new T.Vector3(x,deck,z+2));
    section(new T.Vector3(x,deck,15),new T.Vector3(x,height(x,19)+.12,19));
    // A side landing leads into the watch room and serves as the grapple approach.
    m.staticBox([4.8,.18,4.8],[24,deck-.10,-6],0x766047);
    for(const px of [23,26])for(const z of [-7.5,-4.5]){
      const foot=height(px,z)-.08;
      m.staticBox([.22,deck-foot,.22],[px,(deck+foot)/2,z],0x5e5449);
    }
    pipeline.place(models.watchStation,{position:[25,deck,-6],yaw:Math.PI,collider:'authored'});
    this.ledge=new T.Vector3(24.4,deck,-8);
    const ring=new T.Mesh(new T.TorusGeometry(.18,.035,8,20),
      new T.MeshStandardMaterial({color:0xcfaa62,metalness:.65,roughness:.4}));
    ring.position.copy(this.ledge).add(new T.Vector3(.6,1.25,0));
    scene.add(ring);
    const sensor=m.world.createCollider(R.ColliderDesc.ball(.24).setTranslation(...ring.position.toArray())
      .setSensor(true).setCollisionGroups((128<<16)|2));
    m.tag(sensor,{name:'Grapple the flood-watch service ring',onGrapple:()=>{
      if(!this.started)return 'Check both relay cases and ask June to identify the live call first.';
      m.anchor=this.ledge.clone().add(new T.Vector3(0,1.45,-.15));
      return 'Service ring attached. Pull onto the landing and step inside the watch room.';
    }});
    this.ring=ring.position;
    for(const z of [-25,-19,-9,-3,3,9,15]){
      const y=z<-13?T.MathUtils.lerp(this.entry.y,deck,(z+27)/14):deck;
      m.staticBox([.11,1.15,.11],[x+.94,y+.50,z],0x54473b);
      pipeline.place(models.lantern,{position:[x+.94,y+1.08,z],groundY:y+1.08,scale:.65});
    }
    const angle=bag.records.has(open)?0:-1.05;
    const root=new T.Group();
    for(let z=-1.9;z<2;z+=.24)part(root,[1.62,.14,.225],[0,0,z],0x806c4c,.018);
    for(const side of [-.66,.66])part(root,[.12,.16,4],[side,-.11,0],0x3c4945,.015);
    const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle);
    const pivot=new T.Vector3(x,deck,hingeZ);
    const center=new T.Vector3(0,0,2).applyQuaternion(rotation).add(pivot);
    const body=m.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...center.toArray()).setRotation(rotation).setCcdEnabled(true));
    this.bridgeBody=body;this.bridge=root;
    body.setLinearDamping(1);body.setAngularDamping(3);
    m.world.createCollider(R.ColliderDesc.cuboid(.82,.10,2).setDensity(2.5).setFriction(.92),body);
    root.position.copy(center);root.quaternion.copy(rotation);scene.add(root);
    const fixed=m.world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(...pivot.toArray()));
    this.joint=m.world.createImpulseJoint(R.JointData.revolute({x:0,y:0,z:0},{x:0,y:0,z:-2},{x:1,y:0,z:0}),fixed,body,true);
    this.joint.setLimits(-1.10,.015);
    this.joint.configureMotorPosition(angle,4000,360);
    this.winch=station(m,0,new T.Vector3(x-.18,deck+.08,-14),
      'Crank the flood-watch bridge winch',()=>this.crank(),{color:0x9b703e}).point;
    const rampTop=T.MathUtils.lerp(this.entry.y,deck,13/14);
    const standBottom=deck+.025;
    m.staticBox([.38,standBottom-rampTop,.34],
      [this.winch.x,(standBottom+rampTop)/2,-14],0x5d5040);
    part(scene,[.08,.30,.07],[this.winch.x-.25,this.winch.y+.15,this.winch.z],0xc0a064,.012);
    this.table=m.staticBox([.95,.10,.58],[25,deck+.78,-5.75],0x70533a);
    for(const dx of [-.34,.34])for(const dz of [-.17,.17]){
      m.staticBox([.07,.70,.07],[25+dx,deck+.38,-5.75+dz],0x56483a);
    }
    this.logPoint=new T.Vector3(25,deck+.84,-5.75);
    this.log=pipeline.place(models.watchLog,{position:this.logPoint.toArray(),groundY:this.logPoint.y});
    const logSensor=m.world.createCollider(R.ColliderDesc.ball(.23).setTranslation(25,deck+.94,-5.75)
      .setSensor(true).setCollisionGroups((128<<16)|2));
    m.tag(logSensor,{name:'Recover the flood-watch log',action:()=>this.recover()});
    this.log.visible=!bag.records.has(recovered);
    this.cable=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x,deck+1.1,-13.7),center]),
      new T.LineBasicMaterial({color:0xb3a78b}));
    scene.add(this.cable);
  }

  get started(){return this.bag.records.has(lead);}

  brief(){
    if(!this.bag.records.has('distress-resolved')||this.started)return '';
    this.bag.record(lead,'The live call came from Flood Watch Three',
      'June identified the two-pulse signal as Flood Watch Three. The two relay samples place the live crew above the east bank. Reach the raised watch station by its bridge winch or service ring.');
    return 'June marks the two relay bearings. “Flood Watch Three. Their station is above the east bank. Take the raised footpath from the southern approach. Crank the bridge down, or hook the brass service ring. Bring back the last watch log.”';
  }

  crank(){
    if(!this.started)return 'June can identify the crew after you compare both relay samples.';
    if(this.bag.records.has(open))return 'The bridge is locked level. The raised footpath stays above the creek.';
    this.lowering=!this.lowering;
    this.joint.configureMotorPosition(this.lowering?0:this.angle(),4000,360);
    this.bridgeBody.wakeUp();
    return this.lowering?'The winch feeds out cable. Wait for the bridge to settle level.':'The winch brake holds the bridge. Crank again to continue.';
  }

  angle(){
    const q=this.bridgeBody.rotation();
    return new T.Euler().setFromQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w),'XYZ').x;
  }

  recover(){
    if(!this.started)return 'Ask June to identify the moving distress call first.';
    const p=this.mechanics.walker.current;
    if(p.distanceTo(this.logPoint)>3.2)return 'Climb onto the landing and step inside to reach the log.';
    if(this.bag.records.has(recovered))return 'The last watch log is in your Field Bag.';
    this.bag.record(recovered,'Flood Watch Three’s last log',
      'The crew answered two pulses from the east station at nine. Their entry says relief porch, high bank. The low house was assigned a separate key check. The last call sign was Watch Three.');
    this.log.visible=false;
    return 'The log reads “Watch Three. Relief porch answered. Low-house key check outstanding.” Bring it to June and compare the two entries.';
  }

  compare(){
    if(!this.bag.records.has(recovered)||!this.bag.records.has('flood-house-filed'))return '';
    if(this.bag.records.has(watchCompared))return '';
    this.bag.record(watchCompared,'Watch Three corroborated the corrected ledger',
      'The watch log independently separates the high-bank relief porch from the low-house key check. June’s corrected ledger agrees. The two-pulse crew is accounted for, while the copied west-bank voice remains unexplained.');
    return 'June lays the watch log beside the corrected ledger. “Two places, two checks. This is the crew that really answered. I’ll give the ranger their call sign and send Cricket a copy.”';
  }

  aftermath(){
    if(!this.bag.records.has(watchCompared))return '';
    if(this.ending()==='hold')return ' “Watch Three, high-bank porch.” The ranger reads the recovered call sign before the far-bank check-in.';
    if(this.ending()==='seal'){
      if(!this.bag.records.has('watch-log-family-copy'))this.bag.record('watch-log-family-copy',
        'Cricket’s watch log copy','The family received a copy of Watch Three’s final entry, preserving the low-house errand and the crew’s last reply.');
      return ' Cricket’s copy includes Watch Three’s last reply and the separate low-house key check.';
    }
    return '';
  }

  tick(){
    const body=this.bridgeBody;
    this.bridge.position.copy(body.translation());
    this.bridge.quaternion.copy(body.rotation());
    const end=new T.Vector3(0,0,1.9).applyQuaternion(this.bridge.quaternion).add(this.bridge.position);
    this.cable.geometry.attributes.position.setXYZ(1,end.x,end.y+.1,end.z);
    this.cable.geometry.attributes.position.needsUpdate=true;
    if(this.lowering&&Math.abs(this.angle())<.025&&Math.abs(body.angvel().x)<.12){
      this.lowering=false;
      this.joint.configureMotorPosition(0,4000,360);
      if(!this.bag.records.has(open)){
        this.bag.record(open,'Flood-watch bridge lowered',
          'The winch lowered and held the footbridge level. The marked raised footpath connects the banks above the water.');
        this.notice('The bridge settles against its stops. The raised crossing is open.');
      }
    }
  }

  objective(){
    if(!this.started||this.mechanics.area!==0||this.bag.records.has(watchCompared))return null;
    if(this.bag.records.has(recovered))return this.bag.records.has('flood-house-filed')?
      {text:'Flood Watch Three · Compare the watch log with June’s corrected ledger',target:this.diner}:
      {text:'Flood Watch Three · Ask the dry-house resident about the low-house key',target:this.resident};
    return {text:'Flood Watch Three · Lower the bridge or grapple the service landing',target:this.bag.records.has(open)?this.logPoint:this.winch};
  }
}
