import * as T from 'three'
import {predators} from './predators.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,PI}=Math,clamp=T.MathUtils.clamp
const targets=[
 {label:'Jetty from above',point:V(0,3.5,134),approach:V(54,161,134),range:230},
 {label:'Hiro Yoshida',point:V(10,-4.3,11.39),approach:V(10,-3.9,18.5),range:9},
 {label:'Reef chain',point:V(45,-5.6,0),approach:V(45,-3.5,5),range:9},
 {label:'Historic anchor',point:V(-130,-4.88,-5),approach:V(-130,-3.7,.2),range:9}
]
export function mission(scene,camera,drone,bed,reset,orient,message){
 const wildlife=predators(T,scene,bed),p=drone.root.position, report=$('report'),duration=240
 let state='free',selected=0,health=100,battery=duration,photos={},shoot=false,ready=-1,attack,sharkClock,gullClock,sinking=0,loss,hitCooldown=0
 const list=$('targets')
 list.innerHTML=targets.map((q,i)=>'<button title="Face this subject">'+q.label+'<span id="d'+i+'"></span></button>').join('')
 const rows=list.querySelectorAll('button')
 rows.forEach((b,i)=>b.onclick=()=>{if(state==='free')brief();else if(state==='live'&&!photos[i]){selected=i;face()}})
 function face(){
 const pt=targets[selected],close=p.y<0&&p.distanceTo(pt.point)<14,goal=close?pt.point:pt.approach
 if(!selected&&p.y>=38){orient(atan2(p.x,p.z-134),atan2(3.5-p.y,hypot(p.x,p.z-134)),true);return}
 orient(atan2(p.x-goal.x,p.z-goal.z),close?atan2(goal.y-p.y,hypot(p.x-goal.x,p.z-goal.z)):-.13,true)
 }
 function display(label,title,story,action,album=false){
 $('status').textContent=label;$('title').textContent=title;$('story').textContent=story
 $('album').innerHTML=album?Object.entries(photos).map(([i,url])=>'<a href="'+url+'" download="Noarlunga-'+i+'.jpg"><img alt="'+targets[i].label+'" src="'+url+'"><span>'+targets[i].label+'　↓</span></a>').join(''):''
 $('launch').textContent=action;$('free').textContent='Free flight'
 report.showModal()
 }
 function brief(){
 display('FUMAP   /   Field assignment 01','Four photos. One battery.',
 'The exhibition opens in four minutes. Someone has illustrated the jetty with a photo of Brighton. Photograph the jetty from above, the reef chain, the historic anchor and dive leader Hiro Yoshida. Centre Hiro in the Buddha pose as he supervises the fin pivots. The students alone won’t count. Select a subject to face it, fly with WASD, dive with Space and press F when the frame turns green. Dodge sideways with A or D. The gull wants your chips. The shark wants the drone.', 'Launch mission')
 }
 function clearAttack(){
 attack=null;wildlife.shark.visible=wildlife.gull.visible=false;$('danger').hidden=true
 }
 function mode(play){
 report.close();state=play?'live':'free';health=100;battery=duration;photos={};selected=0;ready=-1;shoot=false;hitCooldown=0;sharkClock=13;gullClock=8;sinking=0
 document.querySelector('main').hidden=false;clearAttack();$('black').style.opacity=0
 for(const id of ['stats','guide','shoot','aim'])$(id).hidden=!play
 $('sites').hidden=play;$('begin').textContent=play?'Pause mission':'Photo mission'
 $('survey').className=play?'':'compact'
 $('count').textContent='0 / 4';rows.forEach(b=>b.className='')
 reset(play?8:0)
 if(play)message('F to photograph  ·  Click the next subject to turn towards it')
 else message('Free flight  ·  Locations unlocked')
 }
 function pause(){
 display('Mission paused','Field notes','Select a subject to turn towards its approach. W flies forward. Hold Shift for speed, Q to descend and E to rise. Space crosses the surface. Select the subject again at close range to frame it. F takes the photo. Strafe sideways when warned. Click a photo below to save it.', 'Resume',true)
 }
 $('begin').onclick=()=>state==='live'?pause():brief()
 $('launch').onclick=()=>{if(state==='live')report.close();else mode(true)}
 $('free').onclick=()=>mode(false)
 report.oncancel=e=>{if(state==='over')e.preventDefault()}
 $('shoot').onclick=()=>{if(state==='live')shoot=true}
 function finish(won){
 state='over';clearAttack();document.querySelector('main').hidden=true
 const n=Object.keys(photos).length
 display(won?'Survey complete  /  4 of 4':'Signal lost  /  '+n+' of 4',won?'Exhibition saved.':'Game over',
 won?'The correct jetty is on the wall. Hiro hasn’t moved a centimetre. You brought the drone home with '+Math.ceil(battery)+' seconds of battery and '+health+'% health. Click a photograph to save it.':loss+(n?' The recovered photographs are yours to keep.':''),'Try again',true)
 }
 function fail(why){
 loss=why;state='sinking';sinking=0;health=0;shoot=false
 $('danger').hidden=true;$('guide').textContent='Signal lost';$('shoot').hidden=true
 }
 function damage(n,why){
 if(hitCooldown>0||state!=='live')return
 health=max(0,health-n);hitCooldown=1.4
 $('flash').animate([{background:'#f34225',opacity:.45},{opacity:0}],{duration:500})
 if(health===0)fail(why)
 else message('Impact  ·  −'+n+' health')
 }
 function launchAttack(kind,yaw){
 const fish=kind==='shark',actor=wildlife[kind],dir=V(sin(yaw),0,cos(yaw))
 attack={kind,actor,dir,time:0,goal:p.clone(),length:fish?15:23,delay:fish?2.65:2.35}
 actor.visible=true;actor.rotation.set(0,yaw,0)
 $('danger').hidden=false;$('danger').textContent=(fish?'SHARK':'GULL')+'   ·   Dodge left or right    A / D'
 }
 function moveThreat(dt,yaw){
 if(!attack){
 if(p.y<-.85){sharkClock-=dt;if(sharkClock<=0){launchAttack('shark',yaw);sharkClock=24}}
 else if(p.y>1&&p.y<23){gullClock-=dt*(p.z>245?3:1);if(gullClock<=0){launchAttack('gull',yaw);gullClock=25}}
 }
 if(!attack)return 0
 const a=attack,fish=a.kind==='shark';a.time+=min(dt,.09)
 const f=a.time/a.delay
 if(f<.46)a.goal.lerp(p,1-Math.exp(-dt*7))
 const offset=a.length*(f-1)+(fish?.5:0)
 a.actor.position.copy(a.goal).addScaledVector(a.dir,offset)
 a.actor.position.y+=fish?.3:7*(f-1)**2
 if(!a.hit&&f>.61&&f<1.18){
 const mouth=a.actor.position.clone().addScaledVector(a.dir,fish?-.5:0);if(fish)mouth.y-=.3
 if(mouth.distanceTo(p)<(fish?1.14:1.38)){
 a.hit=true
 if(fish){fail('A white shark has peer-reviewed your drone. Its recommendation was major revisions.');return 0}
 damage(34,'The local gull has mistaken a research instrument for a very expensive hot chip.')
 }}
 if(f>1.36){if(!a.hit)message(fish?'Shark evaded':'Gull evaded');clearAttack()}
 return fish?T.MathUtils.smoothstep(f,.45,.88)*(1-T.MathUtils.smoothstep(f,.99,1.1)):0
 }
 function update(dt,t,yaw){
 let bite=0
 if(state==='live'){
 battery=max(0,battery-dt);hitCooldown-=dt
 if(!battery)fail('The battery ran out. Your drone is now part of the archaeological record.')
 else bite=moveThreat(dt,yaw)
 }
 wildlife.update(t,bite)
 if(state==='sinking'){
 sinking+=dt
 if(attack){
 if(attack.kind==='shark'){
 const jaw=1-T.MathUtils.smoothstep(sinking,.26,.54)
 attack.actor.position.copy(p).addScaledVector(attack.dir,.5-1.65*max(0,1-sinking*4)+max(0,sinking-.58)*7)
 attack.actor.position.y+=.31+max(0,sinking-.55)*1.5
 wildlife.update(t,jaw)
 }else attack.actor.position.addScaledVector(attack.dir,dt*5)
 if(sinking>1.08)clearAttack()
 }
 // Glide clear of the deck or shoreline before settling.
 if(p.z>252)p.z=max(252,p.z-dt*26)
 if(abs(p.x)<5&&p.z>=0)p.x+=(p.x<0?-1:1)*dt*5
 const bottom=bed(p.x,p.z)+.14
 if(!attack||attack.kind!=='shark'||sinking>.56)p.y=max(bottom,p.y-dt*(p.y>0?max(5,p.y*2):1.95))
 drone.root.rotation.z=min(1.32,sinking*.65)
 const settled=p.y<=bottom+.02&&p.z<=252
 if(settled||sinking>12)$('black').style.opacity=min(1,Number($('black').style.opacity)+dt*.92)
 if(Number($('black').style.opacity)>=1)finish(false)
 }
 if(state!=='live'&&state!=='sinking')return
 $('hp').textContent=health+'%';$('health').value=health;$('power').value=100*battery/duration
 const seconds=Math.ceil(battery)
 $('time').textContent=Math.floor(seconds/60)+'∶'+String(seconds%60).padStart(2,'0')
 }
 const teacher=scene.getObjectByName('Hiro Yoshida'),diverMeshes=[],ray=new T.Raycaster()
 scene.traverse(o=>{if(o===teacher||o.name==='Fin pivot student')diverMeshes.push(o)})
 const tag=$('leader')
 function trackLeader(){
 tag.hidden=true
 const center=targets[1].point
 center.set(0,.37,0);teacher.localToWorld(center)
 if(camera.position.y>=0||center.distanceTo(camera.position)>15||state==='sinking'||state==='over')return false
 const face=teacher.localToWorld(V(0,.75,.12)),spot=face.clone().project(camera)
 if(spot.z>1||spot.z<0||abs(spot.x)>.94||abs(spot.y)>.95)return false
 for(const obj of diverMeshes)obj.updateWorldMatrix(true,false)
 const delta=face.clone().sub(camera.position)
 ray.far=delta.length()+.3;ray.set(camera.position,delta.normalize())
 if(ray.intersectObjects(diverMeshes,false)[0]?.object!==teacher)return false
 const head=teacher.localToWorld(V(0,1.05,0)).project(camera)
 tag.hidden=false;tag.style.left=(head.x+1)*50+'%';tag.style.top=(1-head.y)*50+'%'
 const feet=teacher.localToWorld(V(0,-.28,0)).project(camera)
 return abs(spot.y)<.84&&abs(feet.y)<.9&&abs(feet.x)<.88
 }
 function aim(map){
 camera.updateMatrixWorld()
 const leaderVisible=trackLeader()
 if(state!=='live')return
 ready=-1
 targets.forEach(({point,range},i)=>{
 const dist=point.distanceTo(p),loc=point.clone().project(camera)
 $('d'+i).textContent=photos[i]?'Saved':Math.round(dist)+' m'
 rows[i].className=photos[i]?'done':selected===i?'selected':''
 if(photos[i])return
 const ok=i===0?p.y>=38&&camera.getWorldDirection(V()).y<-.65:p.y<-.5&&dist>1.25
 let visible=ok&&dist<range&&abs(loc.x)<.56&&abs(loc.y)<.58&&loc.z<1&&loc.z>0
 if(i===1)visible=visible&&leaderVisible&&abs(loc.x)<.135&&abs(loc.y)<.225
 if(visible&&i)for(let k=1;k<12;k++){const q=camera.position.clone().lerp(point,k/12);if(q.y<bed(q.x,q.z)-.04)visible=false}
 if(visible)ready=i
 const u=(point.z-p.z)*.86,v=(p.x-point.x)*.86,r=max(1,hypot(u,v)/128)
 map.fillStyle=selected===i?'#ffcb41':'#fff';map.beginPath();map.arc(150+u/r,150+v/r,selected===i?8:5,0,2*PI);map.fill()
 })
 const q=targets[selected],d=hypot(p.x-q.approach.x,p.z-q.approach.z)
 const hint=selected===0?(p.y<38?'Rise above 38 m with E':'Look down over the pier'):d>5?'Fly towards the yellow dot':p.y>0?'Dive with Space':p.distanceTo(q.point)<1.65?'Back up with S':selected===1?'Centre the hovering leader':'Select the subject to aim'
 $('guide').textContent=ready>=0?targets[ready].label+'   ·   In frame':q.label+'   ·   '+hint
 $('shoot').className='middle'+(ready>=0?' lock':'');$('aim').className=ready>=0?'lock':''
 $('capture').textContent=ready>=0?'Take photo · F':'Photo · F'
 }
 function snap(){
 if(!shoot||state!=='live')return false
 shoot=false
 if(ready<0){message('Move closer and centre an unchecked subject');return false}
 return true
 }
 function save(canvas){
 photos[ready]=canvas.toDataURL('image/jpeg',.93)
 $('flash').animate([{opacity:.82},{opacity:0}],{duration:260})
 const n=Object.keys(photos).length;$('count').textContent=n+' / 4'
 if(n===4){finish(true);return}
 message(targets[ready].label+' saved  ·  Select your next subject')
 selected=targets.findIndex((_,i)=>!photos[i])
 }
 return {update,aim,snap,save,damage,get live(){return state==='live'},get sinking(){return state==='sinking'},get paused(){return report.open},get state(){return state},face,pause}
}
