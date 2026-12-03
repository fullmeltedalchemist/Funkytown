import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {readFile} from 'node:fs/promises';

const dependencies=new Map([
  ['three',new URL('../vendor/three.module.js',import.meta.url).href],
  ['rapier',new URL('../vendor/rapier.mjs',import.meta.url).href]
]);
registerHooks({
  resolve(name,context,next){
    const url=dependencies.get(name)??(name.startsWith('three/addons/')
      ?new URL('../vendor/addons/'+name.slice('three/addons/'.length),import.meta.url).href:null);
    return url?{url,shortCircuit:true}:next(name,context);
  }
});
const {BaitWatch,ReelEdit,MailRoute}=await import('../src/finale.js');
const T=await import('three');
const {default:R}=await import('rapier');

test('reel editor rejects a bad cut and accepts the repaired splice',()=>{
  const edit=new ReelEdit();
  edit.cut();
  assert.match(edit.review(),/intact/);
  edit.undo();
  edit.step(1);
  edit.step(1);
  edit.cut();
  edit.step(1);
  edit.step(1);
  edit.cut();
  assert.equal(edit.review(),'');
});

test('bait camera requires tracks and distinguishes both timed outcomes',()=>{
  const watch=new BaitWatch();
  assert.equal(watch.aim('bank'),false);
  watch.baited=true;
  watch.tracked=true;
  watch.aim('crate');
  watch.tick(5);
  assert.equal(watch.sighting,'');
  watch.tick(1);
  assert.equal(watch.sighting,'thief');
  watch.aim('bank');
  watch.tick(11);
  assert.equal(watch.sighting,'');
  watch.tick(1);
  assert.equal(watch.sighting,'echo');
});

function element(){
  return {
    children:[],dataset:{},
    setAttribute(){},
    append(...nodes){this.children.push(...nodes);},
    querySelectorAll(){return this.children.filter(node=>'choice' in node.dataset);}
  };
}

await R.init({});
for(const flooded of [false,true]){
  test(flooded?'flood mail route awards Cal’s letter':'normal mail route accepts the neighbor clue',t=>{
    let dialog;
    const storage=new Map();
    const previousStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
      getItem:key=>storage.get(key)??null,
      setItem:(key,value)=>storage.set(key,value)
    }});
    t.after(()=>{
      if(previousStorage)Object.defineProperty(globalThis,'localStorage',previousStorage);
      else delete globalThis.localStorage;
    });
    globalThis.document={body:element(),createElement:()=>({...element(),showModal(){dialog=this;}})};
    t.after(()=>{delete globalThis.document;});
    const world=new R.World({x:0,y:-9.81,z:0});
    t.after(()=>world.free());
    const records=new Map(),actions=new Map();
    const bag={records,record:(id,name)=>records.set(id,name),forget:id=>records.delete(id)};
    const mechanics={world,scenes:[new T.Scene()],tag:(_,tag)=>actions.set(tag.name,tag.action)};
    const finale={flood:0};
    new MailRoute(mechanics,bag,{prepare:()=>new T.Group()},{receiver:{}},finale);
    const use=name=>actions.get(name)();
    const sort=index=>{
      use('Sort the outbound mail');
      dialog.querySelectorAll()[index].onclick();
    };
    sort(1);
    assert(!records.has('mail'));
    sort(0);
    assert.match(use('Deliver Vale House letter'),/Letter delivered/);
    sort(1);
    if(flooded){
      finale.flood=1;
      assert.match(use('Deliver to the caretaker'),/emergency mail drop/);
      assert.match(use('Check the emergency mail drop'),/Flood route complete/);
    }else{
      assert.match(use('Deliver to the caretaker'),/forwarding slip/);
      use('Read the neighbor’s delivery note');
      assert.match(use('Deliver to the caretaker'),/Last Delivery complete/);
    }
    assert(records.has('cals-letter'));
    assert(!records.has('mail'));
    assert.match(use('Check the dispatch ledger'),/Route closed/);
  });
}

// Opt in with FUNKYTOWN_LIVE_URL to detect a stale or incomplete production upload.
const liveUrl=process.env.FUNKYTOWN_LIVE_URL;
if(liveUrl){
  test('live site serves the game files from this checkout',async()=>{
    const paths=['index.html','style.css','src/main.js','src/finale.js','src/rescue.js','src/gear.js',
      'src/chapters.js','src/salvage-street.js','src/extraction.js','src/field-props.js'];
    await Promise.all(paths.map(async path=>{
      const url=new URL(path,liveUrl.endsWith('/')?liveUrl:liveUrl+'/');
      const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
      assert.equal(response.status,200,path);
      const expected=await readFile(new URL('../'+path,import.meta.url),'utf8');
      assert.ok(await response.text()===expected,path+' differs from the checkout');
    }));
  });
}

test('creek line trips the clutch, strikes the low shelf and rewards a clean haul and ride',async()=>{
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
  const {RescueLine}=await import('../src/rigging.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  let completed=false,notice='';
  let position;
  const line=new RescueLine({world,tag(){},scenes:[new T.Scene()],walker:{ride:p=>{position=p.clone();}}},
    message=>{notice=message;},()=>true,()=>completed,()=>{completed=true;});
  const run=(x=0,jump=false)=>{
    for(let i=0;i<900&&line.active;i++)line.step({x,z:1,jump:jump&&i===0},1/60);
  };
  line.start();run(-1);
  assert.match(notice,/clutch/);
  line.start();run(0,true);
  assert.match(notice,/shelf/);
  line.start();run();
  assert.equal(completed,true);
  line.start();run();
  assert.equal(line.active,null);
  assert.equal(position.z,line.landing.z+1.3);
  world.free();
});

test('camp cooking allows a hot meal, a burnt batch, and drinking from a finite canteen',async()=>{
  const {CampLife}=await import('../src/camp-life.js');
  const records=new Map();
  const bag={records,record:(id)=>records.set(id,true),forget:id=>records.delete(id)};
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  const camp=new CampLife({world,tag(){},scenes:[new T.Scene()]},bag,()=>{});
  bag.record('camp-ingredients');
  assert.match(camp.cook(),/heat/);
  camp.tick(4);
  assert.match(camp.cook(),/simmering/);
  camp.tick(2);
  assert.match(camp.cook(),/Meal packed/);
  assert.match(camp.eat(),/eat/);
  assert.ok(camp.energy>0);
  bag.record('camp-ingredients');
  camp.cook();
  camp.tick(13);
  assert.match(camp.cook(),/burned/);
  assert.equal(records.has('camp-meal'),false);
  camp.water=1;
  assert.match(camp.drink(),/You drink/);
  assert.match(camp.drink(),/empty/);
  world.free();
});

test('chapter route resets a wrong gauge order and persists each arch ending',async()=>{
  const {Chapters}=await import('../src/chapters.js');
  const {Rescue}=await import('../src/rescue.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const storage=new Map();
  globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
  for(const ending of ['seal','hold']){
    storage.clear();
    const world=new R.World({x:0,y:-9.81,z:0});
    const scenes=[new T.Scene(),new T.Scene()];
    const walker=new Walker(world,[0,2,0]);
    const mechanics=new Mechanics(world,walker,...scenes);
    const tags=mechanics.fixed;
    const camera=new T.PerspectiveCamera();
    function shootAt(point){
      camera.position.copy(point).add(new T.Vector3(0,0,1.2));
      camera.lookAt(point);camera.updateMatrixWorld(true);
      world.step(mechanics.events);
      mechanics.fire(camera);
      for(let i=0;i<14;i++){
        mechanics.before(camera,{x:0,z:0},{actions:new Set()});
        world.step(mechanics.events);
        mechanics.after();
      }
    }
    const story={area:0,state:4,gates:[new T.Vector3(),new T.Vector3()]};
    const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
    storage.set('bellwether-rescue-v1','4');
    const rescue=new Rescue(mechanics,story,bag,()=>{});
    const finale={choice:'public',rescue};
    const chapter=new Chapters(mechanics,story,finale,bag,()=>{});
    const interact=(name)=>[...tags.values()].find(action=>action.name===name).action();
    assert.match(interact('Read the emergency dispatch ledger'),/Shoot blue/);
    const shootGauge=index=>shootAt(chapter.gauges[index].point);
    shootGauge(1);
    assert.equal(chapter.pulses,1);
    assert.ok(chapter.gauges[1].visual.material.emissiveIntensity>1);
    shootGauge(2);
    assert.equal(chapter.pulses,0);
    assert.ok(chapter.gauges[1].visual.material.emissiveIntensity<.2);
    shootGauge(1);shootGauge(0);shootGauge(2);
    assert.equal(chapter.stage,2);
    interact('Read the exposed route marker');
    assert.match(interact('Recover Mom’s original recording'),/Grapple/);
    mechanics.changeArea(1);
    camera.position.copy(chapter.echoRing).add(new T.Vector3(0,-1.5,3));
    camera.lookAt(chapter.echoRing);camera.updateMatrixWorld(true);
    assert.match(mechanics.grapple(camera),/latch swings open/);
    interact('Recover Mom’s original recording');
    mechanics.changeArea(0);
    const archChoice=ending==='seal'?'Seal the arch':'Keep the arch open for a rescue';
    assert.match(interact(archChoice),/File the original evacuation tape/);
    assert.equal(chapter.stage,4);
    {
      records.set('founders-original-tape',true);
      chapter.tick();
      assert.match(interact(archChoice),/Hear the ranger/);
      assert.match(chapter.objective().text,/Ask the ranger/);
      assert.match(interact('Speak to the ranger'),/other Cal/);
      assert.match(chapter.objective().text,/Hear Cal’s family/);
      assert.match(interact('Hear Cal’s family out'),/Cricket/);
      assert.ok(records.has('extraction-ranger')&&records.has('extraction-family'));
    }
    interact(archChoice);
    assert.equal(story.archSealed,ending==='seal');
    assert.match(interact('Hear Cal’s family out'),ending==='seal'?/wish we could have brought him home/:/ranger has a line/);
    records.set('extraction-return',true);
    assert.match(interact('Hear Cal’s family out'),ending==='seal'?/good mugs/:/porch light/);
    assert.equal(new Chapters(mechanics,story,finale,bag,()=>{}).ending,ending);
    world.free();
  }
});

test('field prop GLBs load and real impacts shatter a jug and detonate a fuel can',async()=>{
  const {AssetPipeline}=await import('../src/assets.js');
  const {FieldProps}=await import('../src/field-props.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  const scene=new T.Scene(),realm=new T.Scene();
  const walker=new Walker(world,[0,1,8]);
  const mechanics=new Mechanics(world,walker,scene,realm);
  const pipeline=new AssetPipeline(scene,world);
  async function model(path){
    const bytes=await readFile(new URL('../assets/'+path,import.meta.url));
    const gltf=await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    return gltf.scene;
  }
  const models={waterJug:await model('pump-water-jug.glb'),fuelCan:await model('creek-fuel-can.glb'),
    transferPump:await model('creek-transfer-pump.glb')};
  const sensor=world.createCollider(R.ColliderDesc.ball(.4).setSensor(true).setTranslation(0,1,10));
  mechanics.tag(sensor,{});
  const records=new Map();
  const bag={records,record:id=>records.set(id,true)};
  const sounds=[];
  const props=new FieldProps(mechanics,pipeline,models,{rangerSensor:sensor,story:{state:4}},bag,()=>{},event=>sounds.push(event));
  for(const site of props.sites){
    const bounds=new T.Box3().setFromObject(site.item.visual);
    assert.ok(Math.abs(bounds.min.y-site.top-.004)<.0001);
  }
  mechanics.staticBox([20,.2,20],[0,-.1,0],0x555555);
  const frame=()=>{
    mechanics.before(camera,{},{actions:new Set()});
    world.step(mechanics.events);
    mechanics.after();
    props.tick(STEP);
  };
  const camera=new T.PerspectiveCamera();
  camera.position.set(0,.4,2);
  camera.lookAt(0,.4,0);
  camera.updateMatrixWorld(true);
  const jug={type:'water',x:0,top:0,z:0};
  props.stock(jug);
  world.step(mechanics.events);
  mechanics.fire(camera);
  for(let i=0;i<15;i++)frame();
  assert.ok(sounds.includes('glass'));
  assert.ok(mechanics.drops.length>0);
  assert.ok(!mechanics.items.has(jug.item.collider.handle));

  const thrown={type:'water',x:4,top:.65,z:0};
  props.stock(thrown);
  mechanics.grab(thrown.item);
  mechanics.release(new T.Vector3(0,-8,0));
  for(let i=0;i<15;i++)frame();
  assert.ok(!mechanics.items.has(thrown.item.collider.handle));

  const fuel={type:'fuel',x:2,top:0,z:0};
  props.stock(fuel);
  camera.position.x=2;
  camera.lookAt(2,.4,0);
  camera.updateMatrixWorld(true);
  for(let i=0;i<15;i++)frame();
  mechanics.fire(camera);
  for(let i=0;i<15;i++)frame();
  assert.ok(sounds.includes('blast'));
  assert.ok(!mechanics.items.has(fuel.item.collider.handle));

  const delivery={type:'water',x:7,top:0,z:0};
  props.stock(delivery);
  mechanics.grab(delivery.item);
  assert.match(mechanics.fixed.get(sensor.handle).accept(delivery.item),/Thanks/);
  assert.ok(records.has('pump-water-delivery'));
  assert.equal(mechanics.carried,null);

  const pump=[...mechanics.fixed.values()].find(tag=>tag.name==='Listen at the creek pump');
  const relay=[...mechanics.fixed.values()].find(tag=>tag.name==='Inspect the silent relay by the ford');
  assert.match(relay.action(),/cold/);
  const deliveryFuel={type:'fuel',x:7,top:0,z:0};
  props.stock(deliveryFuel);
  mechanics.grab(deliveryFuel.item);
  assert.match(pump.accept(deliveryFuel.item),/delivered/);
  assert.match(pump.action(),/motor starts/);
  props.tick(1.4);
  assert.deepEqual(sounds.slice(-2),['pump','echo']);
  assert.ok(props.objective());
  assert.match(relay.action(),/copied/);
  assert.ok(records.has('creek-pump-echo'));
  assert.equal(props.objective(),null);
  const full={type:'water',x:-9,top:-1.89,z:-3};
  const empty={type:'empty',x:-9,top:-1.89,z:-5};
  props.stock(full);props.stock(empty);
  let hiddenFill=false;
  empty.item.visual.traverse(node=>{
    if(node.isMesh&&node.material.name==='Creek water behind glass')hiddenFill=!node.visible;
  });
  assert.ok(hiddenFill);
  assert.ok(empty.item.body.mass()<full.item.body.mass());
  for(let i=0;i<150;i++)frame();
  assert.ok(empty.item.body.translation().y>full.item.body.translation().y+.065);
  assert.ok(empty.item.body.translation().x>-8.2);
  const droplets=mechanics.drops.length;
  mechanics.fracture(empty.item);
  assert.equal(mechanics.drops.length,droplets);
  world.free();
});

test('submerged street warns once, recovers stranded players, and saves salvage rewards',async()=>{
  const {SalvageClock,SalvageStreet}=await import('../src/salvage-street.js');
  const {basin,height}=await import('../src/terrain.js');
  const clock=new SalvageClock();
  clock.start();
  assert.equal(clock.advance(70),'bell');
  assert.equal(clock.advance(1),'');
  assert.equal(clock.advance(14),'flood');
  assert.equal(clock.advance(1),'');
  clock.start(true);
  assert.equal(clock.remaining,115);
  assert.ok(height(basin.x,13)<basin.water);
  assert.ok(height(basin.x,34)>basin.water);

  const removed=[],records=new Map(),site=Object.create(SalvageStreet.prototype);
  const location=new T.Vector3(basin.x,0,13);
  const walker={current:location,spawn:[1,1,1],teleport(position){this.current.set(...position);this.spawn=position;}};
  const mechanics={walker,area:0,items:new Map(),isCargo(){return false;},remove(item){removed.push(item);this.items.delete(item.collider.handle);}};
  Object.assign(site,{mechanics,clock,cargo:[],bag:{record:(id,name,result)=>records.set(id,{name,result})},notice(){}});
  const wet={collider:{handle:1},body:{translation:()=>location.clone()}};
  const dry={collider:{handle:2},body:{translation:()=>new T.Vector3(basin.x,1,34)},
    salvage:{id:'pump',name:'Pump',result:'Pump recovered'}};
  site.cargo.push(wet,dry);
  mechanics.items.set(1,wet);mechanics.items.set(2,dry);
  site.flood();
  assert.deepEqual(removed,[wet]);
  assert.equal(walker.current.z,32);
  assert.deepEqual(walker.spawn,[1,1,1]);
  assert.equal(site.deliver(dry),'Pump recovered');
  assert.equal(records.get('pond-pump').name,'Pump');
  assert.equal(clock.remaining,15);
});

test('wagon drives the actual basin ramp and turns in salvage through normal interactions',async t=>{
  const {AssetPipeline}=await import('../src/assets.js');
  const {SalvageStreet}=await import('../src/salvage-street.js');
  const {Mechanics,vec}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {basin,height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  const originalDocument=globalThis.document;
  globalThis.document={
    createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeRect(){}})}),
    createElementNS:()=>({addEventListener(){},removeEventListener(){}})
  };
  t.after(()=>{globalThis.document=originalDocument;});
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene();
  makeTerrain(scene,world,{floor:null,normal:null});
  const x=basin.x;
  const walker=new Walker(world,[x+2.8,height(x+2.8,33)+.9,33]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  const pipeline=new AssetPipeline(scene,world);
  const models={};
  for(const [key,path] of Object.entries({cabin:'ranger-cabin',pairedKitchen:'paired-kitchen',kitchenClock:'stopped-kitchen-clock',transferPump:'creek-transfer-pump',waterJug:'pump-water-jug',lantern:'camp-lantern'})){
    const bytes=await readFile(new URL('../assets/'+path+'.glb',import.meta.url));
    models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  }
  m.makeCar([x,height(x,33)+.74,33]);
  const records=new Map();
  const bag={records,record:(id,name,result)=>records.set(id,{name,result})};
  const chapters={stage:4};
  const mission=new SalvageStreet(m,pipeline,models,bag,chapters,{refill(){}},()=>{},()=>{});
  const camera=new T.PerspectiveCamera(),input={actions:new Set()};
  function frame(move={},yaw=0){
    const movement={x:0,z:0,...move};
    m.before(camera,movement,input);
    if(m.driving)world.step(m.events);
    else walker.step(movement,yaw,m.events);
    m.after();
    mission.tick(STEP);
  }
  function aim(position){
    camera.position.copy(walker.current);
    camera.position.y+=.58;
    camera.lookAt(position);
    camera.updateMatrixWorld(true);
  }
  function use(position){
    aim(position);
    return m.use(camera);
  }
  function walkTo(x,z){
    for(let i=0;i<400;i++){
      const dx=x-walker.current.x,dz=z-walker.current.z;
      if(Math.hypot(dx,dz)<.18)return;
      frame({z:Math.min(1,Math.hypot(dx,dz)*1.4)},Math.atan2(-dx,-dz));
    }
    assert.fail('Walking route blocked near '+walker.current.toArray()+' to '+[x,z]+' car '+JSON.stringify(m.car.body.translation())+' velocity '+JSON.stringify(m.car.body.linvel()));
  }
  function driveTo(z,direction){
    for(let i=0;i<1650;i++){
      if(direction*(m.car.body.translation().z-z)<.28)return;
      const car=m.car.body;
      const front=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion().copy(car.rotation()));
      const desiredX=T.MathUtils.clamp((x-car.translation().x)*.32,-.65,.65);
      const desiredYaw=Math.atan2(-desiredX*direction,1);
      const yaw=Math.atan2(-front.x,-front.z);
      const error=Math.atan2(Math.sin(desiredYaw-yaw),Math.cos(desiredYaw-yaw));
      frame({z:direction*.5,x:T.MathUtils.clamp(-direction*error*2,-1,1)});
    }
    assert.fail('Wagon route blocked near '+JSON.stringify(m.car.body.translation())+' velocity '+JSON.stringify(m.car.body.linvel()));
  }
  for(let i=0;i<35;i++)frame();
  assert.match(use(mission.control),/Drain open/);
  assert.match(use(vec(m.car.body.translation())),/Wagon controls/);
  driveTo(17,1);
  for(let i=0;i<70;i++)frame();
  assert.match(m.use(camera),/Exited wagon/);
  const pump=mission.cargo.find(item=>item.salvage.id==='pump');
  const pumpPosition=vec(pump.body.translation());
  const lowPark=vec(m.car.body.translation());
  walkTo(lowPark.x-2.15,lowPark.z+3.75);
  walkTo(lowPark.x+2.15,lowPark.z+3.75);
  walkTo(pumpPosition.x-.85,pumpPosition.z);
  assert.match(use(pumpPosition),/Carrying Transfer pump/);
  const car=vec(m.car.body.translation());
  walkTo(car.x+1.55,car.z+1.25);
  assert.match(use(car),/loaded on the wagon rack/);
  assert.match(m.toggleStrap(),/Cargo secured/);
  assert.equal(m.cargo,pump);
  walkTo(car.x+1.55,car.z-.4);
  assert.match(use(car),/Wagon controls/);
  driveTo(32,-1);
  for(let i=0;i<70;i++)frame();
  assert.match(m.use(camera),/Exited wagon/);
  const parked=vec(m.car.body.translation());
  walkTo(parked.x-1.55,parked.z+1.25);
  assert.match(use(parked),/Carrying Transfer pump/);
  walkTo(mission.drop.x+.9,mission.drop.z);
  assert.match(use(mission.drop),/extra thirty seconds/);
  assert.ok(records.has('pond-pump'));
  mission.tick(mission.clock.remaining+STEP);
  walkTo(parked.x-1.8,parked.z+4.4);
  walkTo(mission.control.x,mission.control.z+1.3);
  assert.match(use(mission.control),/Drain open/);
  assert.equal(mission.clock.remaining,115);
  const rail=[...m.fixed.values()].find(target=>target.name==='Listen at the roof service rail');
  assert.match(rail.action(),/Hook the service rail/);
  const originalPosition=walker.current.clone();
  walker.current.copy(mission.roofPerch).add(new T.Vector3(0,.9,0));
  assert.match(rail.action(),/Three knocks travel up the vent/);
  assert.match(records.get('flooded-knock').result,/roof service ledge/);
  walker.current.copy(originalPosition);
  records.delete('flooded-knock');
  const marker=mission.surveyMarker;
  marker.body.setTranslation(mission.soundingPlate.clone().add(new T.Vector3(0,0,-.9)),true);
  m.grab(marker);
  m.release(new T.Vector3(0,0,9));
  for(let i=0;i<16;i++)frame();
  assert.match(records.get('flooded-knock')?.result??'',/One thrown strike/);
  records.delete('flooded-knock');
  const clock=[...m.fixed.values()].find(target=>target.name==='Listen by the flooded kitchen clock');
  assert.match(clock.action(),/faint knock/);
  assert.equal(clock.contact().strength,.71);
  assert.ok(records.has('flooded-knock'));
  records.set('extraction-return',true);
  chapters.ending='seal';
  assert.match(clock.action(),/knocks have stopped/);
  assert.equal(clock.contact().strength,0);
  chapters.ending='hold';
  assert.match(clock.action(),/porch light/);
  const highPark=vec(m.car.body.translation());
  walkTo(highPark.x+1.7,highPark.z-.3);
  const hitBefore=use(highPark);
  assert.match(hitBefore,/Wagon controls/,JSON.stringify({highPark,now:m.car.body.translation(),walker:walker.current}));
  driveTo(17,1);
  mission.tick(mission.clock.remaining+STEP);
  assert.equal(m.car.body.translation().z,32);
  assert.equal(m.driving,true);
  assert.equal(mission.cargo.some(item=>m.items.has(item.collider.handle)),false);
  records.set('pond-records',true);
  records.set('pond-water',true);
  assert.match(mission.start(),/Listening run open/);
  assert.equal(mission.cargo.length,0);
  records.delete('extraction-return');
  chapters.ending='seal';
  assert.match(clock.action(),/knocks have stopped/);
  assert.equal(clock.contact().strength,0);
});

