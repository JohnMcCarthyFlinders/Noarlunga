import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Fictional Australian coastal survey helicopter, local +Z forward.
export function helicopter(T,scene){
 const craft=new T.Group();scene.add(craft);craft.visible=false
 const {PI,cos,sin}=Math,V=(...v)=>new T.Vector3(...v)
 const gold=0xffbd11,red=0xe5321b,ink=0x1c2633,white=0xfffdf2,alloy=0x868e90
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12,side:T.DoubleSide})
 function batch(parent=craft,x=0,y=0,z=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function part(g,geom,c,x,y,z){
   const o=new T.Mesh(geom,solid)
   o.position.set(x,y,z);g.add(o)
   const rgb=new T.Color(c),colors=[]
   for(let i=0;i<geom.attributes.position.count;i++)colors.push(rgb.r,rgb.g,rgb.b)
   geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));return o
 }
 function box(g,c,x,y,z,w,h,d){return part(g,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function egg(g,c,x,y,z,w,h,d){return part(g,new T.SphereGeometry(1,22,14).scale(w,h,d),c,x,y,z)}
 function rod(g,c,a,b,r,s=r){
   a=V(...a);b=V(...b)
   const center=a.clone().lerp(b,.5),dir=b.sub(a)
   let m=part(g,new T.CylinderGeometry(s,r,dir.length(),14),c,...center.toArray())
   m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m
 }
 function bake(g){
   const list=[]
   for(const child of [...g.children]){
     child.updateMatrix()
     const geom=child.geometry.applyMatrix4(child.matrix)
     geom.deleteAttribute('uv');list.push(geom.index?geom.toNonIndexed():geom);g.remove(child)
   }
   const o=new T.Mesh(mergeGeometries(list),solid)
   o.castShadow=o.receiveShadow=true;g.add(o)
 }
 const hull=batch()
 egg(hull,gold,0,.02,-.56,1.01,1.02,1.65)
 egg(hull,red,0,-.50,.05,1.02,.59,2.07)
 egg(hull,gold,0,-.295,.18,1.046,.37,2.04)
 egg(hull,white,0,-.23,.17,1.055,.24,2.04)
 egg(hull,gold,0,.855,-.3,.77,.396,1.48)
 egg(hull,ink,0,.83,.78,.785,.163,.82)
 // Exposed cabin, windshield frame and helmeted crew.
 const glass=new T.Mesh(new T.SphereGeometry(1,36,22).scale(1.008,.931,1.76),new T.MeshPhongMaterial({
   transparent:true,opacity:.42,shininess:58,color:0x1b6d97,specular:0xa7ebff,depthWrite:false
 }))
 glass.position.set(0,.055,.497);craft.add(glass)
 for(const s of [-1,1]){
   const x=s*.413
   egg(hull,ink,x,.196,.66,.288,.525,.245)
   egg(hull,red,x,.218,.875,.219,.315,.173)
   egg(hull,white,x,.518,1.003,.171,.181,.17)
   egg(hull,ink,x,.522,1.092,.16,.112,.114)
   for(const k of [-1,1]){
     rod(hull,red,[x+k*.178,.355,.95],[x+k*.142,.16,1.321],.071)
     rod(hull,ink,[x+k*.142,.16,1.321],[x+k*.142,.213,1.45],.067)
     rod(hull,ink,[x+k*.114,.35,1.01],[x+k*.061,.05,1.064],.023)
   }
   rod(hull,gold,[s*1.01,-.11,.52],[s*.795,.7,.52],.054)
   rod(hull,gold,[s*.985,-.11,.98],[s*.637,.758,.965],.046)
   egg(hull,ink,s*.852,.818,-.76,.095,.214,.545)
   for(let i=0;i<6;i++)box(hull,alloy,s*.944,.796,-1.068+i*.12,.016,.236,.028)
   rod(hull,alloy,[s*.45,.86,-1.18],[s*.45,.97,-1.97],.19,.163)
   rod(hull,ink,[s*.45,.97,-1.97],[s*.45,.974,-1.996],.134)
   for(let z of [-.92,.97])rod(hull,ink,[s*.65,-.633,z],[s*.915,-1.329,z],.047)
   rod(hull,ink,[s*.915,-1.33,-1.646],[s*.915,-1.33,1.506],.058)
   rod(hull,ink,[s*.915,-1.33,1.506],[s*.915,-1.187,1.811],.058)
 }
 for(let i=0;i<10;i++){
   const pt=a=>[0,.055+.939*sin(a),.497+1.77*cos(a)]
   rod(hull,gold,pt(i*.129-.143),pt((i+1)*.129-.143),.039)
 }
 egg(hull,ink,0,-.768,1.46,.21,.204,.21)
 egg(hull,0x426986,0,-.762,1.603,.151,.144,.134)
 rod(hull,ink,[0,1,0],[0,1.65,0],.082)
 rod(hull,alloy,[0,1.31,0],[0,1.465,0],.188)
 // Tapered tail boom, stabilisers and swept fin.
 const boom=t=>[0,.138+.59*t,-1.39-4.56*t]
 for(const [a,b,c] of [[0,.29,red],[.29,.71,gold],[.71,.78,white],[.78,.85,red],[.85,.92,white],[.92,1,red]])
   rod(hull,c,boom(a),boom(b),.373-.25*a,.373-.25*b)
 box(hull,red,0,.61,-4.823,2.26,.073,.46)
 for(let s of [-1,1])box(hull,white,s*1.03,.61,-4.823,.124,.081,.463)
 const outline=new T.Shape()
 outline.moveTo(-.523,-.41);outline.lineTo(-.155,1.509);outline.lineTo(.32,1.509);outline.lineTo(.089,-.41);outline.closePath()
 part(hull,new T.ExtrudeGeometry(outline,{depth:.103,bevelEnabled:false}),gold,-.052,.712,-5.83).rotation.y=PI/2
 box(hull,red,0,2.154,-5.911,.118,.153,.47)
 rod(hull,alloy,[-.17,.74,-5.82],[.244,.74,-5.82],.075)
 bake(hull)
 // Readable high-contrast patrol livery, mirrored in location only.
 if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=1024;c.height=160
   const ctx=c.getContext('2d')
   ctx.fillStyle='#ffbd11';ctx.fillRect(0,0,1024,160)
   ctx.fillStyle='#162130';ctx.textAlign='center';ctx.font='900 122px Arial'
   ctx.fillText('SHARK PATROL',512,123,974)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   for(const s of [-1,1]){
     const shape=new T.PlaneGeometry(1.93,.302,24,4),p=shape.attributes.position
     for(let i=0;i<p.count;i++){
       let y=p.getY(i)-.274,z=.08-p.getX(i)*s
       p.setXYZ(i,s*(1.08*Math.sqrt(1-((z-.16)/2.29)**2)),y,z)
     }
     shape.computeVertexNormals()
     craft.add(new T.Mesh(shape,new T.MeshBasicMaterial({map,side:T.DoubleSide})))
   }
 }
 const rotor=batch(craft,0,1.62,0),tail=batch(craft,.238,.74,-5.82)
 egg(rotor,red,0,.044,0,.26,.129,.26)
 for(let i=0;i<3;i++){
   const a=i*2*PI/3
   for(let [r,l,c] of [[2.37,4.74,ink],[4.8,.12,white],[4.953,.186,gold]])
     box(rotor,c,r*cos(a),0,-r*sin(a),l,.038,.21).rotation.y=a
 }
 for(const s of [-1,1]){
   box(tail,ink,0,s*.401,0,.045,.802,.118)
   box(tail,red,0,s*.852,0,.046,.102,.12)
 }
 bake(rotor);bake(tail)
 function blur(g,r,x){
   const disc=new T.Mesh(new T.RingGeometry(.21*r,r,72),new T.MeshBasicMaterial({color:0x9eaab0,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide}))
   disc.rotation[x]=PI/2;g.add(disc)
 }
 blur(rotor,5.05,'x');blur(tail,.9,'y')
 const light=new T.Mesh(new T.SphereGeometry(.079,10,8),new T.MeshBasicMaterial({color:0xff3824}))
 light.position.set(0,2.25,-5.88);craft.add(light)
 return {craft,update(t){rotor.rotation.y=t*31;tail.rotation.x=t*94;light.visible=t%1.1<.19}}
}
