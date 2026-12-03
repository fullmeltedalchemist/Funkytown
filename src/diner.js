import {diner,height} from './terrain.js';
import {person} from './rescue.js';
import * as T from 'three';
import R from 'rapier';
import {stewName,stewShared} from './field-stew.js';
import {part} from './mechanics.js';
import {relayRecording,relayComparison} from './storehouse-relay.js';
import {dispatchLog,dispatchReceipt} from './archive-window.js';
import {recoveryNote,identifiedNote} from './wagon-recovery.js';

export class Diner {
  constructor(mechanics,chapters,bag,pipeline,models){
    Object.assign(this,{chapters,bag});
    const {x,z}=diner;
    const floor=diner.y+.15;
    const box=(size,dx,y,dz,color)=>mechanics.staticBox(size,[x+dx,floor+y,z+dz],color);
    const cream=0xe3cfab, red=0x944936, wood=0x5f4334;
    box([6.6,.24,5.8],0,-.12,0,wood);
    for(const dx of [-2.93,2.93])for(const dz of [-2.54,2.54]){
      const foot=height(x+dx,z+dz)-.055;
      const depth=floor-.19-foot;
      if(depth>.01)box([.32,depth,.32],dx,foot-floor+depth/2,dz,0x71655a);
    }
    const apron=height(x,z+3.15);
    const stepHeight=floor-apron;
    if(stepHeight>.06){
      box([2.2,stepHeight*.55,.65],0,-stepHeight*.725,3.15,wood);
    }
    box([6.6,2.75,.19],0,1.375,-2.81,cream);
    for(const side of [-1,1]){
      box([.19,2.75,5.6],side*3.2,1.375,0,cream);
      box([2.35,1.08,.19],side*2.12,.54,2.81,red);
      box([.25,1.67,.19],side*1.07,1.915,2.81,cream);
      box([1.3,.15,1.7],side*2.08,.75,.45,wood);
      for(const dz of [-.63,.63]){
        box([.11,.675,.11],side*2.08,.3375,.45+dz,wood);
      }
      box([1.3,.45,.46],side*2.08,.225,-.73,red);
      box([1.3,.45,.46],side*2.08,.225,1.63,red);
    }
    box([6.85,.22,6.3],0,2.86,0,red);
    box([6.55,.52,.2],0,2.49,2.81,cream);
    box([3.8,.96,.68],0,.48,-1.94,red);
    const counter=box([3.95,.1,.8],0,1.01,-1.94,cream);
    this.counterPoint=counter.visual.position;
    const radio=pipeline.prepare(models.receiver,{scale:.69,position:[x+.82,floor+1.06,z-1.95],groundY:floor+1.06});
    const owner=person(0x806347).root;
    owner.position.set(x-.65,floor,z-2.46);
    const scene=mechanics.scenes[0];
    scene.add(radio,owner);
    const tiles=new T.InstancedMesh(new T.BoxGeometry(.395,.008,.395),
      new T.MeshStandardMaterial({roughness:.81}),16*14);
    const tile=new T.Matrix4();
    for(let row=0;row<14;row++)for(let col=0;col<16;col++){
      const i=row*16+col;
      tiles.setMatrixAt(i,tile.makeTranslation(x+(col-7.5)*.4,floor+.004,z+(row-6.5)*.4));
      tiles.setColorAt(i,new T.Color((row+col)%2?0xc9b997:0x706c60));
    }
    tiles.receiveShadow=true;
    scene.add(tiles);
    const placeMug=(dx,y,dz,yaw)=>pipeline.place(models.dinerMug,{
      position:[x+dx,floor+y,z+dz],groundY:floor+y,yaw});
    for(const [dx,y,dz,yaw] of [[-2.3,.88,.1,.4],[-1.89,.88,.75,2.8],[.33,1.06,-1.83,1.1],[-.17,1.06,-1.91,3.3]]){
      placeMug(dx,y,dz,yaw);
    }
    for(const shelfY of [1.33,1.75]){
      box([2.8,.07,.38],0,shelfY,-2.65,wood);
      for(const dx of [-1.05,1.05]){
        const brace=part(scene,[.09,.27,.065],[x+dx,floor+shelfY-.10,z-2.59],wood,.01);
        brace.rotation.x=-.58;
      }
      for(const dx of [-1.17,-.71,-.25,.21,.67,1.13])placeMug(dx,shelfY+.035,-2.55,dx+.6);
    }
    const urn=new T.Mesh(new T.CylinderGeometry(.152,.17,.42,20),
      new T.MeshStandardMaterial({color:0x777f7b,metalness:.65,roughness:.4}));
    urn.position.set(x-1.36,floor+1.27,z-2.05);urn.castShadow=true;scene.add(urn);
    part(scene,[.08,.047,.115],[x-1.36,floor+1.15,z-1.86],0x414e49,.014);
    const coffee=box([.23,.055,.18],-1.36,1.088,-1.82,0x59685f);
    mechanics.tag(coffee.collider,{name:'Ask June about the coffee urn',action:()=>{
      if(chapters.ending==='hold')return 'June keeps a fresh pot ready for the bank watch. “I pour two thermoses before every check-in.”';
      if(chapters.ending==='seal')return '“I shut the urn off at nine now. If Cricket comes by, I’ll make another pot.”';
      if(bag.records.has(relayRecording))return '“Ed came in after the Tower Two call. He held that cup with both hands and still couldn’t keep it still.”';
      return '“Cal always paid for the late pot. He said the crew on the far bank would smell it before they saw our lights.”';
    }});
    mechanics.tag(counter.collider,{
      name:'Talk to June at the diner counter',
      action:()=>this.counterStory(),
      acceptName:'Show June the mill time slip',
      accept:item=>{
        if(!item.millSlip)return 'June sets a hand on the counter. “I can read the mill’s time slip if you bring it by.”';
        mechanics.remove(item);
        bag.record('mill-slip-identified','June identified the mill time slip',
          'The alarm time was stamped after Cal’s coffee was marked paid. June’s ledger counted a prepaid pot. Inez’s far-bank account still stands.');
        return 'June runs a finger over the stamp. “I wrote PAID when he left money for the whole shift. That entry tells us when he paid, not when he got home.”';
      }
    });
    const ledger=box([.32,.05,.25],-1.15,1.085,-1.77,0x83613d);
    mechanics.tag(ledger.collider,{name:'Compare Ed’s dispatch slip with June’s ledger',action:()=>{
      if(bag.records.has(dispatchLog)&&bag.records.has(relayRecording)){
        if(bag.records.has(relayComparison))return 'June has filed the Tower Two transcript next to Mercer’s signed order.';
        bag.record(relayComparison,'The signature and the relay',
          'June matched Tower Two’s timestamp to Mercer’s signed dispatch. The relay said the order came from the bridge crew, while Mercer’s handwritten exception authorized the trip. The operator repeated a different attribution.');
        return 'June compares the times. “That’s Tower Two. They called it bridge instructions on the air. Mercer signed the exception himself.”';
      }
      if(bag.records.has(dispatchLog)&&bag.records.has(recoveryNote)){
        if(!bag.records.has('june-dispatch-comparison')){
          bag.record('june-dispatch-comparison','June compared Mercer’s order with Ed’s slip',
            'The two records agree on the second bell. Mercer ordered the cut closed first, then sent Ed through it after an unlogged wagon. Ed found only his own tire tracks.');
          return 'June lines up the times. “I rang once to clear the road. Mercer sent Ed back through it on the second bell. He knew what he was asking.”';
        }
        return 'June has pinned the signed order and Ed’s callout side by side.';
      }
      if(bag.records.has(dispatchReceipt)&&bag.records.has(recoveryNote)){
        return 'June holds the receipt beside Ed’s slip. “Same dispatch number. Without the signature page, I can’t tell who ordered him in.”';
      }
      if(bag.records.has(identifiedNote))return 'June has penciled “road crew” beside the second bell so the next shift can tell the calls apart.';
      if(!bag.records.has(recoveryNote))return 'June’s ledger lists the coffee and sandwiches she sent out to the road crews.';
      bag.record(identifiedNote,'June confirmed Ed’s callout',
        'The town bell called out the road crew after the evacuation. Ed saw a wagon’s lanterns in the cut but found no tire ruts. June marked the two calls separately in her ledger.');
      return 'June folds the slip beside the ledger. “Ed went out on the second bell. He told me he followed two wagon lamps into the cut. Come morning, his own tracks were the only ones in the mud.”';
    }});
    const booth=box([1.26,.055,.86],-2.08,.85,.45,0xe5ba7d);
    this.installBoothCloth(mechanics,booth.visual.position);
    const serving=box([.42,.042,.29],.8,1.08,-1.77,0x75867c);
    mechanics.tag(serving.collider,{name:'Share a hot plate with June',action:()=>{
      if(bag.records.get('camp-meal')?.name===stewName){
        if(bag.records.has(stewShared))return 'June has stew on the stove for the crew. Keep this pot for the trail.';
        bag.forget('camp-meal');
        bag.record(stewShared,'June’s creek stew recipe',
          'June split your stew between the bank crews. Her trick of adding the corn near the end extends the stamina benefit when you eat creek stew.','Keepsakes');
        return 'June fills two thermoses. “Cal sent one to each bank, even when the radio said nobody was on the far side. Add your corn last next time. It’ll keep you going longer.”';
      }
      if(bag.records.has('diner-hot-plate'))return 'June has already taken a plate to the relief crew.';
      if(!bag.records.has('camp-meal'))return 'Bring a meal from the camp skillet to share with the relief crew.';
      bag.forget('camp-meal');
      bag.record('diner-hot-plate','A plate for the relief crew',
        'June took your hot plate to the crew and put your name next to Cal’s on her kitchen chalkboard.','Keepsakes');
      return 'June sets a lid over the plate. “Cal used to leave a second one for the late shift. They’ll be glad you remembered.”';
    }});
    this.booth=booth.visual.position;
    mechanics.tag(booth.collider,{name:'Check Cal’s booth at the diner',action:()=>this.boothStory()});
  }