test('Second Address opens by three approaches and proves the slope with a simulated brass ball',async t=>{
  const {SecondAddress}=await import('../src/second-address.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {secondAddress,makeTerrain,height}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[25,secondAddress.y+1,30]);
  const mechanics=new Mechanics(world,walker,scene,new T.Scene());
  makeTerrain(scene,world,{floor:null,normal:null});
  const pipeline=new AssetPipeline(scene,world);
  const models={};
  for(const [key,filename] of Object.entries({cabin:'ranger-cabin',pairedKitchen:'paired-kitchen',echoSurveyTray:'echo-survey-tray',receiver:'field-receiver',kitchenClock:'stopped-kitchen-clock'})){
    const bytes=await readFile(new URL('../assets/'+filename+'.glb',import.meta.url));
    models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  }
  const records=new Map();
  const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
  const address=new SecondAddress(mechanics,pipeline,models,bag,()=>{});
  const target=name=>[...mechanics.fixed.values()].find(item=>item.name===name);
  const door=target('Ask to inspect the house as a utility worker');
  assert.match(door.action(),/ledger/);
  records.set('pond-records',true);
  assert.match(door.action(),/meter/);
  assert.equal(address.door.collider.isEnabled(),false);
  address.route=null;
  address.door.collider.setEnabled(true);
  const camera=new T.PerspectiveCamera();
  camera.position.set(secondAddress.x+1.36,secondAddress.y+1.5,secondAddress.z+6.7);
  camera.lookAt(secondAddress.x+1.36,secondAddress.y+2.74,secondAddress.z+4.56);
  camera.updateMatrixWorld(true);
  world.step(mechanics.events);
  assert.match(mechanics.grapple(camera),/releases/);
  assert.equal(address.route,'grapple latch');
  address.route=null;
  address.door.collider.setEnabled(true);
  walker.current.copy(address.mailbox).add(new T.Vector3(0,.9,0));
  assert.match(target('Talk to the resident at the mailbox').action(),/Follow/);
  for(let i=0;i<220;i++)address.tick(STEP);
  assert.equal(address.route,'followed resident');
  walker.teleport([secondAddress.x,height(secondAddress.x,secondAddress.z+5.5)+.9,secondAddress.z+5.5]);
  for(let i=0;i<110&&walker.current.z>secondAddress.z+1.2;i++){
    walker.step({x:0,z:1},0,mechanics.events);
  }
  assert.ok(walker.current.z<secondAddress.z+2.4,'the opened door must allow walking into the house '+walker.current.toArray());

  for(let i=0;i<110&&walker.current.z>secondAddress.z+.34;i++)walker.step({x:0,z:1},0,mechanics.events);
  const useFromPlayer=point=>{
    camera.position.copy(walker.current).add(new T.Vector3(0,.58,0));
    camera.lookAt(point);
    camera.updateMatrixWorld(true);
    return mechanics.use(camera);
  };
  assert.match(useFromPlayer(address.clockPoint),/alone/);
  const physicsUntil=phase=>{
    for(let i=0;i<360&&address.trial.phase!==phase;i++){
      world.step(mechanics.events);
      mechanics.after();
      address.tick(STEP);
    }
    assert.equal(address.trial.phase,phase);
  };
  assert.match(useFromPlayer(address.trayControl),/before/);
  physicsUntil('control-ready');
  assert.match(useFromPlayer(address.trayControl),/receiver/);
  physicsUntil('proved');
  assert.ok(records.has('echo-slope'));
  assert.equal(address.objective().target,address.drop);
  const post=address.drop;
  walker.teleport([post.x,height(post.x,post.z+1.6)+.9,post.z+1.6]);
  world.step(mechanics.events);
  assert.match(useFromPlayer(post),/signatures/);
  assert.equal(address.objective(),null);
  const chapters={ending:''};
  const reloaded=new SecondAddress(mechanics,pipeline,models,bag,()=>{},chapters);
  assert.equal(reloaded.route,'followed resident');
  assert.equal(reloaded.door.collider.isEnabled(),false);
  assert.equal(reloaded.objective(),null);
  assert.ok(records.has('second-address-filed'));

  records.delete('second-address-filed');
  reloaded.route='utility bluff';
  const resident=[...mechanics.fixed.values()].findLast(item=>item.name==='Talk to the resident at the mailbox');
  const finish=[...mechanics.fixed.values()].findLast(item=>item.name==='Compare the two addresses at the post office');
  assert.match(resident.action(),/Nobody sent a crew/);
  assert.match(reloaded.objective().text,/orchard turnout/);
  const wagonPosition=reloaded.escapeRoute[0].point.clone();
  mechanics.car={body:{translation:()=>wagonPosition}};
  reloaded.tick(STEP);
  assert.equal(reloaded.getaway.checkpoint,0,'walking through a checkpoint must not count');
  const getawayStart={x:25,z:29.5};
  mechanics.makeCar([getawayStart.x,height(getawayStart.x,getawayStart.z)+.75,getawayStart.z]);
  const getawayCar=mechanics.car.body;
  getawayCar.setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI*.53),true);
  mechanics.driving=true;
  walker.body.setEnabled(false);
  for(let i=0;i<1000&&reloaded.getaway;i++){
    const current=getawayCar.translation();
    const target=reloaded.escapeRoute[reloaded.getaway.checkpoint].point;
    const forward=new T.Vector3(0,0,-1).applyQuaternion(getawayCar.rotation());
    const yaw=Math.atan2(-forward.x,-forward.z);
    const desired=Math.atan2(current.x-target.x,current.z-target.z);
    const difference=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));
    mechanics.drive({x:T.MathUtils.clamp(-difference*2.8,-1,1),z:.44});
    world.step(mechanics.events);
    mechanics.after();
    reloaded.tick(STEP);
  }
  walker.body.setEnabled(true);
  assert.equal(reloaded.getaway,null,JSON.stringify(getawayCar.translation()));
  assert.ok(records.has('founders-depot'));
  assert.equal(reloaded.inspector.root.visible,false);
  assert.match(finish.action(),/Two signatures/);
  assert.ok(records.has('second-address-filed'));

  for(const key of ['second-address-filed','second-address-getaway','founders-depot'])records.delete(key);
  mechanics.driving=false;
  assert.match(resident.action(),/Nobody sent a crew/);
  reloaded.tick(46);
  assert.equal(reloaded.getaway,null);
  assert.equal(records.get('second-address-getaway').name,'Utility cover exposed');
  assert.equal(records.has('founders-depot'),false);
  assert.match(finish.action(),/Two signatures/);
  assert.ok(records.has('second-address-filed'),'failed getaway must preserve the post office handoff');
  records.set('flooded-knock',true);
  assert.match(resident.action(),/Three knocks was Cal’s signal/);
  assert.ok(records.has('resident-knock'));
  records.set('extraction-return',true);
  chapters.ending='seal';
  assert.match(resident.action(),/knocking stopped/);
  chapters.ending='hold';
  assert.match(resident.action(),/three beats/);

});

