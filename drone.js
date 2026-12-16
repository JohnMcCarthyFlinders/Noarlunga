import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function vehicle(scene){
 const root=new T.Group(),body=new T.Group();scene.add(root);root.add(body)
 const metal=new T.MeshStandardMaterial({color:0xc5cdd3,metalness:.24,roughness:.31})
 const black=new T.MeshStandardMaterial({color:0x172331}),trim=new T.MeshStandardMaterial({color:0x46525d})
 function part(g,m,x,y,z,parent=body){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.castShadow=true;return o}
 const box=(x,y,z,w,h,d,r,m=metal)=>part(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 box(0,0,0,.82,.365,1.02,.18,trim)
 box(0,.094,0,.85,.28,1.04,.13)
 box(0,-.123,0,.79,.19,1,.09)
 box(0,-.02,.508,.55,.136,.06,.03,black)
 for(let j=-3;j<=3;j++)box(j*.063,-.02,.542,.027,.086,.01,.003,trim)
 let blades=[]
 for(let s of [-1,1]){
 const led=new T.MeshBasicMaterial({color:s>0?0x38ffd7:0xff4731})
 box(s*.34,.07,.489,.083,.044,.058,.02,led)
 box(s*.36,-.248,0,.062,.053,.89,.025,black)
 for(let b of [-1,1]){
 const x=s*.64,z=b*.361
 box(s*.446,0,z*.89,.35,.116,.143,.05,trim).rotation.y=-s*b*.29
 const holder=new T.Group();holder.position.set(x,.041,z);body.add(holder)
 for(let [r,h,m] of [[.26,.147,black],[.264,.074,metal],[.265,.01,trim]]){
 part(new T.CylinderGeometry(r,r,h,48,1,true),m,0,0,0,holder);m.side=T.DoubleSide}
 part(new T.TorusGeometry(.243,.023,8,48),metal,0,.073,0,holder).rotation.x=Math.PI/2
 part(new T.CylinderGeometry(.066,.06,.183,24),trim,0,0,0,holder)
 const rotor=new T.Group();holder.add(rotor);blades.push([holder,rotor,b*s])
 for(let i=0;i<3;i++)part(new T.BoxGeometry(.442,.013,.038),black,0,.035,0,rotor).rotation.y=i*Math.PI/3
 part(new T.CylinderGeometry(.042,.05,.032,24),metal,0,.096,0,holder)
 }
 }
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 function decal(img){
 ctx.save();ctx.translate(512,512);ctx.fillStyle='#ffd300';ctx.beginPath();ctx.arc(0,0,509,0,7);ctx.fill()
 if(img)ctx.drawImage(img,-335,-304,670,546)
 ctx.strokeStyle=ctx.fillStyle='#232e4e';ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,0,485,0,7);ctx.stroke()
 ctx.textAlign='center';ctx.font='bold 77px Arial'
 for(let [str,sign] of [['FLINDERS UNIVERSITY',1],['MARITIME ARCHAEOLOGY PROGRAM',-1]]){
 [...str].forEach((ch,i)=>{ctx.save();ctx.rotate((i-(str.length-1)/2)*.113*sign);ctx.fillText(ch,0,sign===1?-386:445);ctx.restore()})}
 ctx.font='900 105px Arial';ctx.fillText('FUMAP',0,290);ctx.restore();tex.needsUpdate=true
 }
 decal();let img=new Image();img.onload=()=>decal(img);img.src='shield.webp'
 part(new T.CircleGeometry(.314,80),new T.MeshBasicMaterial({map:tex}),0,.236,.022).rotation.x=-Math.PI/2
 return {root,update(t,wet,bank,forward){body.rotation.z=bank;body.rotation.x=forward+(wet?.08:0);body.position.y=.018*Math.sin(t*2.8)
 for(const [h,r,s] of blades){h.rotation.x=T.MathUtils.lerp(h.rotation.x,wet?1.1:0,.16);r.rotation.y=t*28*s}}}
}