  installBoothCloth(mechanics,center){
    const geometry=new T.PlaneGeometry(.84,.60,14,14).rotateX(-Math.PI/2);
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),overhang=Math.max(0,(x-.30)/.12);
      pos.setXYZ(i,Math.min(x,.34),-.17*overhang, pos.getZ(i));
    }
    geometry.computeVertexNormals();
    const runner=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x87473d,roughness:1,side:T.DoubleSide}));
    runner.position.copy(center).add(new T.Vector3(.32,.032,0));
    runner.frustumCulled=false;
    runner.receiveShadow=true;
    mechanics.scenes[0].add(runner);
    this.cloth={geometry,base:pos.array.slice(),displacement:0,velocity:0};
    const edge=runner.position.clone().add(new T.Vector3(.32,-.11,0));
    const sensor=mechanics.world.createCollider(R.ColliderDesc.ball(.10)
      .setTranslation(...edge.toArray()).setSensor(true).setCollisionGroups((128<<16)|2));
    mechanics.tag(sensor,{name:'Flick the edge of the diner runner',action:()=>{
      this.cloth.velocity=.75;
      return 'The runner lifts at the edge and settles against the table.';
    }});
  }

  tick(dt){
    const cloth=this.cloth;
    const pos=cloth.geometry.attributes.position;
    if(Math.abs(cloth.velocity)<.001&&Math.abs(cloth.displacement)<.001){
      if(!cloth.velocity&&!cloth.displacement)return;
      cloth.velocity=cloth.displacement=0;
      pos.array.set(cloth.base);
      pos.needsUpdate=true;
      cloth.geometry.computeVertexNormals();
      return;
    }
    cloth.velocity+=(-cloth.displacement*43-cloth.velocity*6)*dt;
    cloth.displacement+=cloth.velocity*dt;
    for(let i=0;i<pos.count;i++){
      const x=cloth.base[i*3],y=cloth.base[i*3+1],z=cloth.base[i*3+2];
      const weight=x>.30?Math.min(1,-y/.17):0;
      pos.setXYZ(i,x+cloth.displacement*weight,y+Math.abs(cloth.displacement)*weight*.53,z);
    }
    pos.needsUpdate=true;
    cloth.geometry.computeVertexNormals();
  }

  counterStory(){
    const distress=this.distressWitness?.();
    if(distress)return distress;
    const watchReport=this.watchReport?.();
    if(watchReport)return watchReport;
    const floodReport=this.floodReport?.(this.chapters.ending);
    if(floodReport)return floodReport;
    if(!this.chapters.ending){
      if(this.bag.records.has('extraction-return'))return 'June sets out two cups. “He remembered how I used to burn the first pot. If he wants to tell us more, we can listen over coffee.”';
      if(this.bag.records.has('mill-slip-identified'))return 'June folds the slip into her ledger. “Inez and I were both telling the truth. I just remembered the wrong part of the night.”';
      if(this.bag.records.has('founders-original-tape')){
        this.bag.record('diner-night-shift','June’s coffee ledger',
          'June served the man who came back after the evacuation. He ordered his coffee exactly the way Cal did. She cannot say which man was speaking from the far bank.');
        return 'June opens the old coffee ledger. “The man who came back ordered Cal’s coffee exactly right. Same cracked cup, same spoon. Hearing two voices on that tape changes what I thought I knew.”';
      }
      return 'June checks the radio by the till. “I ran the night shift when the creek came up. Cal said to leave the lights on so the rescue crew could see us. He never asked me to put his coffee on the tab. I did anyway.”';
    }
    if(this.chapters.ending==='seal')return 'The radio gives the regular weather report. “First night in years it hasn’t called out a second temperature. I can hear the fridge again.”';
    return 'June turns down the radio. “The ranger calls a roll every hour. We write the replies on paper so the next shift knows who’s still out there.”';
  }

  boothStory(){
    const ending=this.chapters.ending;
    if(!ending)return 'Two initials are scratched into the table. Cal used to sit here after the night shift and draw the crossing on a napkin for Cricket.';
    const returned=this.bag.records.has('extraction-return');
    const message=ending==='seal'?
      returned?'Cricket left a note beside two empty mugs. “He showed me how he drew the crossing. Same little bend by the mill. We’re coming back Saturday.”':
        'Cal’s sister left his mug upside down. Her note thanks the crew and asks that Cal’s name stay on the evacuation ledger.':
      returned?'Cal’s crossing sketch is pinned to the booth. Cricket marked the lights that got him home. The ranger added a call sign for the next search.':
        'The booth holds a thermos and a fresh search roster. Cricket has penciled Cal’s name at the top, right beside the time of the next radio check.';
    this.bag.record(returned?'diner-return':'diner-watch','Cal’s diner booth',message,'Keepsakes');
    return message;
  }

  objective(){
    if(!this.chapters.ending||this.chapters.story.area!==0)return null;
    const key=this.bag.records.has('extraction-return')?'diner-return':'diner-watch';
    if(this.bag.records.has(key))return null;
    return {text:'Epilogue · Check Cal’s booth at the diner',target:this.booth};
  }
}