test('wildlife reacts to physical shots, meat cooks, flares expire, and straps hold cargo',async t=>{
  const {AssetPipeline}=await import('../src/assets.js');
  const {Wildlife}=await import('../src/wildlife.js');
  const {CampLife}=await import('../src/camp-life.js');
  const {checkLookoutSignal,fireFlare}=await import('../src/flare.js');
  const {FieldRecorder}=await import('../src/field-recorder.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene();
  const walker=new Walker(world,[0,1,0]);
  const mechanics=new Mechanics(world,walker,scene,new T.Scene());
  const pipeline=new AssetPipeline(scene,world);
  const model=async file=>{
    const bytes=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
    return (await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  };
  const [rabbit,flarePistol]=await Promise.all([model('ridge-cottontail'),model('field-flare-pistol')]);
  assert.ok(new T.Box3().setFromObject(flarePistol).getSize(new T.Vector3()).length()>.2);
  const records=new Map();
  const bag={records,record:(id,name)=>records.set(id,{name}),forget:id=>records.delete(id)};
  const wildlife=new Wildlife(mechanics,pipeline,rabbit,bag,()=>{});
  const camp=new CampLife(mechanics,bag,()=>{});
  const camera=new T.PerspectiveCamera();
  const frame=()=>{
    mechanics.before(camera,{x:0,z:0},{actions:new Set()});
    world.step(mechanics.events);
    mechanics.after();
  };
  function shoot(animal){
    const target=animal.home.clone().add(new T.Vector3(0,.23,0));
    camera.position.copy(target).add(new T.Vector3(0,0,2));
    camera.lookAt(target);camera.updateMatrixWorld(true);
    world.step(mechanics.events);
    mechanics.fire(camera);
    for(let i=0;i<18;i++)frame();
  }
  const animal=wildlife.animals[0];
  shoot(animal);
  assert.equal(animal.state,'down');
  assert.match(wildlife.use(animal),/Meat packed/);
  assert.match(camp.cook(),/heat/);
  camp.tick(6);
  camp.cook();
  assert.equal(records.get('camp-meal').name,'Roasted cottontail');
  camp.eat();
  assert.equal(camp.energy,165);
  const echo=wildlife.animals.at(-1);
  const subject=echo.home.clone().add(new T.Vector3(0,.23,0));
  camera.position.copy(subject).add(new T.Vector3(0,0,2));
  camera.lookAt(subject);camera.updateMatrixWorld(true);
  world.step(mechanics.events);
  assert.match(wildlife.photograph(camera),/photographed/);
  assert.ok(records.has('echo-cottontail-photo'));
  shoot(echo);
  assert.equal(echo.state,'gone');
  assert.ok(records.has('echo-cottontail'));
  assert.ok(!records.has('cottontail-meat'));

  camera.position.set(0,15,0);camera.lookAt(0,15,-2);camera.updateMatrixWorld(true);
  assert.ok(fireFlare(mechanics,camera));
  const flare=[...mechanics.items.values()].find(item=>item.name==='Burning signal flare');
  assert.ok(flare.body.linvel().z<0);
  assert.ok(flare.visual.children.some(node=>node.isPointLight));
  const sounds=[];
  flare.body.setTranslation(echo.home,true);
  wildlife.tick(STEP);
  assert.equal(wildlife.tracks.visible,true);
  const track=wildlife.tracks.children[0].position;
  camera.position.copy(track).add(new T.Vector3(0,1.1,2));
  camera.lookAt(track);camera.updateMatrixWorld(true);
  assert.match(wildlife.photograph(camera),/Flare-lit tracks/);
  checkLookoutSignal(mechanics,echo.home,bag,()=>{},point=>sounds.push(point));
  checkLookoutSignal(mechanics,echo.home,bag,()=>{},point=>sounds.push(point));
  assert.equal(sounds.length,1);
  const recorder=new FieldRecorder(mechanics,pipeline,await model('field-receiver'),bag,(...args)=>sounds.push(args));
  assert.match(recorder.deploy(camera),/Record a contact sample/);
  assert.match(recorder.record({contact:()=>({strength:.6,message:'Three knocks.'})}),/60%/);
  assert.match(recorder.deploy(camera),/Playing the contact sample/);
  assert.ok(recorder.source);
  assert.equal(recorder.speaker.parent,scene);
  assert.equal(sounds.at(-1)[4],recorder.source);
  recorder.tick(2);
  assert.equal(recorder.source,null);
  assert.equal(recorder.indicator.intensity,0);
  flare.life=STEP;
  frame();
  assert.ok(!mechanics.items.has(flare.collider.handle));

  mechanics.makeCar([0,1,0]);
  const load=mechanics.crate([0,1,1]);
  mechanics.cargo=load;
  load.body.setEnabled(false);
  mechanics.car.visual.add(load.visual);
  mechanics.cargoSlide=0;
  assert.match(mechanics.toggleStrap(),/Cargo secured/);
  mechanics.driving=true;
  mechanics.cargoSpeed=10;
  mechanics.shiftCargo();
  assert.equal(mechanics.cargo,load);
  mechanics.driving=false;
  assert.match(mechanics.toggleStrap(),/loosened/);
  mechanics.driving=true;
  mechanics.car.body.setLinvel({x:0,y:0,z:-5},true);
  mechanics.car.body.setAngvel({x:0,y:1.3,z:0},true);
  mechanics.cargoSpeed=5;
  mechanics.shiftCargo();
  assert.notEqual(load.visual.position.x,0);
  mechanics.cargoSpeed=12;
  mechanics.car.body.setLinvel({x:0,y:0,z:0},true);
  mechanics.shiftCargo();
  assert.equal(mechanics.cargo,null);
  assert.ok(load.body.isEnabled());

  const {TowLine}=await import('../src/tow-line.js');
  mechanics.driving=false;
  const first=mechanics.crate([7,9,0]),second=mechanics.crate([10,9,0]);
  first.body.setGravityScale(0,true);second.body.setGravityScale(0,true);
  world.step(mechanics.events);
  const line=new TowLine(mechanics);
  camera.position.set(8.5,9,3);
  camera.lookAt(7,9,0);camera.updateMatrixWorld(true);
  assert.match(line.select(camera),/First hook/);
  camera.lookAt(10,9,0);camera.updateMatrixWorld(true);
  assert.match(line.select(camera),/Tow line rigged/);
  second.body.setLinvel({x:4,y:0,z:0},true);
  for(let i=0;i<22;i++){frame();line.tick();}
  assert.ok(line.joint?.isValid());
  assert.ok(first.body.translation().x>7.05);
  mechanics.remove(second);
  line.tick();
  assert.equal(line.visual.visible,false);

  mechanics.car.body.setGravityScale(0,true);
  mechanics.car.body.setTranslation({x:0,y:12,z:0},true);
  const towLoad=mechanics.crate([3,12,0]);
  towLoad.body.setGravityScale(0,true);
  world.step(mechanics.events);
  camera.position.set(1.5,12,3);
  camera.lookAt(0,12,0);camera.updateMatrixWorld(true);
  assert.match(line.select(camera),/First hook/);
  camera.lookAt(3,12,0);camera.updateMatrixWorld(true);
  assert.match(line.select(camera),/rigged/);
  mechanics.driving=true;
  assert.match(line.select(camera),/reeling/);
  const length=line.length;
  for(let i=0;i<20;i++){frame();line.tick(STEP);}
  assert.ok(line.length<length);
  assert.match(line.select(camera),/stopped/);
  line.clear();
});

test('Founders’ Night unlocks from the filed case and preserves a receipt fallback',async t=>{
  const {FoundersNight}=await import('../src/founders-night.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {height,trailX,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,1,0]);
  const mechanics=new Mechanics(world,walker,scene,new T.Scene());
  makeTerrain(scene,world,{floor:null,normal:null});
  const pipeline=new AssetPipeline(scene,world);
  const models={};
  for(const [key,filename] of Object.entries({archiveTruck:'archive-truck',archiveLoadingBay:'archive-loading-bay',archiveTapeCase:'archive-tape-case',paradeFloat:'founders-parade-float',receiver:'field-receiver'})){
    const bytes=await readFile(new URL('../assets/'+filename+'.glb',import.meta.url));
    models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  }
  const records=new Map();
  const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
  const bells=[];
  const mission=new FoundersNight(mechanics,pipeline,models,bag,()=>{},point=>bells.push(point.clone()));
  const interact=name=>[...mechanics.fixed.values()].find(item=>item.name===name).action();
  const dispatch=()=>interact('Read the archive dispatch board');
  const receipt=()=>interact('Read the backup delivery receipt');
  const depot=()=>interact('Inspect the archive loading cage');
  const camera=new T.PerspectiveCamera();
  const aim=(position,target)=>{
    camera.position.copy(position);
    camera.lookAt(target);camera.updateMatrixWorld(true);
  };
  const grappleCage=()=>{
    aim(mission.ringPoint.clone().add(new T.Vector3(0,-.3,1.75)),mission.ringPoint);
    world.step(mechanics.events);
    return mechanics.grapple(camera);
  };
  const pickUpCase=()=>{
    const point=new T.Vector3().copy(mission.case.body.translation()).add(new T.Vector3(0,.15,0));
    aim(point.clone().add(new T.Vector3(.9,.25,1.3)),point);
    world.step(mechanics.events);
    return mechanics.use(camera);
  };
  const handOff=()=>{
    aim(mission.dispatch.clone().add(new T.Vector3(0,.58,1.6)),mission.dispatch);
    return mechanics.use(camera);
  };
  function walkTo(x,z){
    for(let i=0;i<460;i++){
      const dx=x-walker.current.x,dz=z-walker.current.z;
      const distance=Math.hypot(dx,dz);
      if(distance<.17)return;
      const movement={x:0,z:Math.min(.7,distance*1.6)};
      const heading=Math.atan2(-dx,-dz);
      aim(walker.current.clone().add(new T.Vector3(0,.58,0)),
        walker.current.clone().add(new T.Vector3(dx,.58,dz)));
      mechanics.before(camera,movement,{actions:new Set()});
      walker.step(movement,heading,mechanics.events);
      mechanics.after();
      mission.tick(STEP);
    }
    assert.fail('Archive case walking route blocked near '+walker.current.toArray()+' toward '+[x,z]);
  }

  assert.match(dispatch(),/Finish comparing/);
  records.set('second-address-filed',true);
  assert.match(depot(),/Find the matching dispatch/);
  assert.match(grappleCage(),/matching archive dispatch/);
  assert.match(dispatch(),/Bring the wagon/);
  const z=30.3,x=trailX(z)+.6;
  mechanics.makeCar([x,height(x,z)+.66,z]);
  mechanics.driving=true;
  walker.body.setEnabled(false);
  mission.tick(STEP);
  assert.equal(mission.tail.started,true);
  assert.equal(mission.truckBody.isEnabled(),true);
  // Lose the truck on the first attempt and read the fallback without driving.
  mechanics.driving=false;
  mission.tick(10);
  assert.equal(mission.tail,null);
  assert.equal(mission.truckBody.isEnabled(),false);
  assert.ok(!records.has('founders-depot'));
  assert.match(receipt(),/creek storehouse/);
  assert.match(depot(),/Grapple/);
  assert.match(grappleCage(),/shutter lifts/);
  const caseBody=mission.case.body;
  caseBody.setTranslation(mission.caseHome.clone().add(new T.Vector3(0,0,7)),true);
  caseBody.setAngvel({x:4,y:2,z:1},true);
  assert.match(depot(),/lost tape case back/);
  assert.ok(mission.caseHome.distanceTo(caseBody.translation())<.001);
  assert.equal(new T.Vector3().copy(caseBody.angvel()).length(),0);
  caseBody.setTranslation({x:100,y:-12,z:0},true);
  mechanics.after();
  assert.ok(mission.caseHome.distanceTo(caseBody.translation())<.001);

  assert.equal(mission.gate.collider.isEnabled(),false);
  assert.match(pickUpCase(),/Carrying Archive tape case/);
  const nearCase=mission.caseHome.clone().add(new T.Vector3(.9,0,1.3));
  walker.body.setEnabled(true);
  walker.teleport([nearCase.x,height(nearCase.x,nearCase.z)+.9,nearCase.z]);
  walkTo(8.6,10.6);
  walkTo(2,14.4);
  walkTo(-3.6,14.4);
  walkTo(mission.dispatch.x,mission.dispatch.z+1.55);
  assert.equal(mechanics.carried,mission.case);
  aim(walker.current.clone().add(new T.Vector3(0,.58,0)),mission.dispatch);
  assert.match(mechanics.use(camera),/Two people answer/);
  assert.ok(records.has('founders-original-tape'));
  assert.equal(mission.objective(),null);

  // Replay the alternate path with the normal wagon drive and world collision.
  records.delete('founders-original-tape');records.delete('founders-depot');records.delete('founders-latch-open');
  dispatch();
  mechanics.driving=true;
  for(let i=0;i<630&&mission.tail;i++){
    const car=mechanics.car.body;
    const position=car.translation();
    const front=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion().copy(car.rotation()));
    const desiredX=T.MathUtils.clamp((trailX(position.z-2)+.6-position.x)*.35,-.75,.75);
    const yaw=Math.atan2(-front.x,-front.z),desiredYaw=Math.atan2(-desiredX,1);
    const error=Math.atan2(Math.sin(desiredYaw-yaw),Math.cos(desiredYaw-yaw));
    mechanics.before(camera,{z:.55,x:T.MathUtils.clamp(-error*2.3,-1,1)},{actions:new Set()});
    world.step(mechanics.events);
    mechanics.after();
    mission.tick(STEP);
  }
  assert.match(records.get('founders-depot')?.description??'',/following the archive truck/,JSON.stringify(mechanics.car.body.translation()));
  mechanics.driving=false;
  assert.match(grappleCage(),/shutter lifts/);
  mechanics.remove(mission.case);
  mission.tick(STEP);
  assert.ok(mechanics.items.has(mission.case.collider.handle),'a lost case must restock');
  assert.match(pickUpCase(),/Carrying Archive tape case/);
  assert.match(handOff(),/Two people answer/);

  const {x:floatX,y,z:floatZ}=mission.float.position;
  walker.teleport([floatX,height(floatX,floatZ+3.9)+.9,floatZ+3.9]);
  walkTo(floatX,floatZ+1.98);
  assert.ok(walker.current.y>y+1.45,'boarding steps should reach the deck');
  aim(walker.current.clone().add(new T.Vector3(0,.58,0)),mission.recorder);
  assert.match(mechanics.use(camera),/catches an order/);
  assert.ok(records.has('founders-float-audio'));
  records.delete('founders-depot');
  assert.match(interact('Ask the stagehand where the archive load goes'),/Route crew/);
  assert.match(records.get('founders-depot').description,/backstage bluff/);
  const bellStart=mission.bellFloat.position.z;
  for(let i=0;i<60;i++){mission.tick(STEP);world.step(mechanics.events);}
  assert.ok(Math.abs(mission.bellFloat.position.z-bellStart)>.1);
  assert.ok(mission.bellBody.numColliders()>0);
  assert.ok(mission.bellFloat.position.distanceTo(mission.bellBody.translation())<.001);
  assert.equal(mission.bellFloat.userData.grappleSurface,false);
  const bellPosition=mission.bellFloat.position;
  aim(bellPosition.clone().add(new T.Vector3(0,3,0)),bellPosition);
  assert.equal(mechanics.aim(camera,4)?.collider.parent()?.handle,mission.bellBody.handle);
  assert.match(mechanics.grapple(camera),/Aim at a tree/);
  assert.equal(mechanics.anchor,null);
  const {TowLine}=await import('../src/tow-line.js');
  const tow=new TowLine(mechanics);
  tow.first={item:mechanics.car,point:new T.Vector3()};
  assert.match(tow.select(camera),/move on their own/);
  assert.equal(tow.joint,undefined);

  assert.match(interact('Read the memorial float program'),/penciled into the margin/);
  records.delete('founders-original-tape');
  assert.match(interact('Read the memorial float program'),/Cal is absent/);
  assert.match(interact('Talk to Inez'),/marked him safe/);
  assert.ok(records.has('founders-bell-witness'));
  const time=mission.bellTime;
  mission.advanceParade(STEP,mission.bellFloat.position.clone());
  assert.equal(mission.bellTime,time);
  assert.match(interact('Talk to Wes'),/stopped the float/);
  mission.advanceParade(STEP,new T.Vector3(30,0,30));
  assert.ok(mission.bellTime>time);
  const shoulder=new T.Vector3(30,0,30);
  const parked=mechanics.car.body.translation();
  mechanics.car.body.setTranslation(bellPosition,true);
  const paused=mission.bellTime;
  mission.advanceParade(STEP,shoulder);
  assert.equal(mission.bellTime,paused,'the float must also stop for an empty parked wagon');
  mechanics.car.body.setTranslation(shoulder,true);
  mission.bellTime=0;
  bells.length=0;
  mission.advanceParade(0,shoulder);
  const spectatorStart=mission.bellSpectators[0].root.position.z;
  for(let i=0;i<1300&&!mission.atMemorial;i++)mission.advanceParade(STEP,shoulder);
  assert.equal(mission.atMemorial,true);
  assert.ok(mission.bellBase.z-mission.bellFloat.position.z>8);
  assert.ok(spectatorStart-mission.bellSpectators[0].root.position.z>7);
  assert.equal(bells.length,1);
  assert.match(interact('Talk to Wes'),/Quiet for the names/);
  const memorialZ=mission.bellFloat.position.z;
  mission.advanceParade(.5,shoulder);
  assert.equal(mission.bellFloat.position.z,memorialZ);
  assert.equal(bells.length,1);
  mechanics.car.body.setTranslation(parked,true);
  records.set('founders-original-tape',true);
  assert.match(interact('Talk to Inez'),/voice we left behind/);
  records.delete('founders-original-tape');
  mission.stockCase();
  assert.match(mission.fileTape(mission.case),/Inez’s bell/);
  records.delete('founders-bell-witness');
  records.set('mill-slip-identified',true);
  assert.match(interact('Talk to Inez'),/warning by hand/);
  assert.ok(records.has('founders-bell-witness'));
  assert.ok(records.has('inez-second-bell'));


});

test('the ford rescue records each intervention and recovers from a missed wagon',async t=>{
  const {FordRescue}=await import('../src/ford-rescue.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  for(const route of ['grapple','high','foot','missed']){
    const world=new R.World({x:0,y:-9.81,z:0});
    t.after(()=>world.free());
    const scene=new T.Scene(),walker=new Walker(world,[0,1,0]);
    const m=new Mechanics(world,walker,scene,new T.Scene());
    makeTerrain(scene,world,{floor:null,normal:null});
    m.makeCar([12,height(12,29)+.7,29]);
    const pipeline=new AssetPipeline(scene,world);
    const models={};
    for(const [id,name] of Object.entries({receiver:'field-receiver',fordRescueBracket:'ford-rescue-bracket'})){
      const bytes=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));
      models[id]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
    }
    const records=new Map();
    const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
    const story={area:0,state:3};
    const encounter=new FordRescue(m,pipeline,models,story,{stage:0},bag,()=>{},()=>{});
    const camera=new T.PerspectiveCamera();
    const aim=(point,offset)=>{
      camera.position.copy(point).add(offset);
      camera.lookAt(point);camera.updateMatrixWorld(true);
      world.step(m.events);m.after();
    };
    assert.equal(encounter.objective(),null);
    story.state=4;
    aim(encounter.radio,new T.Vector3(0,.45,1.65));
    assert.match(m.use(camera),/Cut the rope/);
    for(let i=0;i<18;i++){
      world.step(m.events);m.after();encounter.tick(STEP);
    }
    assert.ok(encounter.cart.body.linvel().z<0);
    if(route==='grapple'){
      const hook=new T.Vector3().copy(encounter.cart.body.translation()).add(new T.Vector3(0,.64,1.65));
      aim(hook,new T.Vector3(0,1.55,1.5));
      assert.match(m.grapple(camera),/load intact/);
    }
    if(route==='high'){
      aim(encounter.high,new T.Vector3(0,.45,1.5));
      assert.match(m.use(camera),/load intact/);
    }
    if(route==='foot'){
      const person=encounter.womanSite.clone().add(new T.Vector3(0,.99,0));
      aim(person,new T.Vector3(0,.45,1.5));
      assert.match(m.use(camera),/load breaks/);
    }
    if(route==='missed')encounter.tick(12);
    assert.equal(encounter.state,'finished');
    assert.equal(encounter.objective(),null);
    assert.match(records.get('ford-rescue-call').description,route==='foot'||route==='missed'?/broken/:/intact/);
    const restored=new FordRescue(m,pipeline,models,story,{stage:0},bag,()=>{},()=>{});
    assert.equal(restored.objective(),null);
  }
});

