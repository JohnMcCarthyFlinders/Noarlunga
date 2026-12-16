import {boundary} from './bounds.js'
import {bungaree} from './bungaree.js'
import {people} from './people.js'
import {cuttle} from './cuttle.js'
import {mission} from './mission.js'
import {divers} from './divers.js'
import {glow} from './bloom.js'
import * as T from 'three'
import {ocean} from './sea.js'
import {pier} from './pier.js'
import {vehicle} from './drone.js'
import {life} from './life.js'
import {bed,terrain,subLight} from './terrain.js'
const $=id=>document.getElementById(id), {sin,cos,abs,PI,min,max}=Math,clamp=T.MathUtils.clamp
const places=['Jetty approach','Beach','Dive stairs','Under the jetty','Reef edge','Historic anchor','Reef chain','Hiro Yoshida','Overhead','Outer steps','RV Bungaree']
let intro=true
function loaded(done){
 if(!intro)return
 intro=false
 setTimeout(()=>{$('splash').hidden=true;done?.()},Math.max(100,2550-performance.now()))
}
const cv=$('view'),gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
if(!gl){
 document.querySelector('main').hidden=true
 cv.style.display='none'
 let index=0
 function show(i){
 index=(i+places.length)%places.length
 document.body.style.background='linear-gradient(transparent 52%,#031924ed),url(view'+index+'.jpg) center/cover no-repeat'
 document.body.style.height='100dvh'
 const el=$('error');el.style.cssText='top:auto;bottom:6%;left:3%;right:3%'
 el.innerHTML='<small>Port Noarlunga　 /　 Still views　 '+(index+1)+' of '+places.length+'</small><div class="row" style="justify-content:center"><button aria-label="Previous">←</button><h2 style="margin:16px">'+places[index]+'</h2><button aria-label="Next">→</button></div><div style="font-size:14px">Open with WebGL 2 and desktop graphics acceleration for free flight and diving.</div>'
 el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>show(index+2*j-1))
 }
 loaded();show(0);window.onkeydown=e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)}
}else requestAnimationFrame(()=>requestAnimationFrame(start))
function start(){
 const render=new T.WebGLRenderer({canvas:cv,context:gl,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.055,3500)
 function resize(){render.setPixelRatio(min(1.6,devicePixelRatio,2180/innerWidth));render.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 window.onresize=resize;resize()
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
 const sky=new T.HemisphereLight(0xe0f3ff,0xcebea3,1.6),sun=new T.DirectionalLight(0xfff3dc,2.25)
 scene.add(sky,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:160});sun.shadow.normalBias=.028;sun.shadow.bias=-.00022
 const vessel=bungaree(scene),sea=ocean(scene);terrain(scene,sea);pier(T,scene,270);const animate=life(T,scene,270,bed),drone=vehicle(scene);const classUpdate=divers(T,scene,bed,10,12),draw=glow(render)
 const haze=new T.FogExp2(0xb7d9eb,.0027),murk=new T.FogExp2(0x087388,.09)
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6000},()=>Math.random()*24-12),3))
 const plankton=new T.Points(dust,new T.PointsMaterial({size:.014,color:0xe6fff9,opacity:.46,transparent:true,depthWrite:false}));scene.add(plankton)
 let p=drone.root.position,v=new T.Vector3(),yaw,pitch,auto=null,fp=false,t=0,last=0,keys={},drag=false,wet=false
 const stops=[['Jetty approach',7.4,7.5,61,.205,-.18],['Beach',-9,6,274,-.24,-.23],['Dive stairs',10,5,171,.53,-.31],['Under the jetty',.1,-2.3,27,0,-.12],['Reef edge',7,-2.7,3,.38,-.18],['Historic anchor',-129.1,-3.62,.1,.18,-.27],['Reef chain',44,-3.6,5,-.15,-.22],['Hiro Yoshida',10,-4,18.5,0,-.11],['Overhead',54,161,134,Math.PI/2,-1.245],['Outer steps',14,6,23,.66,-.36],['RV Bungaree',0,4,0,0,0]]
 function go(i){const [,x,y,z,a,b]=stops[i];drone.root.rotation.z=0;fp=i>=5&&i<=8;p.set(x,y,z);v.set(0,0,0);yaw=a;pitch=b
 if(i===10){
 const angle=vessel.hull.rotation.y+1.1
 p.set(vessel.point.x+11*sin(angle),4,vessel.point.z+11*cos(angle))
 fp=true;yaw=angle;pitch=-.25
 }
 auto=null;keys={};$('panel').close()}
 go(0)
 function message(s){let el=$('msg');el.textContent=s;el.style.opacity=1;clearTimeout(message.timer);message.timer=setTimeout(()=>el.style.opacity=0,4000)}
 function toggle(){auto=auto==='down'?'up':auto==='up'?'down':p.y>0?'down':'up';if(auto==='down'&&bed(p.x,p.z)>-1.2){auto=null;message('Fly over deeper water to dive')}}
 const updatePeople=people(T,scene,bed),follow=cuttle(T,scene,bed)
 const game=mission(scene,camera,drone,bed,go,(a,b,c)=>{yaw=a;pitch=b;fp=c;v.set(0,0,0)},message,alarm,enableSound,vessel)
 subLight(scene,sea)
 $('toggle').onclick=toggle
 const panel=$('panel'),section=document.querySelector('section')
 function menu(help){keys={};if(game.live){game.pause();return}section.innerHTML=help?`<h2>Flight & dive</h2><p>W A S D　 Move forward, left, back, right</p><p>Q / E　 Descend / ascend<br>Shift　 Move faster<br>Drag or arrow keys　 Look around<br>Space　 Dive or surface<br>C　 Switch camera<br>F　 Photograph in mission mode<br>R　 Return to the jetty in free flight<br>H　 Hide or show instruments</p><p>Follow the reef south from the jetty to find the anchor, or use Locations to jump there.</p><small>Interpretive 3D reconstruction</small><p>Depths and positions are approximate. <a href="notes.html" target="_blank">Field notes and sources ↗</a></p>`:'<h2>Locations</h2>'+stops.map(([s,x,y],i)=>'<button>'+s+'<span>'+(y<0?'↓ '+-y+' m':'↗ '+y+' m')+'</span></button>').join('')
 section.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>go(i));panel.showModal()}
 $('sites').onclick=()=>menu(false);$('help').onclick=()=>menu(true)
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 let audio,gain,filter,on=false,soundChoice=false
 function enableSound(){
 if(soundChoice||!window.AudioContext)return
 $('audio').onclick()
 }
 function alarm(urgent){
 if(!audio||!on)return
 for(const delay of (urgent?[0,.17,.34]:[0,.23])){
 const osc=audio.createOscillator(),volume=audio.createGain(),start=audio.currentTime+delay
 osc.type='sine';osc.frequency.value=urgent?1120:880
 volume.gain.setValueAtTime(0,start);volume.gain.linearRampToValueAtTime(.16,start+.012);volume.gain.exponentialRampToValueAtTime(.0001,start+.15)
 osc.connect(volume).connect(audio.destination);osc.start(start);osc.stop(start+.16)
 }
 }
 $('audio').onclick=()=>{
 soundChoice=true;if(!window.AudioContext)return
 if(!audio){audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const s=audio.createBufferSource();s.buffer=b;s.loop=true;filter=audio.createBiquadFilter();gain=audio.createGain();gain.gain.value=0;s.connect(filter).connect(gain).connect(audio.destination);s.start()}
 audio.resume();on=!on;$('sound').setAttribute('d',on?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'m16 10 5 5m-5 0 5-5')}
 window.onkeydown=e=>{if(panel.open||game.paused||game.sinking)return;let k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if(e.repeat)return;keys[k]=1
 if(k===' ')toggle();if(k==='c')fp=!fp;if(k==='r'&&!game.live)go(0);if(k==='f'&&game.live)$('shoot').onclick();if(k==='escape'&&game.live){e.preventDefault();game.pause()};if(k==='h'&&!game.live){let u=document.querySelector('main');u.hidden=!u.hidden}
 if(k==='?')menu(true);if(k==='q'||k==='e')auto=null}
 window.onkeyup=e=>keys[e.key.toLowerCase()]=0;window.onblur=()=>{keys={};drag=false}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=true;document.activeElement.blur()}
 cv.onlostpointercapture=cv.onpointerup=()=>drag=false
 cv.onpointermove=e=>{if(drag){yaw-=e.movementX*.004;pitch=clamp(pitch-e.movementY*.004,-1.56,1.36)}}
 const map=$('map').getContext('2d'),dial=$('dial').getContext('2d')
 function hud(){
 $('num').textContent=abs(p.y).toFixed(1);$('mode').textContent=wet?'Swim · Depth':'Flight · Altitude';$('action').textContent=wet?'Surface':'Dive';$('toggle').querySelector('svg').style.transform=wet?'rotate(180deg)':''
 const look=camera.getWorldDirection(new T.Vector3())
 let hdg=(Math.atan2(look.z,look.x)*180/PI+360)%360
 dial.clearRect(0,0,600,128);dial.textAlign='center';dial.fillStyle='white';dial.shadowColor='#123b55';dial.shadowBlur=5
 for(let j=Math.floor(hdg/5)-10;j<=hdg/5+10;j++){
 let x=300+(j*5-hdg)*6;dial.globalAlpha=max(0,1-((x-300)/300)**2);dial.fillRect(x,43,2,j%3?8:15)
 if(j%9===0){dial.font='bold 24px Arial';dial.fillText(['N','NE','E','SE','S','SW','W','NW'][(j/9+8)%8],x,32)}}
 dial.globalAlpha=1;dial.fillStyle='#ffd361';dial.fillRect(298,38,5,29);dial.fillStyle='#fff';dial.font='bold 27px Arial';dial.fillText(String(Math.round(hdg)%360).padStart(3,'0')+'°',300,102)
 map.fillStyle='#0b455c';map.fillRect(0,0,300,300);map.save();map.translate(150-p.z*.86,150+p.x*.86);map.scale(.86,.86)
 map.fillStyle='#21858a';map.fillRect(-8,-600,284,1200);map.fillStyle='#d3c397';map.fillRect(270,-600,200,1200)
 map.fillStyle='#617965';for(let i=-130;i<300;i++)map.fillRect(-34+sin(i*.3)*3,i,29+sin(i*.17)*4,1.3)
 map.fillStyle='#f2e4c6';map.fillRect(0,-3,300,6)
 map.strokeStyle='white';map.lineWidth=2;map.beginPath();map.arc(-1,130,8,0,7);map.stroke();map.save();map.translate(vessel.point.z,-vessel.point.x);map.rotate(Math.PI/2-vessel.hull.rotation.y)
 map.fillStyle='white';map.strokeStyle='#13354a';map.lineWidth=2;map.beginPath();map.moveTo(0,-10);map.lineTo(-5,-3);map.lineTo(-5,8);map.lineTo(5,8);map.lineTo(5,-3);map.closePath();map.fill();map.stroke()
 map.restore();map.restore()
 map.save();map.translate(150,150);map.rotate(hdg*PI/180);map.fillStyle='#ffda62';map.strokeStyle='#103445';map.lineWidth=3;map.beginPath();map.moveTo(0,-21);map.lineTo(14,15);map.lineTo(0,9);map.lineTo(-14,15);map.closePath();map.fill();map.stroke();map.restore()
 map.font='bold 23px Arial';map.fillStyle='white';map.fillText('N',141,35)
 }
 const confine=boundary(scene,$('limit'))
 function frame(ms){
 let real=last?min(.5,(ms-last)/1000):0,dt=min(.085,real);last=ms
 if(game.paused||panel.open||document.hidden){keys={};requestAnimationFrame(frame);return}
 t+=dt
 if(game.sinking){v.set(0,0,0);keys={};auto=null;fp=false;pitch=-.12}
 const axis=(a,b)=>(keys[a]||0)-(keys[b]||0)
 yaw+=axis('arrowleft','arrowright')*dt*1.6;pitch=clamp(pitch+axis('arrowup','arrowdown')*dt,-1.56,1.36)
 const f=axis('w','s'),s=axis('d','a'),speed=(wet?2.7:7.6)*(keys.shift?2.45:1)
 let target=new T.Vector3(s*cos(yaw)-f*sin(yaw),0,-f*cos(yaw)-s*sin(yaw)).normalize().multiplyScalar(speed)
 target.y=axis('e','q')*(wet?1.9:(keys.shift?27:9.5))
 if(auto){
 let dest=auto==='down'?max(bed(p.x,p.z)+.72,-3):5
 if(abs(p.x)<5.5&&p.z>-1&&p.z<280&&((auto==='down'&&p.y>2)||(auto==='up'&&p.y<3.7))){
 target.x=p.x<0?-4:4;target.y=0
 }else{target.y=clamp((dest-p.y)*2.7,-max(4.6,p.y*1.36),4.6);if(abs(dest-p.y)<.12){p.y=dest;auto=null;v.y=0}}}
 v.lerp(target,1-Math.exp(-dt*6));let prev=p.clone();p.addScaledVector(v,dt);confine(p,v)
 let floor=bed(p.x,p.z)+.52
 if(p.y<floor&&v.y< -1.4&&!auto)game.damage(15,'The seabed won the argument with your pressure housing.')
 if(!game.sinking)p.y=max(floor,p.y)
 const stair=p.x>1.9&&p.x<5.25&&((p.z>3&&p.z<19)||(p.z>155&&p.z<167)||(p.z>276&&p.z<288))
 if(stair&&!auto&&p.y> -1.7&&p.y<5&&!game.sinking){if(!auto)game.damage(15,'The railings are in excellent condition. The drone is not.');p.copy(prev)}
 if(!game.sinking&&p.z>=-1&&abs(p.x)<2.75&&p.y<4.99&&p.y>2.12){if(!auto)game.damage(20,"The deck has claimed another research instrument.");if(prev.y>=4.99)p.y=5;else if(prev.y<=2.12)p.y=2.12;else p.copy(prev)}
 if(!game.sinking&&p.z>=0&&p.z<=270&&p.y<2.2&&abs(abs(p.x)-1.43)<.76&&abs((p.z+2.75)%6-3)<.69){p.copy(prev);game.damage(20,"A timber pile has put an end to the survey.")}
 if(auto==='down'&&floor>-.6)auto=null
 game.update(real,t,yaw);wet=p.y<0
 if(gain){filter.frequency.value=wet?245:970;gain.gain.setTargetAtTime(on?.063+.023*sin(t*1.4):0,audio.currentTime,.12)}
 drone.root.rotation.y=yaw;drone.root.visible=!fp;drone.update(t,wet,-s*.105,-f*.095)
 const back=new T.Vector3(sin(yaw),0,cos(yaw))
 camera.position.copy(p)
 if(!fp){
 const h=wet?1.03:1.48
 camera.position.addScaledVector(back,(wet?3.05:3.87)*cos(pitch));camera.position.y+=h-sin(pitch)*2.9
 if(wet)camera.position.y=min(-.14,camera.position.y,p.y+min(1.65,-p.y*.72))
 else camera.position.y=max(.14,min(camera.position.y,p.y*1.95+.16))
 camera.position.y=max(camera.position.y,bed(camera.position.x,camera.position.z)+.24)
 if(wet&&camera.position.y>=-.1)camera.position.copy(p)
 camera.lookAt(p.clone().addScaledVector(back,-2.45).add(new T.Vector3(0,min(.54,abs(p.y)*.25)+sin(pitch)*2.7,0)))
 }else camera.rotation.set(pitch,yaw,0,'YXZ')
 scene.fog=wet?murk:haze;scene.background=scene.fog.color
 sun.target.position.copy(p);sun.position.set(12,47,-62).add(p)
 plankton.visible=wet;plankton.position.set(p.x+sin(t*.1),p.y+.22*sin(t),p.z)
 vessel.update(t);sea.update(t,camera);animate(t,p);classUpdate(t);updatePeople(t);follow(t,dt,p,yaw);hud();game.aim(map)
 const taking=game.snap()
 if(taking)drone.root.visible=false
 draw(scene,camera)
 if(taking)game.save(cv)
 loaded(()=>{if(!game.paused&&!panel.open&&game.state==='free')game.brief()})
 $('error').textContent='';if(t>9&&!message.timer)$('msg').style.opacity=0
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
