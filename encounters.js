import * as T from 'three'
import {helicopter} from './heli.js'
const {abs,hypot,min,max,sin,cos}=Math
const V=(...a)=>new T.Vector3(...a)
const origin=V()
const classCentre=V(10,0,12)
// Keep at least 20 m clear of the outermost student as well as the instructor.
// Leave space for the turning fish and its retreat.
export function clearWater(goal,dir){
 const start=goal.clone().addScaledVector(dir,-21),end=goal.clone().addScaledVector(dir,7)
 start.y=end.y=0
 return new T.Line3(start,end).closestPointToPoint(classCentre,true,V()).distanceTo(classCentre)>=24.5
}
// Closest approach along a swept segment accounts for glancing contacts
// and fast relative motion between consecutive animation frames.
export function sweep(pass,relative,core,outer,impact,done=false){
 const before=pass.prev||relative
 pass.prev=relative.clone()
 const delta=relative.clone().sub(before)
 const distance=delta.lengthSq()<1e-9?relative.length():new T.Line3(before,relative).closestPointToPoint(origin,true,V()).length()
 pass.nearest=min(pass.nearest??Infinity,distance)
 if(!pass.hit&&(distance<=core||(pass.nearest<=outer&&(done||relative.length()>pass.nearest+.045)))){
 pass.hit=true;impact(pass.nearest<=core?100/3:100/6)
 }
}
export function patrol(T,scene,p,damage){
 const {craft,update}=helicopter(T,scene)
 const notice=document.getElementById('traffic')
 let elapsed=0,next=15,pass
 function reset(){elapsed=0;next=15;pass=null;craft.visible=false;notice.hidden=true}
 function frame(dt,t,yaw,live){
 elapsed+=dt
 if(elapsed>=next){
 next+=120
 const dir=V(Math.sin(yaw),0,Math.cos(yaw))
 const goal=p.clone();goal.y=Math.max(14,p.y)
 // The helicopter holds its original flight line. It never steers after the player.
 pass={dir,goal,time:0};craft.rotation.set(0,yaw,0);craft.visible=true
 }
 if(!pass)return
 update(t)
 pass.time+=dt
 craft.position.copy(pass.goal).addScaledVector(pass.dir,(pass.time-6)*17)
 const rel=craft.position.clone().sub(p)
 notice.hidden=!live||pass.time>6.6||Math.abs(rel.y)>8||p.y<3||rel.length()>115
 if(live&&p.y>1){
 const local=rel.clone().applyAxisAngle(V(0,1,0),-craft.rotation.y)
 // Extend the collision envelope across the rotor disc at rotor height.
 const rotor=Math.abs(local.y+1.62)<.86
 sweep(pass,local,1.9,rotor?5.65:3.05,n=>damage(n,'The patrol crew mistook your drone for a seabird.'),pass.time>12)
 }else pass.prev=null
 if(pass.time>=18){craft.visible=false;pass=null;notice.hidden=true}
 }
 return {frame,reset}
}