test('the rescue markers recognize each approach and the recovered rope stays gone after reload',async t=>{
  const {Rescue}=await import('../src/rescue.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {height,inCreek,trailX}=await import('../src/terrain.js');
  await R.init();
  const previous=globalThis.localStorage;
  const saved=new Map();
  globalThis.localStorage={getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)};
  t.after(()=>{globalThis.localStorage=previous;});
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const walker=new Walker(world,[0,0,0]);
  const m=new Mechanics(world,walker,new T.Scene(),new T.Scene());
  const records=new Map();
  const bag={records,record:(id,name)=>records.set(id,name)};
  const start=()=>new Rescue(m,{state:4,area:0},bag,()=>{});
  const use=name=>[...m.fixed.values()].findLast(item=>item.name===name).action();
  for(const route of ['Wagon','Creek','Grapple']){
    saved.clear();
    let rescue=start();
    use('Speak to the woman');
    use('Speak to the ranger');
    assert.match(use('West rescue marker'),/Compare this with the east marker/);
    assert.match(use('East rescue marker'),/one bell/);
    assert.match(rescue.objective().text,/west bank/);
    rescue=start();
    assert.match(rescue.objective().text,/west bank/);
    m.driving=route==='Wagon';
    m.anchor=route==='Grapple'?{}:null;
    const carPosition=new T.Vector3(trailX(-1),0,-1);
    m.car={body:{translation:()=>carPosition,linvel:()=>({z:2})}};
    for(let i=0;i<7;i++){
      if(route==='Wagon')carPosition.z+=.22;
      if(route==='Grapple'){
        const x=1+i*.46,z=-1;
        walker.current.set(x,height(x,z)+2,z);
      }
      if(route==='Creek'){
        const x=-7-i*.46,z=-3.3;
        assert.ok(inCreek(x,z));
        walker.current.set(x,-.8,z);
      }
      rescue.traceApproach();
    }
    assert.match(use('West rescue marker'),new RegExp('^'+route+':'));
    assert.match(rescue.objective().text,/orange rope/);
    assert.match(use('Recover the cut rescue line'),/Recovered/);
    assert.equal(records.get('cut-line'),'Cut rescue line');
    assert.equal(start().line.visible,false);
  }
});

test('the spillway boom can be aimed at, flooded gates warn of the bank detour, and correcting them opens the intake',async t=>{
  const {Finale}=await import('../src/finale.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {height,trailX}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,0,0]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  m.car={visual:new T.Group()};
  const pipeline=new AssetPipeline(scene,world);
  const model=new T.Group();
  const models={valve:model,arch:model,receiver:model,lantern:model};
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
  const rescue={stage:4,story:{area:0}};
  const water={uniforms:{current:{value:0},flood:{value:0}}};
  const finale=new Finale(m,rescue,bag,pipeline,models,water,()=>{});
  const camera=new T.PerspectiveCamera();
  const aim=point=>{
    camera.position.copy(point).add(new T.Vector3(0,.19,1.2));
    camera.lookAt(point);camera.updateMatrixWorld(true);
  };
  world.step(m.events);
  aim(finale.boomPoint.clone().add(new T.Vector3(0,.22,0)));
  assert.match(m.grapple(camera),/pull the boom/);
  const use=point=>{aim(point);return m.use(camera);};
  assert.match(use(finale.positions[0]),/1 \/ 0 \/ 0/);
  assert.match(use(finale.positions[0]),/2 \/ 0 \/ 0/);
  assert.match(use(finale.positions[1]),/2 \/ 1 \/ 0/);
  assert.match(use(finale.positions[1]),/ford is flooding/);
  const ford=new T.Vector3(trailX(-1),height(trailX(-1),-1),-1);
  assert.equal(finale.onFloodedFord(ford),true);
  assert.equal(finale.onFloodedFord(ford.clone().add(new T.Vector3(3,0,0))),false);
  assert.match(finale.objective().text,/use the high bank/);
  assert.match(rescue.spillwayReaction(),/Take the high bank/);
  assert.match(use(finale.intake),/still under pressure/);
  use(finale.positions[1]);
  use(finale.positions[2]);
  for(let i=0;i<420;i++)finale.tick(STEP);
  assert.equal(finale.onFloodedFord(ford),false);
  assert.match(use(finale.intake),/dispatch tape/);
  assert.ok(records.has('dispatch-tape'));
});

test('the Echo extraction opens three plans and recovers a timed-out harness before the return handoff',async t=>{
  const {Extraction}=await import('../src/extraction.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const town=new T.Scene(),realm=new T.Scene();
  const walker=new Walker(world,[154,.87,-14.4]);
  const m=new Mechanics(world,walker,town,realm);
  m.staticBox([48,.55,51],[140,-.29,-4],0x271e49,1);
  const pipeline=new AssetPipeline(town,world);
  const models={};
  for(const [key,path] of Object.entries({extractionHarness:'echo-extraction-harness',echoShelter:'echo-reflected-shelter',crossingMarker:'echo-crossing-marker',
    transferPump:'creek-transfer-pump',receiver:'field-receiver',lantern:'camp-lantern'})){
    const bytes=await readFile(new URL('../assets/'+path+'.glb',import.meta.url));
    models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  }
  const records=new Map();
  const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
  const chapters={stage:4,story:{area:0,gates:[new T.Vector3()]}};
  const messages=[];
  const extraction=new Extraction(m,chapters,bag,pipeline,models,message=>messages.push(message));
  const useAt=site=>m.fixed.get(site.collider.handle).action();
  assert.match(useAt(extraction.plans[0]),/witnesses first/);
  for(const id of ['founders-original-tape','extraction-ranger','extraction-family'])records.set(id,true);
  extraction.tick(STEP);
  assert.ok(extraction.house);
  chapters.stage=5;chapters.ending='seal';
  assert.equal(extraction.available(),false);
  chapters.ending='hold';
  assert.equal(extraction.available(),true);
  chapters.stage=4;chapters.ending='';
  assert.match(useAt(extraction.plans[0]),/Bring the transfer pump/);
  records.set('pond-pump',true);records.set('synced-audio',true);
  assert.match(useAt(extraction.plans[0]),/transfer pump lowers/);
  assert.match(useAt(extraction.plans[1]),/quiet interval/);
  assert.match(useAt(extraction.plans[2]),/family marks/);
  const camera=new T.PerspectiveCamera();
  const aim=point=>{
    camera.position.copy(walker.current).add(new T.Vector3(0,.58,0));
    camera.lookAt(point);camera.updateMatrixWorld(true);
  };
  function walkTo(point){
    for(let i=0;i<550;i++){
      const x=point.x-walker.current.x,z=point.z-walker.current.z;
      if(Math.hypot(x,z)<.25)return;
      const yaw=Math.atan2(-x,-z),move={x:0,z:.78};
      aim(walker.current.clone().add(new T.Vector3(x,.58,z)));
      m.before(camera,move,{actions:new Set()});
      walker.step(move,yaw,m.events);
      m.after();
      extraction.tick(STEP);
    }
    assert.fail('Extraction route blocked at '+walker.current.toArray());
  }
  const accept=m.fixed.get(extraction.exit.collider.handle).accept;
  for(const [index,plan] of ['pump','signal','guide'].entries()){
    m.changeArea(0);chapters.story.area=0;
    records.delete('extraction-return');
    extraction.tick(STEP);
    useAt(extraction.plans[index]);
    m.changeArea(1);chapters.story.area=1;
    walker.teleport([154,.87,-14.4]);
    assert.match(useAt(extraction.aid),/strapped in/);
    if(index===2){
      const missed=extraction.load;
      extraction.tick(35);
      assert.match(messages.at(-1),/Ten seconds/);
      assert.equal(extraction.signal.color.getHex(),0xffbd72);
      extraction.tick(11);
      assert.equal(extraction.load,null);
      assert.equal(m.items.has(missed.collider.handle),false);
      assert.match(messages.at(-1),/retry/);
      assert.match(useAt(extraction.aid),/strapped in/);
    }
    world.step(m.events);
    aim(new T.Vector3().copy(extraction.load.body.translation()).add(new T.Vector3(0,.22,0)));
    assert.match(m.use(camera),/Carrying Occupied extraction harness/);
    assert.match(accept(extraction.load),/lit crossing marker first/);
    assert.match(extraction.objective().text,/1\/2/);
    walkTo(extraction.crossingMarker());
    assert.match(extraction.objective().text,/2\/2/);
    walkTo(extraction.crossingMarker());
    assert.match(messages.at(-1),/Route clear/);
    walkTo(extraction.exit.point.clone().add(new T.Vector3(0,0,-1.6)));
    aim(extraction.exit.point);
    assert.match(m.use(camera),/ranger catches the harness/);
    assert.equal(m.carried,null);
    assert.match(records.get('extraction-return').description,new RegExp(plan+' approach'));
    assert.equal(extraction.returned.visible,true);
  }
});

test('the looping road resets the moving wagon and the chalk clue opens the bypass',async t=>{
  const {LoopRoad}=await import('../src/loop-road.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {height,makeTerrain,trailX}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const town=new T.Scene();
  const startZ=-17.1,startX=trailX(startZ);
  const walker=new Walker(world,[startX,height(startX,startZ)+.9,startZ]);
  const m=new Mechanics(world,walker,town,new T.Scene());
  makeTerrain(town,world,{floor:null,normal:null});
  m.makeCar([startX,height(startX,startZ)+.74,startZ]);
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
  const story={state:3},messages=[];
  const road=new LoopRoad(m,story,bag,message=>messages.push(message));
  const use=()=>[...m.fixed.values()].find(target=>target.name==='Inspect the repeated mile marker').action();
  assert.match(use(),/scratched the same number/);
  story.state=4;
  assert.match(use(),/chalk a slash/);
  assert.match(use(),/still fresh/);
  const car=m.car.body;
  function driveToward(point,done){
    for(let i=0;i<660;i++){
      if(done())return;
      const position=car.translation();
      const front=new T.Vector3(0,0,-1).applyQuaternion(car.rotation());
      const yaw=Math.atan2(-front.x,-front.z);
      const desired=Math.atan2(position.x-point.x,position.z-point.z);
      const error=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));
      m.drive({x:T.MathUtils.clamp(-error*2.8,-1,1),z:.37});
      world.step(m.events);
      m.after();
      road.tick(STEP);
    }
    assert.fail('Wagon did not reach the road event target: '+JSON.stringify(car.translation()));
  }
  m.driving=true;walker.body.setEnabled(false);
  driveToward(road.trigger.clone().add(new T.Vector3(0,0,-.6)),()=>road.run.laps===1);
  assert.match(messages.at(-1),/mile seven again/);
  assert.ok(car.translation().z>startZ);
  assert.match(road.objective().text,/Compare the chalk/);
  m.driving=false;
  assert.match(use(),/old verge/);
  m.driving=true;
  driveToward(road.bypass,()=>records.has('road-that-loops'));
  assert.equal(road.objective(),null);
  assert.match(use(),/now leads past/);
});

test('field weapons send quiet pebbles and long rifle shots through normal collision',async t=>{
  const {AssetPipeline}=await import('../src/assets.js');
  const {installFieldRange}=await import('../src/field-range.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {height}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,0,0]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  const pipeline=new AssetPipeline(scene,world);
  for(const name of ['field-lever-rifle','field-slingshot']){
    const bytes=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));
    const {scene:model}=await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    assert.ok(new T.Box3().setFromObject(model).getSize(new T.Vector3()).length()>.19);
  }
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
  installFieldRange(m,bag,()=>{},()=>{});
  const camera=new T.PerspectiveCamera();
  const frame=()=>{
    m.before(camera,{x:0,z:0},{actions:new Set()});
    world.step(m.events);
    m.after();
  };
  const fireAt=(point,offset,variant)=>{
    m.cooldown=0;
    camera.position.copy(point).add(new T.Vector3(0,0,offset));
    camera.lookAt(point);
    camera.updateMatrixWorld(true);
    world.step(m.events);
    m.fire(camera,false,variant);
    for(let i=0;i<48;i++)frame();
  };
  const prop=m.crate([0,2,6]);
  prop.body.setGravityScale(0,true);
  fireAt(new T.Vector3(0,2,6),2,'slingshot');
  assert.ok(m.pebbleNoise);
  assert.equal(m.items.has(prop.collider.handle),false);
  const base=height(13.2,-28);
  fireAt(new T.Vector3(12.95,base+2,-28),25,'rifle');
  assert.ok(records.has('range-bell'));
  const plate=new T.Vector3(13.58,base+2.19,-28);
  fireAt(plate,1.2,'pistol');
  assert.equal(records.has('range-counterweight'),false);
  fireAt(plate,27,'rifle');
  assert.ok(records.has('range-counterweight'));
  assert.ok([...m.items.values()].some(item=>item.name==='Iron range counterweight'));
});

