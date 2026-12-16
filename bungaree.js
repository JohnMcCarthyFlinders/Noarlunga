import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,PI,atan2}=Math,V=(...p)=>new T.Vector3(...p)
export const period=82
// East is +Z, north is +X. The entire figure eight fits inside the lagoon.
// x >= 42, even before considering the separation along Z from the divers.
export function course(t){
 const a=t*2*PI/period
 return {x:64+22*sin(2*a),z:74+46*sin(a),heading:atan2(44*cos(2*a),46*cos(a))}
}
export function bungaree(scene){
 const hull=new T.Group();scene.add(hull);hull.name='RV Bungaree'
 const white=0xf5f6f1,blue=0x76beed,navy=0x0a2155,rubber=0x111820,metal=0xb2bdc3,glass=0x183d4c,yellow=0xffc400
 const parts=[],up=V(0,1,0)
 function part(g,col,x=0,y=0,z=0,q){
  if(q)g.applyQuaternion(q)
  g.translate(x,y,z)
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  const c=new T.Color(col),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)c.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const box=(c,x,y,z,w,h,d,pitch=0)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,new T.Quaternion().setFromAxisAngle(V(1,0,0),pitch))
 function rail(a,b,r=.018,col=metal){
  const start=V(...a),end=V(...b),vec=end.clone().sub(start),center=start.lerp(end,.5)
  part(new T.CylinderGeometry(r,r,vec.length(),10),col,...center.toArray(),new T.Quaternion().setFromUnitVectors(up,vec.normalize()))
 }
 function sheet(points,c){
  const verts=[]
  for(let i=2;i<points.length;i++)verts.push(...points[0],...points[i-1],...points[i])
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();part(g,c)
 }
 // Two asymmetric planing hulls with flared bows, rub rail and painted topsides.
 const stations=[[-3.73,1.2,1.05],[-2.6,1.24,1.08],[.35,1.24,1.14],[1.55,1.22,1.21],[2.5,1.14,1.27],[3.24,.98,1.32],[3.73,.79,1.34]]
 for(let s of [-1,1]){
  let prev
  for(const [z,w,h] of stations){
   const bow=Math.max(0,(z-2)/1.73)
   const ring=[[w,h],[w,h-.064],[w-.012,h-.147],[w-.03,h-.19],[w-.076,.14+.84*bow],[.84-.09*bow,-.51+1.32*bow],[.52+.19*bow,-.05+.96*bow],[.43+.25*bow,.51+.54*bow],[.43+.25*bow,h]].map(([x,y])=>[s*x,y,z])
   if(prev)for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;sheet([prev[i],ring[i],ring[j],prev[j]],[blue,blue,rubber,navy,blue,blue,blue,blue,blue][i])
   }
   if(!prev||z===3.73)sheet(ring,blue)
   if(prev){
    const edge=v=>[v[0]+s*.006,v[1],v[2]]
    rail(edge(prev[4]),edge(ring[4]),.038,blue)
    if(z>=2.5)rail(edge(prev[3]),edge(ring[3]),.026,rubber)
   }
   prev=ring
  }
  // Open cockpit, cabin side windows and windscreen.
  box(blue,s*1.13,1,-1.82,.12,.29,3.71)
  sheet([[s*1.216,1.06,-3.72],[s*1.25,1.1,-2.15],[s*1.245,.82,-2.52],[s*1.213,.78,-3.72]],blue)
  rail([s*.8,1.34,3.74],[s*.726,.945,3.74],.046,rubber)
  rail([s*.726,.945,3.74],[s*1.064,.38,2.5],.04,rubber)
  rail([s*.81,1.36,3.74],[s*.98,1.36,2.5],.028,rubber)
  sheet([[s*1.02,1.17,1.71],[s*.8,1.32,3.67],[s*.8,1.405,3.67],[s*1.02,1.51,1.71]],yellow)
  box(yellow,s*.95,1.30,.65,.14,.43,2.29)
  sheet([[s*1.03,1.48,-.49],[s*1.03,1.48,1.88],[s*.89,2.31,1.3],[s*.89,2.31,-.49]],yellow)
  for(const [a,b,c] of [[-.23,.43,.43],[.51,1.75,1.21]]){
   sheet([[s*1.03,1.54,a],[s*1.03,1.54,b],[s*.91,2.225,c],[s*.91,2.225,a]],glass)
   rail([s*1.03,1.54,a],[s*.91,2.23,a],.024,rubber)
  }
  sheet([[s*.032,1.5,1.9],[s*1.04,1.5,1.9],[s*.9,2.30,1.32],[s*.032,2.30,1.32]],glass)
  rail([s*1.04,1.49,1.91],[s*.9,2.31,1.33],.046,yellow)
  rail([s*.5,1.51,1.92],[s*.29,2.04,1.54],.013,rubber)
  rail([s*.14,2.03,1.55],[s*.52,2.03,1.55],.013,rubber)
  rail([s*.9,1.14,-1.53],[s*.91,2.31,-1.53],.04,white)
  rail([s*.9,1.16,-1.53],[s*.9,2.31,-.82],.029,metal)
  rail([s*1.15,1.14,.1],[s*1.15,1.58,.84])
  const bow=[[1.15,1.58,.84],[1.12,1.64,1.9],[1,1.73,2.86],[.72,1.77,3.58],[.34,1.77,3.69]]
  for(let i=1;i<bow.length;i++){
   const pt=([x,y,z])=>[s*x,y,z]
   rail(pt(bow[i-1]),pt(bow[i]));let [x,y,z]=bow[i];rail([s*x,y,z],[s*x,y-.49,z])
  }
  box(s>0?0x26b78e:0xda3222,s*.98,2.42,1.12,.13,.09,.21)
  // Twin Yamaha outboards, lower legs and props.
  const x=s*.78
  box(rubber,x,.62,-3.8,.39,.49,.28)
  box(0x414c5b,x,.64,-4.05,.51,.63,.6,.07)
  box(0x222935,x,.75,-4.07,.53,.23,.61,.07)
  box(metal,x,.65,-4.07,.54,.033,.62)
  box(0x38414d,x,-.1,-4,.2,.97,.31,-.16)
  rail([x,-.47,-3.88],[x,-.47,-4.34],.078,rubber)
  for(let k=0;k<3;k++)rail([x,-.47,-4.3],[x+.16*cos(k*2.094),-.47+.16*sin(k*2.094),-4.32],.039,metal)
  for(let z of [-2.98,-2.04])rail([s*1.14,1.16,z],[s*1.23,1.5,z-.17],.032,metal)
 }
 box(0xa6b1b4,0,.595,-.24,1.92,.16,6.94)
 box(white,0,.88,-3.53,2.28,.47,.18)
 box(yellow,0,1.27,2.18,1.88,.4,.68,.11)
 box(yellow,0,1.24,2.98,1.68,.14,1.49,.07)
 box(rubber,0,1.41,3.56,.33,.09,.65)
 box(yellow,0,1.24,.88,1.95,.52,1.87)
 rail([0,1.48,1.91],[0,2.36,1.29],.045,white)
 box(yellow,0,2.35,-.08,2.12,.135,3.23)
 box(rubber,0,2.32,-2.35,2.07,.08,1.5)
 box(yellow,0,2.44,-.1,1.9,.045,2.94)
 box(0x243948,0,2.47,-.66,1.61,.04,1.23)
 for(let i=-3;i<=3;i++)box(0x738998,i*.2,2.493,-.66,.009,.005,1.2)
 for(let s of [-1,1]){
  rail([s*.84,2.47,-1.36],[s*.84,2.76,-1.36],.023)
  rail([s*.86,2.46,.62],[s*.86,3.96,-.53],.012,white)
 }
 rail([-.88,2.76,-1.36],[.88,2.76,-1.36],.027)
 rail([0,2.46,.32],[0,2.96,.32],.029)
 rail([0,2.96,.32],[0,3.12,.32],.067,white)
 rail([-.4,2.47,.58],[-.4,2.61,.58],.13,white)
 box(yellow,0,.84,-2.77,1.1,.37,.56);box(blue,0,1.04,-2.77,1.14,.05,.6)
 for(let s of [-1,1]){
  box(0x273945,s*.48,1,-.29,.43,.6,.46)
  box(0x233347,s*.48,1.37,-.47,.43,.61,.13)
  part(new T.SphereGeometry(.123,12,8),0xc98a63,s*.48,1.81,-.3)
  box(0x202d45,s*.48,1.92,-.28,.27,.08,.32)
  box(s>0?yellow:0x325f7c,s*.48,1.5,-.29,.33,.43,.27)
 }
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48}))
 mesh.castShadow=mesh.receiveShadow=true;hull.add(mesh)
 // Make legible markings on both topsides without external fonts or images.
 function graphic(str,bg,fg,w,h){
  const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d')
  if(bg){g.fillStyle=bg;g.fillRect(0,0,1024,160)}
  g.fillStyle=fg;g.textAlign='center';g.font='bold 116px Arial';g.fillText(str,512,123,990)
  const pixels=g.getImageData(0,0,c.width,c.height).data
  const tex=new T.DataTexture(new Uint8Array(pixels.buffer),c.width,c.height)
  tex.repeat.y=-1;tex.offset.y=1;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.needsUpdate=true
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 }
 for(const s of [-1,1]){
  const name=graphic('RV BUNGAREE',null,'#101823',1.02,.19)
  name.rotation.y=s*PI/2;name.position.set(s*1.032,1.348,.16);hull.add(name)
  const id=graphic('458656',null,'#101823',.58,.18)
  id.rotation.y=s*PI/2;id.position.set(s*1.032,1.348,1.29);hull.add(id)
  const mark=graphic('Flinders University',null,'#182442',1.01,.17)
  mark.position.set(s*1.254,.966,-3.03);mark.rotation.y=s*PI/2;hull.add(mark)
 }
 // Wake sampled along the route behind the stern, so each turn leaves a curved trail.
 const foam=new T.InstancedMesh(new T.CircleGeometry(1,7),new T.MeshBasicMaterial({color:0xf1ffff,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}),440)
 foam.renderOrder=2;foam.frustumCulled=false;scene.add(foam)
 const tmp=new T.Object3D(),point=V()
 function update(t){
  const {x,z,heading}=course(t)
  hull.position.set(x,.035*sin(2.7*t)+.024*cos(t*1.8),z)
  hull.rotation.set(.017*sin(t*2.2)-.02,heading,.025*cos(t*2.4),'YXZ')
  point.set(x,1.17,z)
  for(let j=0;j<440;j++){
   const age=(j/440+t*.235)%1,s=j%2?1:-1,path=course(t-age*4.25)
   const lateral=s*(.79+age*2.6+.36*sin(j*792.3)+age*.61*cos(j*11.5))
   const aft=3.72+.4*sin(j*13.3)
   tmp.position.set(path.x+cos(path.heading)*lateral-aft*sin(path.heading),.054+.031*sin(j*8+t*3),path.z-sin(path.heading)*lateral-aft*cos(path.heading))
   tmp.rotation.set(-PI/2,path.heading,0,'YXZ');tmp.scale.setScalar((.13+.12*cos(j*73))*(1-age**2));tmp.updateMatrix();foam.setMatrixAt(j,tmp.matrix)
  }
  foam.instanceMatrix.needsUpdate=true
 }
 update(0)
 return {hull,point,update}
}
