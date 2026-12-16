import {survey,viewer} from './survey.js'
import * as T from 'three'
import {patrol,clearWater,sweep} from './encounters.js'
import {predators} from './predators.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,PI}=Math,clamp=T.MathUtils.clamp
const fixedTargets=[
 {label:'Jetty from above',point:V(0,3.5,134),approach:V(54,161,134),range:230},
 {label:'Scientific diver training group',point:V(10,-4.3,11.39),approach:V(10,-3.9,18.5),range:9},
 {label:'Reef chain',point:V(45,-5.6,0),approach:V(45,-3.5,5),range:9},
 {label:'Historic anchor',point:V(-130,-4.88,-5),approach:V(-130,-3.7,.2),range:9}
]
export function mission(scene,camera,drone,bed,reset,orient,message,alarm,enableSound,vessel){
 const boat={label:"RV Bungaree",point:vessel.point,approach:vessel.point,range:35}
 const targets=[...fixedTargets,boat]
 const anchor=scene.getObjectByName('Survey anchor'),scan=survey(anchor),shots=[]
 targets[3].point=anchor.position
 let drawAward,scanHint=''
 function albumItems(){
 const items=Object.entries(photos).filter(([i])=>i!=='3').map(([i,url])=>[targets[i].label,url])
 return items.concat(shots.map((url,i)=>['Anchor view '+(i+1),url]))
 }
 const wildlife=predators(T,scene,bed),p=drone.root.position, report=$('report'),duration=240
 let state='free',selected=0,health=100,battery=duration,photos={},shoot=false,ready=-1,attack,triggerfishClock,gullClock,sinking=0,loss,hitCooldown=0
 const helicopter=patrol(T,scene,p,damage)
 let nextBeep=48
 const list=$('targets')
 list.innerHTML=targets.map((q,i)=>'<button title="Face this subject">'+q.label+'<span id="d'+i+'"></span></button>').join('')
 const rows=list.querySelectorAll('button')
 rows.forEach((b,i)=>b.onclick=()=>{if(state==='free')brief();else if(state==='live'&&!photos[i]){selected=i;face()}})
 function face(){
 const pt=targets[selected],close=p.y<0&&p.distanceTo(pt.point)<14,goal=close?pt.point:pt.approach
 if(pt===boat){
 const dist=hypot(p.x-goal.x,p.z-goal.z)
 orient(atan2(p.x-goal.x,p.z-goal.z),p.y<0?-.08:atan2(goal.y-p.y,dist),true);return
 }
 if(!selected&&p.y>=38){orient(atan2(p.x,p.z-134),atan2(3.5-p.y,hypot(p.x,p.z-134)),true);return}
 orient(atan2(p.x-goal.x,p.z-goal.z),close?atan2(goal.y-p.y,hypot(p.x-goal.x,p.z-goal.z)):-.13,true)
 }
 function display(label,title,story,action,album=false){
 $('status').textContent=label;$('title').textContent=title;$('story').textContent=story
 $('album').innerHTML=album?albumItems().map(([label,url],i)=>'<a href="'+url+'" download="Noarlunga-'+i+'.jpg"><img alt="'+label+'" src="'+url+'"><span>'+label+'　↓</span></a>').join(''):''
 $('launch').textContent=action;$('free').textContent='Free flight'
 $('award').hidden=!album||shots.length!==5
 report.showModal()
 report.scrollTop=0
 if(!$('award').hidden){
 drawAward??=viewer(anchor,$('model'))
 drawAward()
 }
 }
 function brief(){
 display('Flinders University   /   Maritime archaeology','Your first field assignment',
 'You’re an archaeology student learning to fly a drone and pilot it underwater as a remotely operated vehicle (ROV). Your photographs will help the maritime archaeology team document the site and the people working there.\n\nIn four minutes, photograph the jetty and RV Bungaree from the air, then dive to record the reef chain and scientific diver training group. Centre dive leader Hiro Yoshida as he hovers in the Buddha pose.\n\nAnchor photogrammetry • Take five overlapping views from 3–7 m away. Move at least 15° around the anchor between shots to unlock its 3D model.\n\nWatch for triggerfish. Select a subject to face it. Move with WASD, dive with Space and press F when the frame turns green. Dodge with A or D.', 'Launch mission')
 }
 function clearAttack(){
 attack=null;wildlife.triggerfish.visible=wildlife.gull.visible=false;$('danger').hidden=true
 }
 function mode(play){
 if(play)enableSound()
 helicopter.reset();nextBeep=48;$('batteryAlert').hidden=true
 shots.length=scan.views.length=0;scanHint='';report.close();state=play?'live':'free';health=100;battery=duration;photos={};selected=0;ready=-1;shoot=false;hitCooldown=0;triggerfishClock=13;gullClock=8;sinking=0
 document.querySelector('main').hidden=false;clearAttack();$('black').style.opacity=0
 for(const id of ['stats','guide','shoot','aim'])$(id).hidden=!play
 $('sites').hidden=play;$('begin').textContent=play?'Pause mission':'Photo mission'
 $('survey').className=play?'':'compact'
 $('count').textContent='0 / '+targets.length;rows.forEach(b=>b.className='')
 reset(play?8:0)
 if(play)message('F to photograph  ·  Click the next subject to turn towards it')
 else message('Free flight  ·  Locations unlocked')
 }
 function pause(){
 display('Mission paused','Field notes','Select a subject to turn towards its approach. W flies forward. Hold Shift for speed, Q to descend and E to rise. Space crosses the surface. Select the subject again at close range to frame it. F takes the photo. Strafe sideways when warned. For the anchor, move sideways between five views at 3–7 m. Select the anchor again to reframe. Click any photo to save it.', 'Resume',true)
 }
 $('begin').onclick=()=>state==='live'?pause():brief()
 $('launch').onclick=()=>{if(state==='live')report.close();else mode(true)}
 $('free').onclick=()=>mode(false)
 report.oncancel=e=>{if(state==='over')e.preventDefault()}
 $('shoot').onclick=()=>{if(state==='live')shoot=true}
 function finish(won){
 state='over';helicopter.reset();clearAttack();document.querySelector('main').hidden=true
 const n=Object.keys(photos).length
 display((won?'Survey complete':'Signal lost')+'  /  '+n+' of '+targets.length,won?'Field assignment complete.':'Game over',
 won?'All nine photos are in the project archive. You earned the 3D anchor model. Hiro has finally exhaled. You brought the drone home with '+Math.ceil(battery)+' seconds of battery and '+Math.round(health)+'% health. Click a photograph to save it.':loss+(albumItems().length?' The recovered photographs are yours to keep.':''),'Try again',true)
 }
 function fail(why){
 loss=why;helicopter.reset();$('batteryAlert').hidden=true;state='sinking';sinking=0;health=0;shoot=false
 $('danger').hidden=true;$('guide').textContent='Signal lost';$('shoot').hidden=true
 }
 function damage(n,why){
 if(hitCooldown>0||state!=='live')return
 health=max(0,health-n);if(health<.001)health=0;hitCooldown=1.4
 $('flash').animate([{background:'#f34225',opacity:.45},{opacity:0}],{duration:500})
 if(health===0)fail(why)
 else message((n>30?'Direct hit':n===100/6?'Glancing hit':'Impact')+'  ·  −'+Math.round(n)+' health')
 }
 function launchAttack(kind,yaw){
 const fish=kind==='triggerfish',actor=wildlife[kind],dir=V(sin(yaw),0,cos(yaw))
 if(fish&&!clearWater(p,dir))return false
 attack={kind,actor,dir,time:0,goal:p.clone(),yaw,side:sin(duration-battery)>0?1:-1,length:fish?8:23,delay:fish?4.1:2.35}
 actor.visible=true;actor.rotation.set(0,yaw,0)
 $('danger').style.background=fish?'#146477':'#ad3524';$('danger').hidden=false;$('danger').textContent=(fish?'TRIGGERFISH':'GULL')+'   ·   Dodge left or right    A / D'
 return true
 }
 function moveThreat(dt,yaw){
 if(!attack){
 if(p.y<-.85){triggerfishClock-=dt;if(triggerfishClock<=0){triggerfishClock=launchAttack('triggerfish',yaw)?24:.75}}
 else if(p.y>1&&p.y<23){gullClock-=dt*(p.z>245?3:1);if(gullClock<=0){launchAttack('gull',yaw);gullClock=25}}
 }
 if(!attack)return
 const a=attack,fish=a.kind==='triggerfish';a.time+=min(dt,.09)
 const f=a.time/a.delay
 if(f<.46)a.goal.lerp(p,1-Math.exp(-dt*7))
 if(fish&&(!clearWater(a.goal,a.dir)||hypot(p.x-10,p.z-12)<23.5||p.y>-.2)){clearAttack();triggerfishClock=7;return 0}
 if(fish){
 // Enter at an angle, show a flank, then turn off before reaching the lens.
 const smooth=T.MathUtils.smoothstep
 const approach=smooth(f,0,.55),nudge=smooth(f,.63,1),leave=smooth(f,.975,1.57)
 const ahead=8-5.25*approach-2.02*nudge+8*leave
 const lateral=a.side*((2.4-1.74*approach)*(1-nudge)-5*leave)
 const side=V(a.dir.z,0,-a.dir.x)
 const pos=a.actor.position.copy(a.goal).addScaledVector(a.dir,-ahead).addScaledVector(side,lateral)
 pos.y+=.14*sin(a.time*4)*(1-nudge)+.28*leave
 pos.y=min(-.47,max(bed(pos.x,pos.z)+.45,pos.y))
 a.actor.rotation.y=a.yaw-a.side*(.33+1.04*smooth(f,.1,.52)-1.12*smooth(f,.6,.93)+1.22*smooth(f,.96,1.05)+1.2*smooth(f,1.17,1.31))
 if(hypot(pos.x-10,pos.z-12)<24.6||bed(pos.x,pos.z)>-1||p.y>-.2){clearAttack();triggerfishClock=8;return}
 if(!a.hit&&f<1.12){
 const relative=pos.clone().sub(p)
 sweep(a,relative,.85,1.65,n=>damage(n,'A curious triggerfish gave the drone one nudge too many.'),f>=1.1)
 }
 if(f>1.57){if(!a.hit)message('The triggerfish swam past');clearAttack()}
 }else{
 const pos=a.actor.position.copy(a.goal).addScaledVector(a.dir,a.length*(f-1))
 pos.y+=7*(f-1)**2
 if(!a.hit)sweep(a,pos.clone().sub(p),.78,1.52,n=>damage(n,'A gull has mistaken your drone for a very expensive hot chip.'),f>=1.36)
 if(f>1.36){if(!a.hit)message('Gull evaded');clearAttack()}
 }
 }
 function update(dt,t,yaw){

 if(state==='live'||state==='free')helicopter.frame(dt,t,yaw,state==='live')
 if(state==='live'){
 battery=max(0,battery-dt);hitCooldown-=dt
 $('batteryAlert').hidden=battery>48||battery<=0
 if(battery>0&&battery<=nextBeep){alarm(battery<=12);nextBeep=battery-(battery<=12?3:10)}
 if(!battery)fail('The battery ran out. Your drone is now part of the archaeological record.')
 else moveThreat(dt,yaw)
 }
 wildlife.update(t)
 if(state==='sinking'){
 sinking+=dt
 if(attack)clearAttack()
 // Glide clear of the deck or shoreline before settling.
 if(p.z>252)p.z=max(252,p.z-dt*26)
 if(abs(p.x)<5&&p.z>=0)p.x+=(p.x<0?-1:1)*dt*5
 const bottom=bed(p.x,p.z)+.14
 p.y=max(bottom,p.y-dt*(p.y>0?max(5,p.y*2):1.95))
 drone.root.rotation.z=min(1.32,sinking*.65)
 const settled=p.y<=bottom+.02&&p.z<=252
 if(settled||sinking>12)$('black').style.opacity=min(1,Number($('black').style.opacity)+dt*.92)
 if(Number($('black').style.opacity)>=1)finish(false)
 }
 if(state!=='live'&&state!=='sinking')return
 $('hp').textContent=Math.round(health)+'%';$('health').value=health;$('power').value=100*battery/duration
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
 ready=-1;scanHint=''
 targets.forEach(({point,range},i)=>{
 const dist=point.distanceTo(p),loc=point.clone().project(camera)
 $('d'+i).textContent=photos[i]?(i===3?'5/5 ✓':'Saved'):i===3?shots.length+'/5 · '+camera.position.distanceTo(point).toFixed(1)+' m':Math.round(dist)+' m'
 rows[i].className=photos[i]?'done':selected===i?'selected':''
 if(photos[i])return
 const isBoat=targets[i]===boat
 const ok=isBoat?p.y>1.6&&camera.position.y>1.6&&dist>=5:i===0?p.y>=38&&camera.getWorldDirection(V()).y<-.65:p.y<-.5&&dist>1.25
 let visible=ok&&dist<range&&abs(loc.x)<.56&&abs(loc.y)<.58&&loc.z<1&&loc.z>0
 if(i===3){
 scanHint=scan.check(camera,bed)
 visible=p.y<-.15&&!scanHint
 }
 if(i===1)visible=visible&&leaderVisible&&abs(loc.x)<.135&&abs(loc.y)<.225
 if(isBoat&&visible){
 // Both ends and the roof need to be visible. Avoid scoring through the pier.
 const angle=vessel.hull.rotation.y
 for(const [offset,y] of [[3.75,.25],[-4.3,.25],[0,2.85]]){
 const v=V(point.x+sin(angle)*offset,y,point.z+cos(angle)*offset).project(camera)
 if(v.z>=1||v.z<=0||abs(v.x)>.91||abs(v.y)>.89)visible=false
 }
 const from=camera.position
 if(from.x<2&&from.y+(point.y-from.y)*(2-from.x)/(point.x-from.x)<4.6)visible=false
 }
 if(visible&&i)for(let k=1;k<12;k++){const q=camera.position.clone().lerp(point,k/12);if(q.y<bed(q.x,q.z)-.04)visible=false}
 if(visible)ready=i
 const u=(point.z-p.z)*.86,v=(p.x-point.x)*.86,r=max(1,hypot(u,v)/128)
 map.fillStyle=selected===i?'#ffcb41':'#fff';map.beginPath();map.arc(150+u/r,150+v/r,selected===i?8:5,0,2*PI);map.fill()
 })
 const q=targets[selected],d=hypot(p.x-q.approach.x,p.z-q.approach.z)
 const hint=selected===3&&camera.position.distanceTo(q.point)<12?scanHint:q===boat?(p.y<=1.6?'Rise above the water':d>34?'Follow the moving marker':d<5?'Back up with S':'Select the boat to reframe'):selected===0?(p.y<38?'Rise above 38 m with E':'Look down over the pier'):d>5?'Fly towards the yellow dot':p.y>0?'Dive with Space':p.distanceTo(q.point)<1.65?'Back up with S':selected===1?'Centre the hovering leader':'Select the subject to aim'
 $('guide').textContent=ready===3?'Anchor view '+(shots.length+1)+' / 5   ·   In frame':ready>=0?targets[ready].label+'   ·   In frame':q.label+'   ·   '+hint
 $('shoot').className='middle'+(ready>=0?' lock':'');$('aim').className=ready>=0?'lock':''
 $('capture').textContent=ready>=0?'Take photo · F':'Photo · F'
 }
 function snap(){
 if(!shoot||state!=='live')return false
 shoot=false
 if(ready<0){message(selected===3&&scanHint?scanHint:'Move closer and centre an unchecked subject');return false}
 return true
 }
 function save(canvas){
 const url=canvas.toDataURL('image/jpeg',.93)
 $('flash').animate([{opacity:.82},{opacity:0}],{duration:260})
 if(ready===3){
 scan.record(camera);shots.push(url)
 if(shots.length<5){
 selected=3
 message('Anchor '+shots.length+'/5  ·  Strafe with A or D, then select the anchor to reframe')
 return
 }
 }
 photos[ready]=url
 const n=Object.keys(photos).length;$('count').textContent=n+' / '+targets.length
 if(n===targets.length){finish(true);return}
 selected=targets.findIndex((_,i)=>!photos[i])
 if(ready===3)display('Photogrammetry award   /   5 of 5 views','3D anchor model unlocked','Your five overlapping photographs complete the anchor survey. The mission clock is paused.','Resume',true)
 else message(targets[ready].label+' saved  ·  Select your next subject')
 }
 return {brief,update,aim,snap,save,damage,get live(){return state==='live'},get sinking(){return state==='sinking'},get paused(){return report.open},get state(){return state},face,pause}
}