test('the fairground ramp carries a driven wagon and the loose barrels respond to impacts',async t=>{
  const {installFairground}=await import('../src/fairground.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,0,0]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  makeTerrain(scene,world,{floor:null,normal:null});
  const {center,start,length}=installFairground(m);
  m.makeCar([center,height(center,start+1)+.74,start+1]);
  const camera=new T.PerspectiveCamera();
  const frame=move=>{
    m.before(camera,move,{actions:new Set()});
    world.step(m.events);
    m.after();
  };
  m.driving=true;walker.body.setEnabled(false);
  let clearance=0;
  for(let i=0;i<240;i++){
    frame({x:0,z:.54});
    const {x,y,z}=m.car.body.translation();
    if(z<start-.5&&z>start-length)clearance=Math.max(clearance,y-height(x,z));
    if(z<start-length-.35)break;
  }
  assert.ok(m.car.body.translation().z<start-length-.35);
  assert.ok(clearance>.82,'wagon must climb above the ordinary terrain clearance');
  m.driving=false;
  const barrel=[...m.items.values()].find(item=>item.name==='Loose fairground barrel');
  const before=new T.Vector3().copy(barrel.body.translation());
  barrel.body.applyImpulse({x:barrel.body.mass()*3.2,y:barrel.body.mass()*1.9,z:0},true);
  for(let i=0;i<Math.round(.6/STEP);i++)frame({});
  assert.ok(before.distanceTo(barrel.body.translation())>.18);
});

test('game audio focus handles lock, navigation, freeze and overlapping background events',async()=>{
  const {watchAudioFocus}=await import('../src/audio-focus.js');
  const page=Object.assign(new EventTarget(),{hidden:false}),host=new EventTarget();
  const states=[];
  const unwatch=watchAudioFocus(state=>states.push(state),page,host);
  const emit=(target,name)=>target.dispatchEvent(new Event(name));
  page.hidden=true;
  emit(page,'visibilitychange');
  emit(host,'blur');
  emit(host,'pagehide');
  emit(host,'focus');
  page.hidden=false;
  emit(page,'visibilitychange');
  assert.deepEqual(states,[true,false],'a hidden page must stay muted until it is restored');
  emit(host,'pageshow');
  emit(page,'freeze');
  emit(page,'resume');
  emit(host,'blur');
  emit(host,'focus');
  assert.deepEqual(states,[true,false,true,false,true,false,true]);
  unwatch();
  emit(host,'pagehide');
  assert.equal(states.at(-1),true);
});

test('the field magnet pulls four physical finds into the bag and skips recovered finds on reload',async t=>{
  const {FieldMagnet}=await import('../src/field-magnet.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const walker=new Walker(world,[0,1,0]);
  const m=new Mechanics(world,walker,new T.Scene(),new T.Scene());
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
  const magnet=new FieldMagnet(m,bag,()=>{});
  const camera=new T.PerspectiveCamera();
  camera.position.set(0,1.58,0);
  camera.lookAt(0,1.4,-4);camera.updateMatrixWorld(true);
  const finds=[...m.items.values()].filter(item=>item.magneticFind);
  assert.equal(finds.length,4);
  for(const item of finds){
    item.body.setGravityScale(0,true);
    item.body.setTranslation({x:0,y:1.4,z:-4},true);
    item.body.setLinvel({x:0,y:0,z:0},true);
    world.step(m.events);
    assert.match(magnet.use(camera),/attached/);
    for(let i=0;i<150&&magnet.pull;i++){
      magnet.tick(STEP,camera);
      world.step(m.events);
      m.after();
    }
    assert.ok(records.has('magnet-'+item.magneticFind.id));
    assert.equal(m.items.has(item.collider.handle),false);
    assert.equal(magnet.line.visible,false);
  }
  new FieldMagnet(m,bag,()=>{});
  assert.equal([...m.items.values()].some(item=>item.magneticFind),false);
});

test('the workshop crawler drives under the door, climbs the ramp and threads the pipe',async t=>{
  const {Workshop}=await import('../src/workshop.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,0,0]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
  const shop=new Workshop(m,bag);
  assert.match(shop.toggle(),/by the workshop bench/);
  walker.teleport(shop.control.toArray());
  assert.match(shop.toggle(),/camera connected/);
  assert.match(shop.use(),/farther/);
  assert.equal(shop.door.collider.isEnabled(),true);
  for(let i=0;i<130;i++)shop.step({x:0,z:1},STEP);
  assert.ok(shop.robot.position.y>shop.origin.y+.5);
  assert.match(shop.use(),/Steer left/);
  for(let i=0;i<25;i++)shop.step({x:-1,z:0},STEP);
  assert.match(shop.use(),/door lifts/);
  assert.equal(shop.door.collider.isEnabled(),false);
  assert.match(shop.use(),/line up/);
  for(let i=0;i<48;i++)shop.step({x:1,z:0},STEP);
  assert.match(shop.use(),/threads the pipe/);
  assert.equal(shop.cable.visible,true);
  assert.ok(records.has('workshop-crawler-repair'));
  assert.match(shop.toggle(),/recalled/);
  assert.equal(new Workshop(m,bag).door.collider.isEnabled(),false);
  assert.ok([...m.items.values()].some(item=>item.name==='Movable workshop stool'));
});

test('portable camp cooks on its own stove, packs safely and filters near the creek',async t=>{
  const {PortableCamp}=await import('../src/portable-camp.js');
  const {CampLife}=await import('../src/camp-life.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {height}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[0,height(0,25)+.9,25]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  const records=new Map(),bag={records,record:(id,name)=>records.set(id,{name}),forget:id=>records.delete(id)};
  const camp=new CampLife(m,bag,()=>{});
  const kit=new PortableCamp(m,camp),camera=new T.PerspectiveCamera();
  assert.match(kit.toggle(camera),/set up/);
  assert.match(kit.refill(),/flowing creek/);
  records.set('camp-ingredients',true);
  assert.match(camp.cook(kit),/Skillet on/);
  assert.equal(kit.food.visible,true);
  assert.match(kit.toggle(camera),/off the heat/);
  assert.match(camp.cook(),/where you started/);
  camp.tick(6);
  assert.match(camp.cook(kit),/Meal packed/);
  assert.equal(kit.food.visible,false);
  assert.match(kit.toggle(camera),/packed/);
  assert.ok(kit.targets.every(({collider})=>!collider.isEnabled()));
  kit.kit.position.set(-12,0,-4);
  assert.match(kit.refill(),/drink from the canteen/);
});

test('a locked harness permits the raised latch and earned cutters open the gate from the ground',async t=>{
  const {ServiceGate}=await import('../src/service-gate.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  for(const method of ['harness','cutters']){
    const world=new R.World({x:0,y:-9.81,z:0});
    t.after(()=>world.free());
    const walker=new Walker(world,[0,1,0]);
    const m=new Mechanics(world,walker,new T.Scene(),new T.Scene());
    const records=new Map(),bag={records,record:(id,name)=>records.set(id,name)};
    const gate=new ServiceGate(m,bag);
    const position=gate.gate.visual.position;
    const camera=new T.PerspectiveCamera();
    camera.position.copy(position).add(new T.Vector3(0,.35,1.65));
    camera.lookAt(position);camera.updateMatrixWorld(true);
    world.step(m.events);
    assert.match(gate.cut(camera),/unlock/);
    assert.match(m.toggleHarness(),/Attach/);
    const latch=[...m.fixed.values()].find(item=>item.name==='Pull the raised service latch');
    assert.match(latch.action(),/Lock your climbing harness/);
    if(method==='harness'){
      m.anchor=position.clone().add(new T.Vector3(0,2.5,0));
      walker.velocity.set(3,4,-2);
      assert.match(m.toggleHarness(),/locked/);
      assert.equal(walker.velocity.length(),0);
      assert.equal(m.harnessSuspended,true);
      assert.match(latch.action(),/Climb higher/);
      walker.teleport(position.clone().add(new T.Vector3(0,1.2,.6)).toArray());
      assert.match(latch.action(),/swings clear/);
      assert.match(m.grapple(camera),/released/);
      assert.equal(m.harnessSuspended,false);
    }else{
      records.set('workshop-crawler-repair',true);
      assert.match(gate.cut(camera),/snap the chain/);
    }
    assert.equal(gate.gate.collider.isEnabled(),false);
    assert.ok(records.has('workshop-service-gate'));
    assert.equal(new ServiceGate(m,bag).gate.collider.isEnabled(),false);
  }
});

test('road crossfall is graded and a parked wagon holds on a slope',async t=>{
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {height,trailX}=await import('../src/terrain.js');
  for(const z of [-34,-18,16,32]){
    const x=trailX(z),a=height(x-.9,z),b=height(x+.9,z);
    assert.ok(Math.abs(a-b)<.23,'road crossfall at '+z);
  }
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[4,3,0]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  const ground=R.ColliderDesc.cuboid(12,.15,12).setRotation(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.16)).setFriction(.85);
  world.createCollider(ground);
  m.makeCar([0,1,0]);
  const camera=new T.PerspectiveCamera();
  for(let i=0;i<120;i++){
    m.before(camera,{},{actions:new Set()});world.step(m.events);m.after();
  }
  const stopped=new T.Vector3().copy(m.car.body.translation());
  for(let i=0;i<600;i++){
    m.before(camera,{},{actions:new Set()});world.step(m.events);m.after();
  }
  assert.ok(stopped.distanceTo(m.car.body.translation())<.025);
});

test('the villager asset preserves animation pivots and imports an embedded fabric texture',async t=>{
  const {AssetPipeline}=await import('../src/assets.js');
  const {configureVillagerModel,person}=await import('../src/rescue.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const pipeline=new AssetPipeline(new T.Scene(),world);
  const bytes=await readFile(new URL('../assets/villager-fieldworker.glb',import.meta.url));
  // The loader's image decode needs the browser. Inspect the GLB texture table here.
  const size=bytes.readUInt32LE(12);
  const json=JSON.parse(bytes.subarray(20,20+size).toString());
  assert.ok(json.images.every(image=>Number.isInteger(image.bufferView)));
  assert.ok(json.materials.some(mat=>mat.pbrMetallicRoughness?.baseColorTexture));
  const copy=JSON.parse(JSON.stringify(json));
  for(const material of copy.materials)delete material.pbrMetallicRoughness.baseColorTexture;
  const text=Buffer.from(JSON.stringify(copy));
  const padded=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
  const binary=bytes.subarray(20+size);
  const glb=Buffer.alloc(20+padded.length+binary.length);
  glb.writeUInt32LE(0x46546c67,0);glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);
  glb.writeUInt32LE(padded.length,12);glb.writeUInt32LE(0x4e4f534a,16);
  padded.copy(glb,20);binary.copy(glb,20+padded.length);
  const model=(await pipeline.loader.parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')).scene;
  configureVillagerModel(model);
  const npc=person(0x476253),other=person(0x884433);
  assert.equal(npc.arms.length,2);assert.equal(npc.legs.length,2);
  npc.arms[0].rotation.x=.7;
  assert.ok(Math.abs(other.arms[0].rotation.x)<.00001);
  const grounded=pipeline.prepare(model,{position:[0,8,0],groundY:2});
  assert.ok(Math.abs(new T.Box3().setFromObject(grounded).min.y-2)<.001);
});

test('the diner epilogue follows both arch choices and updates after a later rescue',async()=>{
  const {Diner}=await import('../src/diner.js');
  const {diner,height}=await import('../src/terrain.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {AssetPipeline}=await import('../src/assets.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const scene=new T.Scene();
    const walker=new Walker(world,[diner.x,height(diner.x,diner.z+4)+1,diner.z+4]);
    const mechanics=new Mechanics(world,walker,scene,new T.Scene());
    const records=new Map();
    const bag={records,record:(key,name,description)=>records.set(key,{name,description})};
    const chapters={ending:'',story:{area:0}};
    const pipeline=new AssetPipeline(scene,world);
    const bytes=await readFile(new URL('../assets/diner-ceramic-mug.glb',import.meta.url));
    const {scene:dinerMug}=await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    const location=new Diner(mechanics,chapters,bag,pipeline,{receiver:new T.Group(),dinerMug});
    const placedMugs=scene.children.filter(root=>root.children[0]?.children.some(child=>child.name==='Unglazed_foot'));
    assert.equal(placedMugs.length,16);
    assert.ok(Math.abs(new T.Box3().setFromObject(placedMugs[0]).min.y-location.booth.y-.03)<.002);
    const interact=name=>[...mechanics.fixed.values()].find(tag=>tag.name===name).action();
    const booth=()=>interact('Check Cal’s booth at the diner');
    const radio=()=>interact('Talk to June at the diner counter');
    assert.equal(location.objective(),null);
    assert.match(booth(),/night shift/);
    const cloth=location.cloth;
    const runnerEdge=cloth.base.findIndex((value,index)=>index%3===1&&value<-.15);
    assert.ok(runnerEdge>0);
    const camera=new T.PerspectiveCamera();
    camera.position.copy(location.booth).add(new T.Vector3(1.25,.6,0));
    camera.lookAt(location.booth.clone().add(new T.Vector3(.64,-.078,0)));
    camera.updateMatrixWorld(true);
    world.step(mechanics.events);
    assert.match(mechanics.use(camera),/settles/);
    location.tick(1/60);
    assert.ok(cloth.geometry.attributes.position.array[runnerEdge]>cloth.base[runnerEdge]);
    for(let i=0;i<300;i++)location.tick(1/60);
    assert.deepEqual(cloth.geometry.attributes.position.array,cloth.base);
    assert.equal(records.size,0);
    assert.match(radio(),/leave the lights on/);
    records.set('founders-original-tape',true);
    assert.match(radio(),/old coffee ledger/);
    assert.ok(records.has('diner-night-shift'));
    records.set('extraction-return',true);
    assert.match(radio(),/two cups/);
    for(const ending of ['seal','hold']){
      records.clear();
      chapters.ending=ending;
      assert.match(location.objective().text,/Epilogue/);
      assert.match(radio(),ending==='seal'?/weather report/:/roll every hour/);
      assert.match(booth(),ending==='seal'?/upside down/:/search roster/);
      assert.equal(location.objective(),null);
      records.set('extraction-return',true);
      assert.match(location.objective().text,/Epilogue/);
      assert.match(booth(),ending==='seal'?/coming back Saturday/:/next search/);
      assert.equal(location.objective(),null);
    }
  }finally{world.free();}
});


test('creek birds flush as a flock and return after the player leaves',async()=>{
  const {CreekBirds}=await import('../src/creek-birds.js');
  const player=new T.Vector3(0,0,40);
  const birds=new CreekBirds({scenes:[new T.Scene()],area:0,walker:{current:player}});
  const [flock]=birds.flocks;
  birds.tick(1);
  assert.equal(flock.direction,null);
  birds.tick(1,flock.home.clone());
  assert.ok(flock.birds.every(bird=>bird.root.position.y>bird.perch.y));
  birds.tick(4);
  assert.ok(flock.birds.every(bird=>!bird.root.visible));
  birds.tick(16);
  assert.equal(flock.direction,null);
  assert.ok(flock.birds.every(bird=>bird.root.visible&&bird.root.position.equals(bird.perch)));
});


test('the boar displaces light props and the Echo deer calls after disappearing',async()=>{
  const {CreekWildlife}=await import('../src/creek-wildlife.js');
  const player=new T.Vector3();
  const items=new Map();
  const records=new Map();
  const calls=[];
  const wildlife=new CreekWildlife({scenes:[new T.Scene()],area:0,walker:{current:player},items},
    {record:(id,name,description)=>records.set(id,{name,description})},()=>{},point=>calls.push(point.clone()));
  player.copy(wildlife.home).add(new T.Vector3(4,0,0));
  const impulses=[];
  const propPosition=wildlife.home.clone().add(new T.Vector3(1,.4,0));
  items.set('crate',{area:0,kind:'prop',body:{
    mass:()=>5,translation:()=>propPosition,applyImpulse:impulse=>impulses.push(impulse)
  }});
  wildlife.tick(.1);
  for(let i=0;i<15;i++)wildlife.tick(.1);
  assert.equal(impulses.length,1);
  assert.ok(impulses[0].x>0);
  player.copy(wildlife.trackEnd);
  wildlife.tick(.5);
  assert.equal(wildlife.deer.visible,true);
  assert.equal(calls.length,0);
  wildlife.tick(1.4);
  assert.equal(wildlife.deer.visible,false);
  assert.equal(calls.length,1);
  assert.ok(records.has('echo-deer'));
  wildlife.tick(2);
  assert.equal(calls.length,1);
});

test('clearing the mill brake yields a recoverable time slip June can identify',async()=>{
  const {MillYard}=await import('../src/mill-yard.js');
  const {Diner}=await import('../src/diner.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {TowLine}=await import('../src/tow-line.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const scene=new T.Scene();
    const m=new Mechanics(world,new Walker(world,[0,2,0]),scene,new T.Scene());
    const records=new Map();
    const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
    let open=false;
    const mill=new MillYard(m,bag,()=>{},()=>open);
    const chapters={story:{area:0},ending:''};
    new Diner(m,chapters,bag,new AssetPipeline(scene,world),{receiver:new T.Group(),dinerMug:new T.Group()});
    const june=[...m.fixed.values()].find(tag=>tag.name==='Talk to June at the diner counter');
    assert.match(june.accept(mill.brake),/time slip/);
    mill.brake.body.setTranslation(mill.brakeHome.clone().add(new T.Vector3(2,0,0)),true);
    mill.tick(.2);
    assert.equal(records.has('mill-wheel-cleared'),false);
    m.resetProp(mill.brake,mill.brakeHome);
    const brake=mill.brakeHome;
    const carPosition=brake.clone().add(new T.Vector3(5,.29,0));
    m.staticBox([14,.2,6],[brake.x+3,brake.y-.28,brake.z],0x544d42);
    m.makeCar(carPosition.toArray());
    world.step(m.events);
    const camera=new T.PerspectiveCamera();
    const aimAt=p=>{
      camera.position.set(p.x,p.y+2,p.z);
      camera.lookAt(p);
      camera.updateMatrixWorld(true);
    };
    const tow=new TowLine(m);
    aimAt(brake);
    assert.match(tow.select(camera),/First hook attached/);
    aimAt(carPosition);
    assert.match(tow.select(camera),/Tow line rigged/);
    m.driving=true;
    assert.match(tow.select(camera),/Winch reeling/);
    open=true;
    for(let i=0;i<250&&!records.has('mill-wheel-cleared');i++){
      m.before(camera,{x:0,z:0},{actions:new Set()});
      world.step(m.events);
      m.after();
      tow.tick(STEP);
      mill.tick(STEP);
    }
    tow.clear();
    m.driving=false;
    mill.tick(.2);
    assert.ok(records.has('mill-wheel-cleared'));
    assert.ok(mill.wheel.rotation.z>0);
    m.remove(mill.slip);
    mill.tick(.2);
    assert.ok(m.items.has(mill.slip.collider.handle));
    const wheel=[...m.fixed.values()].find(tag=>tag.name==='Inspect the old mill wheel');
    const misplaced=mill.slipHome.clone().add(new T.Vector3(4,0,0));
    m.resetProp(mill.slip,misplaced);
    m.grab(mill.slip);
    assert.match(wheel.action(),/Take the time slip/);
    assert.ok(m.carried===mill.slip);
    m.release();
    m.resetProp(mill.slip,misplaced);
    assert.match(wheel.action(),/returned the missing time slip/);
    assert.ok(mill.slipHome.distanceTo(mill.slip.body.translation())<.001);
    m.grab(mill.slip);
    assert.match(june.accept(mill.slip),/whole shift/);
    assert.equal(m.carried,null);
    mill.tick(.2);
    assert.equal(m.items.has(mill.slip.collider.handle),false);
    assert.match(june.action(),/wrong part of the night/);
  }finally{world.free();}
});

test('the midnight cook-off rewards two golden skillets and permits retries',async()=>{
  const {CampLife}=await import('../src/camp-life.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const m=new Mechanics(world,new Walker(world,[0,2,0]),new T.Scene(),new T.Scene());
    const records=new Map();
    const bag={records,record:(id,name)=>records.set(id,{name}),forget:id=>records.delete(id)};
    const camp=new CampLife(m,bag,()=>{});
    const use=name=>[...m.fixed.values()].find(tag=>tag.name===name).action();
    const left=()=>use('Work the left cook-off skillet');
    const right=()=>use('Work the right cook-off skillet');
    left();right();camp.tick(6);
    assert.match(left(),/One hot plate/);
    assert.match(right(),/Still simmering/);
    use('Open or close the cook-off stove draft');
    camp.tick(10);
    assert.match(right(),/batch burned/);
    right();camp.tick(5);
    assert.match(right(),/Two hot plates/);
    records.set('camp-meal',{name:'Hot skillet meal'});
    camp.eat();
    assert.equal(camp.energy,140);
  }finally{world.free();}
});

test('the moving distress call saves tracking across reload and requires both recorded relay samples',async t=>{
  const previous=globalThis.localStorage;
  const storage=new Map();
  globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))};
  t.after(()=>{globalThis.localStorage=previous;});
  const {DistressCall}=await import('../src/distress-call.js');
  const {Diner}=await import('../src/diner.js');
  const {FieldRecorder}=await import('../src/field-recorder.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const records=new Map();
  const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
  const chapters={story:{area:0},ending:''};
  let ready=false;
  const create=()=>{
    const world=new R.World({x:0,y:-9.81,z:0});
    const scene=new T.Scene();
    const mechanics=new Mechanics(world,new Walker(world,[0,2,0]),scene,new T.Scene());
    const pipeline=new AssetPipeline(scene,world);
    const receiver=new T.Group();
    const diner=new Diner(mechanics,chapters,bag,pipeline,{receiver,dinerMug:new T.Group()});
    new MailRoute(mechanics,bag,pipeline,{receiver},{flood:0});
    const quest=new DistressCall(mechanics,pipeline,receiver,bag,diner,()=>ready,()=>{});
    const recorder=new FieldRecorder(mechanics,pipeline,receiver,bag,()=>{});
    const target=name=>[...mechanics.fixed.values()].find(tag=>tag.name===name);
    return {world,mechanics,quest,recorder,target};
  };
  const first=create();
  try{
    const camera=new T.PerspectiveCamera();
    for(const name of ['Answer the moving distress call','Deliver to the caretaker']){
      const [handle]=[...first.mechanics.fixed.entries()].find(([,tag])=>tag.name===name);
      const point=new T.Vector3().copy(first.world.getCollider(handle).translation());
      camera.position.copy(point).add(new T.Vector3(0,.55,1.45));
      camera.lookAt(point);camera.updateMatrixWorld(true);
      first.world.step(first.mechanics.events);
      assert.equal(first.mechanics.target(camera)?.name,name);
    }
    assert.match(first.quest.answer(),/Finish reconstructing/);
    ready=true;
    assert.match(first.quest.answer(),/West-bank relay/);
    assert.equal(first.quest.objective().target,first.quest.west);
    assert.match(first.quest.answer(),/untracked/);
    assert.equal(first.quest.objective(),null);
    const untracked=create();
    try{
      assert.equal(untracked.quest.objective(),null);
      assert.match(untracked.quest.answer(),/tracked again/);
      assert.equal(untracked.quest.objective().target,untracked.quest.west);
    }finally{untracked.world.free();}
    assert.match(first.quest.answer(),/tracked again/);
    assert.match(first.quest.answerWest(),/East survey relay/);
    assert.equal(first.quest.sample(false).strength,0);
    assert.equal(first.quest.objective().target,first.quest.east);
  }finally{first.world.free();}
  const resumed=create();
  try{
    assert.equal(resumed.quest.objective().target,resumed.quest.east);
    const june=resumed.target('Talk to June at the diner counter');
    assert.match(june.action(),/night shift/);
    assert.equal(records.has('distress-resolved'),false);
    const east=resumed.target('Check the old survey relay');
    assert.match(resumed.recorder.record(east),/Contact signal 74%/);
    assert.match(resumed.quest.objective().text,/Compare both samples/);
    assert.match(june.action(),/broken spring/);
    assert.ok(records.has('distress-resolved'));
    assert.equal(resumed.quest.objective(),null);
    assert.match(resumed.quest.answer(),/genuine call/);
  }finally{resumed.world.free();}
});

test('the runaway cooler enters the creek, can be restarted, and unlocks reusable trail bait',async()=>{
  const {BaitCooler}=await import('../src/bait-cooler.js');
  const {CampLife}=await import('../src/camp-life.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {makeTerrain,inCreek}=await import('../src/terrain.js');
  const {Walker,STEP}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const scene=new T.Scene();
    makeTerrain(scene,world,{floor:null,normal:null});
    const m=new Mechanics(world,new Walker(world,[15,2,7]),scene,new T.Scene());
    const records=new Map();
    const bag={records,record:(id,name)=>records.set(id,{name})};
    let ready=false;
    const quest=new BaitCooler(m,bag,()=>{},()=>ready);
    new CampLife(m,bag,()=>{});
    const pantry=[...m.fixed.values()].find(tag=>tag.name==='Check the pantry bait tin');
    assert.match(pantry.action(),/still waiting/);
    assert.match(quest.start(),/after the ford rescue/);
    ready=true;
    assert.match(quest.start(),/slips off the bank/);
    const camera=new T.PerspectiveCamera();
    let inWater=false;
    for(let i=0;i<180;i++){
      m.before(camera,{},{actions:new Set()});world.step(m.events);m.after();quest.tick(STEP);
      const p=quest.cooler.body.translation();
      inWater ||= p.y<quest.cooler.floatSurface&&inCreek(p.x,p.z);
    }
    assert.ok(inWater,'cooler should reach the water under normal physics');
    const first=quest.cooler;
    quest.tick(76);
    assert.equal(quest.cooler,null);
    assert.equal(m.items.has(first.collider.handle),false);
    quest.start();
    m.grab(quest.cooler);
    quest.tick(76);
    assert.equal(quest.objective().target,quest.drop);
    assert.match(quest.deliver(m.carried),/Cooler back/);
    assert.equal(m.carried,null);
    assert.match(pantry.action(),/Bait packed/);
    assert.match(pantry.action(),/already have bait/);
    assert.match(quest.start(),/is back/);
  }finally{world.free();}
});

test('Ed’s wagon can be winched or towed through the real ditch, with a recoverable attempt and a lasting shortcut',async()=>{
  const {WagonRecovery,recoveryNote,identifiedNote}=await import('../src/wagon-recovery.js');
  const {Diner}=await import('../src/diner.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {TowLine}=await import('../src/tow-line.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  for(const reel of [true,false]){
    const world=new R.World({x:0,y:-9.81,z:0});
    try{
      const scene=new T.Scene();
      const m=new Mechanics(world,new Walker(world,[2.6,height(2.6,-18.85)+.9,-18.85]),scene,new T.Scene());
      const pipeline=new AssetPipeline(scene,world);
      const models={archiveTruck:new T.Group(),fordRescueBracket:new T.Group(),receiver:new T.Group(),dinerMug:new T.Group()};
      makeTerrain(scene,world,{floor:null,normal:null});
      m.makeCar([-1,height(-1,-22.6)+.51,-22.6]);
      const records=new Map();
      const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
      let unlocked=false;
      const tow=new TowLine(m);
      const quest=new WagonRecovery(m,bag,tow,()=>{},pipeline,models,()=>unlocked);
      const barrier=quest.barrier.collider;
      const camera=new T.PerspectiveCamera();
      function aim(point,from){
        camera.position.copy(from);
        camera.lookAt(point);
        camera.updateMatrixWorld(true);
      }
      function step(throttle=0){
        m.before(camera,{x:0,z:throttle},{actions:new Set()});
        world.step(m.events);
        m.after();
        tow.tick(STEP,{z:throttle});
        quest.tick(STEP);
      }
      for(let i=0;i<90;i++)step();
      aim(quest.driver.clone().add(new T.Vector3(0,1.1,0)),m.walker.current.clone().add(new T.Vector3(0,.61,0)));
      assert.match(m.use(camera),/ford first/);
      unlocked=true;
      assert.match(m.use(camera),/Park south/);
      assert.ok(quest.objective());
      const loadPoint=()=>new T.Vector3().copy(quest.load.body.translation());
      function rig(){
        const p=loadPoint();
        aim(p,new T.Vector3(.75,height(.75,p.z)+1.49,p.z));
        assert.match(tow.select(camera),/First hook attached/);
        const car=new T.Vector3().copy(m.car.body.translation());
        aim(car,new T.Vector3(car.x+1.8,height(car.x+1.8,car.z)+1.49,car.z));
        assert.match(tow.select(camera),/Tow line rigged/);
        return car;
      }
      rig();
      if(reel){
        assert.match(tow.select(camera),/released/);
        quest.load.body.setTranslation(quest.home.clone().add(new T.Vector3(0,0,-1)),true);
        aim(quest.driver.clone().add(new T.Vector3(0,1.1,0)),m.walker.current.clone().add(new T.Vector3(0,.61,0)));
        assert.match(m.use(camera),/another pull/);
        assert.ok(loadPoint().distanceTo(quest.home)<.01);
        rig();
      }
      assert.match(m.use(camera),/Wagon controls/);
      if(reel)assert.match(tow.select(camera),/Winch reeling/);
      let taut=false;
      for(let i=0;i<480&&!records.has(recoveryNote);i++){
        step(reel?0:.29);
        taut ||= tow.taut;
      }
      assert.ok(taut,'the line takes up tension');
      assert.ok(records.has(recoveryNote),
        `${reel?'winch':'tow'} left the load at ${quest.load.visual.position.toArray()} with rope length ${tow.length}`);
      assert.equal(barrier.isValid(),false);
      assert.equal(quest.objective(),null);
      assert.equal(tow.joint,null);
      const reload=new WagonRecovery(m,bag,tow,()=>{},pipeline,models,()=>true);
      assert.equal(reload.barrier,undefined);
      assert.equal(reload.load,undefined);
      const diner=new Diner(m,{story:{area:0},ending:''},bag,pipeline,models);
      const note=[...m.fixed.values()].find(tag=>tag.name.includes('dispatch slip with June'));
      assert.match(note.action(),/his own tracks/);
      assert.ok(records.has(identifiedNote));
      assert.match(note.action(),/tell the calls apart/);
      assert.match(diner.counterStory(),/night shift/);
    }finally{world.free();}
  }
});

test('archive window lowers the authored dispatch case and preserves intact and damaged outcomes',async()=>{
  const {ArchiveWindow,dispatchLog,dispatchDamage,dispatchReceipt}=await import('../src/archive-window.js');
  const {Diner}=await import('../src/diner.js');
  const {WagonRecovery,recoveryNote}=await import('../src/wagon-recovery.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {TowLine}=await import('../src/tow-line.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  const {FoundersNight}=await import('../src/founders-night.js');
  await R.init();
  for(const safe of [true,false]){
    const world=new R.World({x:0,y:-9.81,z:0});
    try{
      const scene=new T.Scene();
      const m=new Mechanics(world,new Walker(world,[15,height(15,10)+.9,10]),scene,new T.Scene());
      const pipeline=new AssetPipeline(scene,world);
      const models={archiveTruck:new T.Group(),receiver:new T.Group(),dinerMug:new T.Group()};
      for(const [key,name] of [['archiveTapeCase','archive-tape-case'],['archiveLoadingBay','archive-loading-bay']]){
        const bytes=await readFile(new URL('../assets/'+name+'.glb',import.meta.url));
        models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
      }
      makeTerrain(scene,world,{floor:null,normal:null});
      const records=new Map();
      const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
      new FoundersNight(m,pipeline,models,bag,()=>{});
      const tow=new TowLine(m);
      const messages=[];
      const job=new ArchiveWindow(m,bag,tow,pipeline,models,message=>messages.push(message));
      const camera=new T.PerspectiveCamera();
      const aim=(point,x,z)=>{
        camera.position.set(x,height(x,z)+1.52,z);
        camera.lookAt(point);
        camera.updateMatrixWorld(true);
      };
      const step=(count=1)=>{
        for(let i=0;i<count;i++){
          m.before(camera,{}, {actions:new Set()});
          world.step(m.events);
          m.after();
          tow.tick(STEP);
          job.tick(STEP);
        }
      };
      step(1);
      aim(job.clerkPoint,15.45,8.7);
      assert.match(m.use(camera),/evacuation tape/);
      records.set('founders-original-tape',{});
      assert.match(m.use(camera),/stairs gave out/);
      step(30);
      const vecForCase=item=>new T.Vector3().copy(item.body.translation()).add(new T.Vector3(0,.24,0));
      aim(vecForCase(job.case),12.25,10.35);
      assert.match(tow.select(camera),/First hook/);
      aim(job.eye,12.25,10.35);
      assert.match(tow.select(camera),/Tow line rigged/);
      aim(job.control,14.65,10.48);
      assert.match(m.use(camera),/Feeding line/);
      if(safe){
        step(70);
        assert.match(m.use(camera),/brake holds/);
        const length=tow.length;
        step(25);
        assert.equal(tow.length,length);
        assert.match(m.use(camera),/Feeding line/);
        step(480);
        assert.ok(job.onCart(),JSON.stringify({p:job.case?.body.translation(),speed:job.case?.body.linvel(),length:tow.length,messages}));
        assert.match(tow.select(camera),/released/);
        aim(job.cart.clone().add(new T.Vector3(0,.13,0)),12.25,10.25);
        assert.match(m.use(camera),/Mercer signed/);
      }else{
        assert.match(tow.select(camera),/released/);
        step(280);
        assert.ok(records.has(dispatchDamage),JSON.stringify(job.case?.body.translation()));
        assert.equal(tow.joint,null);
        aim(job.clerkPoint,15.45,8.7);
        assert.match(m.use(camera),/zero-seven C/);
      }
      assert.equal(records.has(dispatchLog),safe);
      assert.equal(records.has(dispatchReceipt),!safe);
      const saved=new Map(JSON.parse(JSON.stringify([...records])));
      const reloadedBag={...bag,records:saved,record:(id,name,description)=>saved.set(id,{name,description})};
      const reloaded=new ArchiveWindow(m,reloadedBag,tow,pipeline,models,()=>{});
      assert.ok(reloaded.finished());
      assert.equal(reloaded.case,undefined);
      assert.equal(reloaded.objective(),null);
      saved.set(recoveryNote,{});
      new Diner(m,{story:{area:0},ending:''},reloadedBag,pipeline,models);
      const ledger=[...m.fixed.values()].find(tag=>tag.name.includes('dispatch slip with June'));
      assert.match(ledger.action(),safe?/Mercer sent Ed/:/can’t tell who ordered him/);
      const wagon=new WagonRecovery(m,reloadedBag,tow,()=>{},pipeline,models,()=>true);
      assert.match(wagon.speak(),safe?/bridge crew/:/never saw who signed/);
    }finally{world.free();}
  }
});

test('boar signs lead to a safe lookout and creek stew supports bait, a retry and a separate diner reward',async()=>{
  const {CreekWildlife}=await import('../src/creek-wildlife.js');
  const {Wildlife}=await import('../src/wildlife.js');
  const {CampLife}=await import('../src/camp-life.js');
  const {Diner}=await import('../src/diner.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const scene=new T.Scene(),walker=new Walker(world,[0,3,0]);
    const m=new Mechanics(world,walker,scene,new T.Scene());
    const pipeline=new AssetPipeline(scene,world);
    const records=new Map();
    const bag={records,record:(id,name,description)=>records.set(id,{name,description}),forget:id=>records.delete(id)};
    const camp=new CampLife(m,bag,()=>{});
    const creek=new CreekWildlife(m,bag,()=>{},()=>{});
    creek.installBoarTrail();
    const wildlife=new Wildlife(m,pipeline,new T.Group(),bag,()=>{});
    new Diner(m,{story:{area:0},ending:''},bag,pipeline,{receiver:new T.Group(),dinerMug:new T.Group()});
    const act=name=>[...m.fixed.values()].find(tag=>tag.name===name).action();
    const sod=[...m.fixed.values()].filter(tag=>tag.name==='Inspect the torn sod');
    assert.match(sod[0].action(),/Follow the marks/);
    assert.match(sod[1].action(),/Bear west/);
    walker.current.copy(creek.overlook);
    creek.tick(.1);
    assert.equal(creek.chargeTime,0);
    assert.match(act('Watch the boar from the survey stake'),/around its feeding gully/);
    assert.ok(records.has('boar-bank-watch'));

    const [rabbit]=wildlife.animals;
    const packMeat=()=>{
      rabbit.state='alive';
      wildlife.hit(rabbit);
      assert.match(wildlife.use(rabbit),/Meat packed/);
    };
    act('Take camp ingredients');
    packMeat();
    rabbit.state='alive';
    assert.match(act('Set meat bait by the cottontail trail'),/Bait set/);
    assert.ok(!records.has('cottontail-meat')&&records.has('camp-ingredients'));
    for(let i=0;i<170;i++)wildlife.tick(.1);
    assert.ok(records.has('cottontail-track-study'));
    const cook=()=>act('Cook creek stew in the stockpot');
    assert.match(cook(),/one portion/);
    assert.ok(records.has('camp-ingredients'));
    packMeat();
    assert.match(cook(),/Stockpot on/);
    assert.ok(!records.has('camp-ingredients')&&!records.has('cottontail-meat'));
    camp.tick(8);
    assert.match(cook(),/still thin/);
    camp.tick(13);
    assert.match(cook(),/scorched/);
    assert.ok(!records.has('camp-meal'));
    for(let batch=0;batch<2;batch++){
      act('Take camp ingredients');
      packMeat();
      cook();
      camp.tick(12);
      assert.match(cook(),/Stew packed/);
      if(!batch){
        records.set('diner-hot-plate',{});
        assert.match(act('Share a hot plate with June'),/two thermoses/);
        assert.ok(records.has('diner-creek-stew')&&!records.has('camp-meal'));
      }
    }
    assert.match(act('Share a hot plate with June'),/Keep this pot/);
    assert.ok(records.has('camp-meal'));
    camp.eat();
    assert.equal(camp.energy,260);
  }finally{world.free();}
});

test('the storehouse relay can be reached through the flooded vent or from the grapple ledge',async()=>{
  const {StorehouseRelay,relayRecording,relayComparison,relayCallSign}=await import('../src/storehouse-relay.js');
  const {ArchiveWindow,dispatchLog,dispatchReceipt}=await import('../src/archive-window.js');
  const {Diner}=await import('../src/diner.js');
  const {WagonRecovery}=await import('../src/wagon-recovery.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {Workshop}=await import('../src/workshop.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  for(const vent of [true,false]){
    const world=new R.World({x:0,y:-9.81,z:0});
    try{
      const scene=new T.Scene(),walker=new Walker(world,[10.22,height(10.22,5.68)+.85,5.68]);
      const m=new Mechanics(world,walker,scene,new T.Scene());
      const pipeline=new AssetPipeline(scene,world),receiver=new T.Group();
      makeTerrain(scene,world,{floor:null,normal:null});
      const records=new Map();
      const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
      const crawler=new Workshop(m,bag);
      const sounds=[];
      const room=new StorehouseRelay(m,bag,crawler.robot,pipeline,receiver,p=>sounds.push(p));
      const archive=new ArchiveWindow(m,bag,{},pipeline,{receiver},()=>{});
      archive.relayBrief=()=>room.brief();
      assert.match(archive.clerk(),/evacuation tape/);
      records.set(vent?dispatchLog:dispatchReceipt,{});
      assert.match(archive.clerk(),/downhill behind the bay/);
      const camera=new T.PerspectiveCamera();
      const aim=point=>{
        camera.position.copy(walker.current).add(new T.Vector3(0,.58,0));
        camera.lookAt(point);
        camera.updateMatrixWorld(true);
      };
      const walk=(z,pull=null)=>walker.step({x:0,z,pull},0,m.events);
      assert.match(room.listen(),/Free the service door/);
      if(vent){
        walker.teleport(room.control.toArray());
        assert.match(room.toggle(),/Crawler connected/);
        room.step({x:0,z:1},.94);
        assert.match(room.step({x:-1,z:1},.3),/hit floodwater/);
        assert.equal(crawler.robot.visible,false);
        assert.match(room.toggle(),/Crawler connected/);
        assert.equal(room.z,2.24);
        assert.match(room.toggle(),/recalled/);
        room.toggle();
        for(let i=0;i<116;i++)room.step({x:0,z:1},STEP);
        for(let i=0;i<95;i++)room.step({x:-1,z:0},STEP);
        assert.match(room.use(),/pulls the latch/);
        assert.equal(room.pullLine.visible,true);
        assert.equal(crawler.robot.visible,false);
      }else{
        walk(0);
        aim(room.ring);
        assert.match(m.grapple(camera),/Land on the ledge/);
        for(let i=0;i<95;i++)walk(0,m.anchor);
        assert.ok(walker.current.y>room.ledge.y+.48,JSON.stringify(walker.current));
        aim(room.ring);
        assert.match(m.use(camera),/roof release frees/);
        m.grapple(camera);
      }
      assert.equal(room.door.collider.isEnabled(),false);
      assert.match(room.objective().text,/Play the storehouse/);
      walker.teleport([10.18,height(10.18,5.5)+.87,5.5]);
      for(let i=0;i<73;i++)walk(1);
      assert.ok(walker.current.z<4.4,JSON.stringify(walker.current));
      aim(room.cabinet);
      assert.match(m.use(camera),/Tower Two to Birch Seven/);
      assert.equal(sounds.length,1);
      assert.equal(room.pullLine.visible,false);
      assert.ok(records.has(relayRecording));
      assert.equal(room.objective(),null);

      const diner=new Diner(m,{story:{area:0},ending:''},bag,pipeline,{receiver,dinerMug:new T.Group()});
      assert.ok(diner);
      const ledger=[...m.fixed.values()].find(tag=>tag.name.startsWith('Compare Ed'));
      if(vent){
        assert.match(ledger.action(),/Mercer signed the exception/);
        assert.ok(records.has(relayComparison));
      }else{
        const ed=new WagonRecovery(m,bag,{},()=>{},pipeline,{archiveTruck:new T.Group(),fordRescueBracket:new T.Group()},()=>true);
        assert.match(ed.speak(),/Birch Seven was me/);
        assert.ok(records.has(relayCallSign)&&!records.has(relayComparison));
      }
      const saved=new Map(JSON.parse(JSON.stringify([...records])));
      const reloaded=new StorehouseRelay(m,{...bag,records:saved},crawler.robot,pipeline,receiver,()=>{});
      assert.equal(reloaded.door.collider.isEnabled(),false);
      assert.equal(reloaded.objective(),null);
    }finally{world.free();}
  }
});

test('crossing statements produce four saved reports and reopen after a later rescue',async()=>{
  const {CrossingReport}=await import('../src/crossing-report.js');
  for(const ending of ['seal','hold']){
    const chapters={ending,story:{area:0},family:new T.Vector3()};
    const records=new Map();
    const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
    let boothRead=false;
    const diner={objective:()=>boothRead?null:{text:'Check the booth'}};
    const address={mailbox:new T.Vector3()};
    const finale={choice:'public',bulletin:new T.Vector3()};
    const report=new CrossingReport(chapters,bag,diner,address,finale);
    assert.equal(report.objective(),null);
    boothRead=true;
    for(const returned of [false,true]){
      if(returned)records.set('extraction-return',true);
      assert.equal(report.broadcast(),'');
      assert.equal(report.objective().target,chapters.family);
      assert.match(report.collect('family'),returned?/Cricket/:/sister/);
      assert.equal(report.broadcast(),'');
      assert.equal(report.objective().target,address.mailbox);
      assert.match(report.collect('resident'),returned?/chair/:/nine/);
      assert.equal(report.objective().target,finale.bulletin);
      const text=report.broadcast();
      assert.match(text,returned?ending==='hold'?/unconfirmed/:/receiving him privately/:/remains (listed as )?missing/);
      assert.equal(report.objective(),null);
      const saved=new Map(JSON.parse(JSON.stringify([...records])));
      const loaded=new CrossingReport(chapters,{...bag,records:saved},diner,address,finale);
      assert.equal(loaded.objective(),null);
      assert.match(loaded.broadcast(),/^Foxglove report/);
    }
  }
});

test('the last Echo hoofprint unlocks a repeatable survey comparison and a ranger follow-up',async()=>{
  const {CreekWildlife}=await import('../src/creek-wildlife.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const records=new Map();
    const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
    const mechanics=new Mechanics(world,new Walker(world,[0,2,0]),new T.Scene(),new T.Scene());
    let calls=0;
    const wildlife=new CreekWildlife(mechanics,bag,()=>{},()=>calls++);
    wildlife.installEchoTrail();
    const tag=name=>[...mechanics.fixed.values()].find(x=>x.name===name);
    const post=tag('Inspect the creek survey post');
    assert.match(post.contact().message,/last hoofprint/);
    mechanics.walker.current.copy(wildlife.trackEnd);
    wildlife.tick(2);
    assert.equal(calls,1);
    assert.match(tag('Inspect the last Echo hoofprint').action(),/Use Mic/);
    assert.equal(wildlife.objective().target,wildlife.echoPost);
    assert.equal(post.contact().strength,0);
    assert.equal(calls,2);
    assert.ok(records.has('echo-deer-relay'));
    assert.match(wildlife.rangerAccount(),/knock you can feel/);
    assert.equal(wildlife.rangerAccount(),'');
    assert.equal(wildlife.objective(),null);
  }finally{world.free();}
});

test('the sheriff signs once after corroboration and honors the earlier disclosure choice',async()=>{
  const {Finale}=await import('../src/finale.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  const {plots}=await import('../src/terrain.js');
  await R.init();
  for(const choice of ['public','private']){
    const world=new R.World({x:0,y:-9.81,z:0});
    try{
      const scene=new T.Scene();
      const mechanics=new Mechanics(world,new Walker(world,[0,2,0]),scene,new T.Scene());
      const records=new Map();
      let writes=0;
      const bag={records,record:(id,name,description)=>{writes++;records.set(id,{name,description});}};
      const finale=Object.assign(Object.create(Finale.prototype),
        {mechanics,scene,bag,stage:3,choice,flood:0,lookout:new T.Vector3()});
      finale.installTownRounds(plots[1]);
      finale.updateTown(27);
      const sheriff=[...mechanics.fixed.values()].find(x=>x.name==='Speak to the sheriff');
      assert.match(sheriff.action(),/date mismatch/);
      records.set('timeline-conflict',true);
      assert.match(sheriff.action(),/used the tape cutoff/);
      assert.match(sheriff.action(),choice==='public'?/public ledger/:/family gets to read it first/);
      assert.equal(writes,1);
      assert.match(records.get('sheriff-amended-report').description,choice==='public'?/public ledger/:/family the first copy/);
      records.set('restored-reel',true);
      const projectionist=[...mechanics.fixed.values()].find(x=>x.name==='Speak to the projectionist');
      assert.match(projectionist.action(),/reel stays here/);
      finale.updateTown(9);
      assert.match(projectionist.action(),choice==='public'?/send a print/:/family see it first/);
      assert.ok(records.has('projectionist-screening'));
    }finally{world.free();}
  }
});

test('the arch aftermath delivers the family copy or mounts a recoverable lamp and compares the survivor’s evidence',async()=>{
  const {CrossingAftermath}=await import('../src/crossing-aftermath.js');
  const {CrossingReport}=await import('../src/crossing-report.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {AssetPipeline}=await import('../src/assets.js');
  await R.init();
  for(const ending of ['seal','hold']){
    const world=new R.World({x:0,y:-9.81,z:0});
    try{
      const scene=new T.Scene(),realm=new T.Scene();
      const walker=new Walker(world,[140,.84,7]);
      const mechanics=new Mechanics(world,walker,scene,realm);
      mechanics.staticBox([48,.55,51],[140,-.29,-4],0x271e49,1);
      const pipeline=new AssetPipeline(scene,world);
      const bytes=await readFile(new URL('../assets/camp-lantern.glb',import.meta.url));
      const models={lantern:(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene};
      const chapters={ending,story:{area:0,gates:[new T.Vector3(),new T.Vector3(140,0,11)]},family:new T.Vector3()};
      const records=new Map([['moms-original',true]]);
      const bag={records,record:(id,name,description)=>records.set(id,{name,description})};
      const report=new CrossingReport(chapters,bag,{objective:()=>null},{clockPoint:new T.Vector3()},{});
      const tones=[];
      const quest=new CrossingAftermath(mechanics,bag,report,pipeline,models,p=>tones.push(p));
      assert.match(quest.restock(),/once both accounts are filed/);
      report.collect('family');report.collect('resident');report.broadcast();
      if(ending==='seal'){
        assert.match(quest.radio(),/family copy/);
        assert.match(quest.objective().text,/Deliver the report/);
        assert.match(quest.family(),/folds the copy/);
        assert.match(quest.radio(),/has their copy/);
      }else{
        assert.match(quest.radio(),/gear rack/);
        assert.match(quest.objective().text,/Cross the arch/);
        mechanics.changeArea(1);
        assert.match(quest.restock(),/on the rack/);
        const lost=quest.lamp;
        mechanics.remove(lost);
        assert.match(quest.restock(),/on the rack/);
        world.step(mechanics.events);
        const camera=new T.PerspectiveCamera();
        const aim=(point,eye)=>{
          camera.position.copy(eye);camera.lookAt(point);camera.updateMatrixWorld(true);
        };
        aim(new T.Box3().setFromObject(quest.lamp.visual).getCenter(new T.Vector3()),new T.Vector3(140,1.43,7));
        assert.match(mechanics.use(camera),/Carrying/);
        assert.match(quest.objective().text,/Mount/);
        const move={x:0,z:0,actions:new Set()};
        for(let i=0;i<20;i++){
          mechanics.before(camera,move,{actions:move.actions});
          world.step(mechanics.events);mechanics.after();
        }
        aim(quest.socket,quest.socket.clone().add(new T.Vector3(0,.6,1.5)));
        assert.match(mechanics.use(camera),/Far bank confirmed/);
        assert.equal(mechanics.carried,null);
        assert.ok(quest.fixedLamp.visible);
        assert.equal(tones.length,1);
        mechanics.changeArea(0);
        assert.match(quest.radio(),/lamp is lit/);
      }
      assert.match(quest.compare(),/can’t tell you who/);
      assert.equal(quest.objective(),null);
      records.set('extraction-return',true);
      assert.equal(quest.interview(),'','the amended report is first');
      report.collect('family');report.collect('resident');report.broadcast();
      assert.match(quest.compare(),/draw his route/);
      assert.match(quest.interview(),/broken board/);
      assert.match(quest.compare(),/stopped clock/);
      assert.match(quest.inspectClock(),/Take the sketch/);
      assert.match(quest.compare(),/put him there/);
      assert.equal(quest.objective(),null);
      const persisted=new Map(JSON.parse(JSON.stringify([...records])));
      const reloadedBag={...bag,records:persisted};
      const reloadedReport=new CrossingReport(chapters,reloadedBag,report.diner,report.address,report.finale);
      const reloaded=new CrossingAftermath(mechanics,reloadedBag,reloadedReport,pipeline,models,()=>{});
      assert.equal(reloaded.fixedLamp.visible,ending==='hold');
      assert.equal(reloaded.objective(),null);
      assert.equal(chapters.ending,ending);
    }finally{world.free();}
  }
});

test('wagon rack fits two compact loads, rejects bulk, straps both and unloads either safely',async()=>{
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  try{
    const scene=new T.Scene();
    const m=new Mechanics(world,new Walker(world,[0,1,2]),scene,new T.Scene());
    m.makeCar([0,1,0]);
    const pack=()=>m.dynamic({position:[0,1,2],name:'Small tin',size:[.4,.28,.4],
      visual:new T.Mesh(new T.BoxGeometry(.4,.28,.4),new T.MeshBasicMaterial()),
      shape:R.ColliderDesc.cuboid(.2,.14,.2)});
    const one=pack(),two=pack();
    m.grab(one);
    assert.match(m.loadCargo(one),/loaded/);
    m.grab(two);
    assert.match(m.loadCargo(two),/loaded/);
    assert.ok(m.isCargo(one)&&m.isCargo(two));
    assert.ok(two.visual.position.x-one.visual.position.x>.4);
    assert.ok(!one.body.isEnabled()&&!two.body.isEnabled());
    const bulky=m.crate([0,1,2]);
    m.grab(bulky);
    assert.match(m.loadCargo(bulky),/one bulky load or two compact/);
    m.release();
    assert.match(m.toggleStrap(),/padded rack/);
    m.driving=true;
    m.cargoSpeed=12;
    m.shiftCargo();
    assert.equal(m.cargoItems().length,2);
    m.driving=false;
    assert.match(m.unloadCargo(),/Carrying/);
    assert.equal(m.carried,one);
    assert.equal(m.cargo,two);
    assert.ok(one.body.isEnabled()&&!two.body.isEnabled());
    m.release();
    m.remove(two);
    assert.equal(m.cargoItems().length,0);
    for(let i=0;i<64;i++)m.dynamic({position:[0,2,2],life:2,shape:R.ColliderDesc.ball(.04)});
    assert.equal(m.debris.length,60);
    assert.ok(m.items.has(bulky.collider.handle));
  }finally{world.free();}
});


test('raised cabin porch supports meet the grade and use the same yaw for visible and solid faces',async()=>{
  const {supportCabin}=await import('../src/cabin-supports.js');
  const {cabinX,cabinY,cabinZ,height}=await import('../src/terrain.js');
  const supports=[];
  const mechanics={staticBox(size,position){
    const support={size,position,visual:{rotation:{}},collider:{setRotation(q){support.quaternion=q;}}};
    supports.push(support);
    return support;
  }};
  const yaw=Math.PI/2;
  supportCabin(mechanics,[cabinX,cabinY,cabinZ],1,yaw);
  assert.equal(supports.length,5);
  for(const {size:[,depth],position:[x,y,z],visual,quaternion} of supports){
    assert.ok(Math.abs(y-depth/2-(height(x,z)-.085))<1e-6);
    assert.equal(visual.rotation.y,yaw);
    assert.ok(Math.abs(quaternion.y-Math.SQRT1_2)<1e-6);
  }
  assert.ok(supports.some(({position:[x,,z]})=>Math.abs(x-cabinX-4.49)<1e-6&&Math.abs(z-cabinZ)<1e-6));
});

test('wet boots leave alternating marks on walkable surfaces and keep a bounded trail after reload',async()=>{
  const {Bootprints}=await import('../src/bootprints.js');
  let saved=null;
  const storage={getItem:()=>saved,setItem:(key,value)=>{saved=value;}};
  const prints=new Bootprints(new T.Scene(),storage);
  const position=new T.Vector3(2,.1,4);
  prints.step(position,0,false,true);
  prints.step(position,0,true,true);
  assert.equal(prints.mesh.count,0);
  prints.step(position,0,false,true);
  prints.step(position,0,false,true);
  assert.deepEqual(prints.prints.map(print=>print[0]),[2.1,1.9]);
  prints.step(position,0,false,false);
  assert.equal(prints.mesh.count,2);
  for(let i=0;i<8;i++){
    prints.step(position,0,true,true);
    for(let step=0;step<10;step++)prints.step(position,0,false,true);
  }
  assert.equal(prints.mesh.count,48);
  const restored=new Bootprints(new T.Scene(),storage);
  assert.deepEqual(restored.prints,prints.prints);
  assert.equal(restored.mesh.count,48);
});


test('the wagon brake overrides held throttle and a sensor beside the door does not prevent exit',async t=>{
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const walker=new Walker(world,[6,.88,0]);
  const mechanics=new Mechanics(world,walker,new T.Scene(),new T.Scene());
  mechanics.staticBox([36,.2,36],[0,-.1,0],0x594e42);
  mechanics.makeCar([0,.5,0]);
  walker.body.setEnabled(false);
  mechanics.driving=true;
  const car=mechanics.car.body;
  car.setLinvel({x:2.5,y:0,z:-8},true);
  const movement={x:0,z:1,drift:true,brake:true};
  for(let i=0;i<30;i++){
    mechanics.drive(movement);
    world.step(mechanics.events);
  }
  assert.ok(Math.hypot(car.linvel().x,car.linvel().z)<1);
  const {x,z}=car.translation();
  world.createCollider(R.ColliderDesc.ball(.6).setTranslation(x-2.05,.88,z).setSensor(true));
  world.createCollider(R.ColliderDesc.ball(.6).setTranslation(x+2.05,.88,z).setSensor(true));
  world.step(mechanics.events);
  assert.equal(mechanics.exitCar(),'Exited wagon.');
  assert.equal(mechanics.driving,false);
});


test('the rescue winch recovers from a shelf strike, hauls the stretcher, and lands the rider',async t=>{
  const {RescueLine}=await import('../src/rigging.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
  t.after(()=>{globalThis.document=previous;});
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const walker=new Walker(world,[0,0,0]);
  const mechanics=new Mechanics(world,walker,new T.Scene(),new T.Scene());
  const messages=[];
  let completed=false;
  const line=new RescueLine(mechanics,message=>messages.push(message),()=>true,
    ()=>completed,()=>{completed=true;});
  assert.match(line.start(),/Haul forward/);
  line.step({x:0,z:0,jump:true},STEP);
  for(let frame=0;frame<600&&line.active;frame++)line.step({x:0,z:1},STEP);
  assert.match(messages.at(-1),/stretcher hit the shelf/);
  assert.equal(completed,false);
  line.start();
  for(let frame=0;frame<600&&line.active;frame++)line.step({x:0,z:1},STEP);
  assert.equal(completed,true);
  assert.match(line.start(),/release the trolley/);
  for(let frame=0;frame<90;frame++)line.step({x:0,z:1},STEP);
  const speed=line.speed;
  for(let frame=0;frame<15;frame++)line.step({x:0,z:-1},STEP);
  assert.ok(line.speed<speed);
  for(let frame=0;frame<600&&line.active;frame++)line.step({x:0,z:1},STEP);
  assert.match(messages.at(-1),/Clipped off at the landing/);
  assert.ok(walker.current.distanceTo(line.bank(line.landing.x,line.landing.z+1.3,.88))<.001);
});


test('the chase camera clears the wagon roof and ignores interaction triggers near its boom',async t=>{
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker}=await import('../src/walker.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const mechanics=new Mechanics(world,new Walker(world,[8,5,8]),new T.Scene(),new T.Scene());
  mechanics.makeCar([0,4,0]);
  const camera=new T.PerspectiveCamera();
  world.createCollider(R.ColliderDesc.ball(1).setTranslation(0,5.6,1.2).setSensor(true));
  world.step(mechanics.events);
  mechanics.wagonView(camera);
  assert.ok(camera.position.z>4);
  mechanics.staticBox([5,4,.2],[0,4,1.75],0x554436);
  world.step(mechanics.events);
  mechanics.wagonView(camera);
  assert.ok(camera.position.y>7 && camera.position.z<1.7);
});

test('Storm Gate has a physical winch route, a recoverable crawler route and a witness payoff',async t=>{
  const {FloodedHouse,floodIdentified,floodFiled}=await import('../src/flooded-house.js');
  const {SalvageClock}=await import('../src/salvage-street.js');
  const {TowLine}=await import('../src/tow-line.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {height,makeTerrain}=await import('../src/terrain.js');
  await R.init();
  for(const route of ['winch','crawler'])await t.test(route,async sub=>{
    const world=new R.World({x:0,y:-9.81,z:0});
    world.timestep=STEP;
    sub.after(()=>world.free());
    const scene=new T.Scene(),walker=new Walker(world,[-35,4,27]);
    const m=new Mechanics(world,walker,scene,new T.Scene());
    makeTerrain(scene,world,{floor:null,normal:null});
    const pipeline=new AssetPipeline(scene,world);
    const models={};
    for(const [key,file] of [['floodKey','storm-gate-key'],['fordRescueBracket','ford-rescue-bracket']]){
      const bytes=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
      models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
    }
    const records=new Map();
    const bag={records,record:(key,name,description)=>records.set(key,{name,description})};
    const clock=new SalvageClock();
    const control=new T.Vector3(-31,2,34);
    const salvage={clock,control};
    const tow=new TowLine(m),robot=new T.Group();
    scene.add(robot);
    const messages=[];
    const quest=new FloodedHouse(m,bag,salvage,tow,robot,pipeline,models,message=>messages.push(message));
    assert.equal(quest.speak(),'');
    records.set('second-address-filed',{});
    assert.match(quest.speak(),/cork float/);
    assert.equal(quest.objective().target,control);
    assert.equal(quest.gate.collider.isEnabled(),true);
    clock.start();
    quest.tick();
    for(let frame=0;frame<30;frame++)world.step(m.events);
    if(route==='winch'){
      const x=quest.home.x,z=quest.home.z+4;
      m.makeCar([x,height(x,z)+.59,z]);
      const camera=new T.PerspectiveCamera();
      const aim=point=>{
        camera.position.copy(point).add(new T.Vector3(0,2,0));
        camera.lookAt(point);
        camera.updateMatrixWorld(true);
      };
      world.step(m.events);
      aim(new T.Vector3().copy(quest.jam.body.translation()));
      assert.match(tow.select(camera),/First hook attached/);
      aim(new T.Vector3().copy(m.car.body.translation()));
      assert.match(tow.select(camera),/Tow line rigged/);
      m.driving=true;
      walker.body.setEnabled(false);
      assert.match(tow.select(camera),/Winch reeling/);
      for(let frame=0;frame<480&&!quest.isOpen;frame++){
        world.step(m.events);
        tow.tick(STEP,{z:0});
        quest.tick();
      }
      m.driving=false;
      walker.body.setEnabled(true);
      tow.clear();
    }else{
      walker.teleport(quest.control.clone().add(new T.Vector3(0,.2,0)).toArray());
      assert.match(quest.toggle(),/Crawler connected/);
      for(let i=0;i<42;i++)quest.step({x:0,z:1},STEP);
      assert.match(quest.step({x:-1,z:0},.6),/tipped into the sump/);
      assert.equal(quest.active,false);
      assert.match(quest.toggle(),/Crawler connected/);
      clock.advance(86);
      quest.tick();
      assert.equal(quest.active,false,'reflood recalls the active crawler');
      clock.start();
      quest.tick();
      quest.toggle();
      for(let i=0;i<115;i++)quest.step({x:0,z:1},STEP);
      for(let i=0;i<137;i++)quest.step({x:-1,z:0},STEP);
      assert.match(quest.use(),/gate is clear/);
    }
    assert.equal(quest.gate.collider.isEnabled(),false,JSON.stringify(quest.jam?.body.translation()));
    assert.equal(records.get('flood-house-gate-open').description,route);
    quest.tick();
    const lost=quest.key;
    clock.advance(86);
    quest.tick();
    assert.ok(!m.items.has(lost.collider.handle));
    clock.start();
    quest.tick();
    assert.notEqual(quest.key,lost);
    assert.match(quest.key.name,/cork float/);
    const camera=new T.PerspectiveCamera();
    const x=quest.shelf.x,z=quest.base.z+2.35;
    walker.teleport([x,height(x,z)+.85,z]);
    for(let i=0;i<140&&walker.current.z>quest.shelf.z+1.3;i++)walker.step({x:0,z:1},0,m.events);
    assert.ok(walker.current.z<quest.base.z+.7,'the open storm gate must admit a walking player');
    camera.position.copy(walker.current).add(new T.Vector3(0,.58,0));
    camera.lookAt(new T.Vector3().copy(quest.key.body.translation()).add(new T.Vector3(0,.063,0)));
    camera.updateMatrixWorld(true);
    assert.match(m.use(camera),/Carrying Storm gate key/);
    assert.match(quest.identify(quest.key),/Cricket/);
    assert.ok(records.has(floodIdentified));
    assert.equal(m.carried,null);
    assert.match(quest.compare(''),/relief porch/);
    assert.ok(records.has(floodFiled));
    assert.match(quest.compare('seal'),/Cricket/);
    assert.match(quest.compare('hold'),/Two check-ins/);
    const restored=new FloodedHouse(m,bag,salvage,tow,robot,pipeline,models,()=>{});
    restored.tick();
    assert.equal(restored.gate.collider.isEnabled(),false);
    assert.equal(restored.key,undefined);
    assert.equal(restored.objective(),null);
  });
});

test('Flood Watch Three lowers a physical bridge, admits the player, and corroborates both endings',async t=>{
  const {FloodWatch,watchCompared}=await import('../src/flood-watch.js');
  const {Mechanics}=await import('../src/mechanics.js');
  const {Walker,STEP}=await import('../src/walker.js');
  const {AssetPipeline}=await import('../src/assets.js');
  const {makeTerrain,height}=await import('../src/terrain.js');
  await R.init();
  const world=new R.World({x:0,y:-9.81,z:0});
  t.after(()=>world.free());
  const scene=new T.Scene(),walker=new Walker(world,[22,height(22,-27)+.91,-27]);
  const m=new Mechanics(world,walker,scene,new T.Scene());
  makeTerrain(scene,world,{floor:null,normal:null});
  const pipeline=new AssetPipeline(scene,world);
  const models={};
  for(const [key,file] of [['watchStation','flood-watch-station'],['watchLog','flood-watch-log'],['lantern','camp-lantern']]){
    const bytes=await readFile(new URL('../assets/'+file+'.glb',import.meta.url));
    models[key]=(await pipeline.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
  }
  const records=new Map();
  const bag={records,record:(key,name,description)=>records.set(key,{name,description})};
  const messages=[];
  let ending='';
  const watch=new FloodWatch(m,bag,pipeline,models,message=>messages.push(message),()=>ending);
  const camera=new T.PerspectiveCamera();
  const aim=point=>{
    camera.position.copy(walker.current).add(new T.Vector3(0,.58,0));
    camera.lookAt(point);
    camera.updateMatrixWorld(true);
  };
  const step=(move={x:0,z:0})=>{
    walker.step(move,0,m.events);
    m.after();watch.tick();
  };
  assert.equal(watch.brief(),'');
  assert.match(watch.crank(),/compare both relay samples/);
  records.set('distress-resolved',{});
  assert.match(watch.brief(),/two relay bearings/);
  assert.ok(watch.objective());
  const approach=[24.4,height(24.4,-11)+.90,-11];
  walker.teleport(approach);
  world.step(m.events);
  aim(watch.ring);
  assert.match(m.grapple(camera),/Service ring attached/);
  assert.ok(m.anchor.y>watch.ledge.y+1);
  for(let i=0;i<180&&walker.current.y<10.2;i++){
    walker.step({x:0,z:0,pull:m.anchor},0,m.events);m.after();watch.tick();
  }
  assert.ok(walker.current.y>10.1,'the grapple must lift the player to the service landing');
  m.anchor=null;
  walker.teleport([22,height(22,-27)+.91,-27]);
  for(let i=0;i<240&&walker.current.z<-15.3;i++)step({x:0,z:-1});
  assert.ok(walker.current.y>9.8,'the ramp must reach the winch landing '+walker.current.toArray());
  aim(watch.winch);
  assert.match(m.use(camera),/feeds out cable/);
  for(let i=0;i<600&&!records.has('watch-bridge-open');i++)step();
  assert.ok(records.has('watch-bridge-open'),'bridge angle '+watch.angle()+' '+JSON.stringify(watch.bridgeBody.translation()));
  assert.match(messages.at(-1),/crossing is open/);
  for(let i=0;i<420&&walker.current.z<14.5;i++)step({x:0,z:-1});
  assert.ok(walker.current.z>14,'the player must cross both the hinged and fixed bridge '+walker.current.toArray());
  assert.ok(walker.current.y>9,'the route stays above the creek');
  // Return from the north bank to the watch room through its ordinary doorway.
  for(let i=0;i<400&&walker.current.z>-8.2;i++)step({x:0,z:1});
  for(let i=0;i<120&&walker.current.x<25;i++)step({x:1,z:0});
  for(let i=0;i<100&&walker.current.z<-6.8;i++)step({x:0,z:-1});
  aim(watch.logPoint);
  assert.match(m.use(camera),/Watch Three/,'pose '+walker.current.toArray()+' hit '+JSON.stringify(m.target(camera)));
  assert.equal(watch.log.visible,false);
  assert.equal(watch.compare(),'');
  records.set('flood-house-filed',{});
  assert.match(watch.compare(),/Two places/);
  assert.ok(records.has(watchCompared));
  ending='hold';
  assert.match(watch.aftermath(),/Watch Three, high-bank porch/);
  ending='seal';
  assert.match(watch.aftermath(),/Cricket/);
  assert.ok(records.has('watch-log-family-copy'));
  const restored=new FloodWatch(m,bag,pipeline,models,()=>{},()=>ending);
  assert.equal(restored.log.visible,false);
  assert.equal(restored.started,true);
  assert.ok(Math.abs(restored.angle())<.001);
  assert.equal(restored.objective(),null);
  assert.equal(watch.objective(),null);
  const count=records.size;
  watch.aftermath();
  assert.equal(records.size,count);
});
