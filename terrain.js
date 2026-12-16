import * as T from 'three'
const {sin,cos,abs,min,max}=Math, S=T.MathUtils.smoothstep
export function bed(x,z){
 const beach=z-270-2*sin(.06*x),r=z+4+4.8*(1-S(abs(x+130),1.9,5.1))+sin(.31*x)*.72+sin(.83*x)*.34
 const height=beach>0?1+min(beach*.105,4)+S(beach,37,81)*(12+sin(x*.08)*3)+S(beach,90,300)*16: max(-6.5,beach/45)+min(1,max(-10,(z+34)*.24))
 const rock=S(-r,0,5)*(1-S(-r,27,37))*(1-S(x,124,136))*(S(x,-302,-288)+1-S(x,-342,-322))
 const y=height-1+rock*(6.38+.21*sin(x*2.1)*cos(z*2.54)+.13*sin(z*.71+x))+.09*sin(x*.65)*sin(z*.41)+.07*sin(.41*z+.2*x)
 const shelf=Math.hypot((x+130)/3.45,(z+5)/2.45)
 return y+(.52+.015*sin(x*6))*(1-S(shelf,.83,1.08))
}
export function terrain(scene,sea){
let seed=12345;const R=()=> (seed=seed*16807%2147483647)/2147483647
const V=(...a)=>new T.Vector3(...a)
function grid(x0,x1,z0,z1,n,m){
 let g=new T.PlaneGeometry(x1-x0,z1-z0,n,m);g.rotateX(-Math.PI/2);g.translate((x1+x0)/2,0,(z1+z0)/2)
 const p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),y=bed(x,z)
 p.setY(i,y);let col=new T.Color(y>5?0x878952:y>3.6?0xc0a178:(z< -4&&y> -5)||Math.hypot((x+130)/3.5,(z+5)/2.45)<1.06?0x685541:0xf1d9ab).multiplyScalar(.87+.16*R()+.07*sin(x*.63+cos(.3*z)))
 c.push(...col.toArray())}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 let o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));o.receiveShadow=true;scene.add(o)
}
grid(-550,550,-50,5,1250,90);grid(-550,550,5,330,400,170);grid(-550,550,-450,-50,90,40);grid(-550,550,330,680,130,60)
const tmp=new T.Object3D()
function batch(g,n,fn){
 let mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({side:T.DoubleSide}),n)
 for(let i=0;i<n;i++){
 let [x,y,z,w,h,d,color,a=0,b=0,c=0]=fn(i)
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(a,b,c);tmp.updateMatrix()
 mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(color).multiplyScalar(.68+R()*.48))}
 mesh.receiveShadow=true;scene.add(mesh)
}
let rock=new T.DodecahedronGeometry(1,0)
batch(rock,6800,i=>{
 let x=-490+R()*640,z=-39+R()*36.8,w=.32+R()*1.35
 if(i<2200){x=R()*420-285;z=-6+R()**3*29;w=.13+R()*.52}
 if(i<900){x=R()*32-16;z=R()*220;w*=.52}
 if(abs(x+130)<3.6&&abs(z+5)<2.5)w*=.09
 return [x,bed(x,z)-w*.29,z,w,w*.56,w*.65,[0x785638,0x857558,0x504839,0x997956][i%4],.25*R(),R()*6,R()*.4]})
// Clumps of curved kelp blades
let blade=new T.PlaneGeometry(.14,1,1,6);blade.translate(0,.5,0)
let p=blade.attributes.position
for(let i=0;i<p.count;i++){let h=p.getY(i);p.setXYZ(i,p.getX(i)*sin(.15+2.9*h)+.07*sin(h*7),h,h*h*.48)}
blade.computeVertexNormals()
let bx,bz
batch(blade,16800,i=>{
 if(i%8===0){bx=R()*420-280;bz=-7+R()**3*20;if(i<4800){bx=R()*20-10;bz=R()*215}}
 let y=bed(bx,bz),h=y>-.4?.01:R()*.62+.16
 if(abs(bx+130)<3.35&&abs(bz+5)<2.4)h*=.15
 return [bx,y-.09,bz,h,h,h,[0x726118,0x57612b,0x936526,0x4d5420][i%4],R()*.45,i*2.4,R()-.5]})
batch(rock,1450,i=>{let x=R()*1000-500,z=R()*98+314,w=1+R()*5;return [x,bed(x,z),z,w,w*.95,w,0x4a623c,0,R()*6]})
batch(new T.BoxGeometry(),520,i=>{let x=R()*960-480,z=R()*85+333;return [x,bed(x,z),z,7+R()*8,6+R()*9,9,[0xf1eddf,0xbda284,0xe6d9cb][i%3],0,.13*R()]})
batch(rock,450,i=>{let x=105+R()*430,z=266+R()*53-23*sin(x*.014);return [x,bed(x,z),z,9,5+R()*7,9,0xb7875c,0,R()*6]})
// Encrusted stockless silhouette of the relocated historic anchor
function anchor(x,z,s){
 const root=new T.Group();if(s===1)root.name='Survey anchor';root.position.set(x,bed(x,z)+(s===1?.86:.125),z);root.scale.setScalar(s);if(s===1){root.rotation.order="ZXY";root.rotation.z=Math.PI/9;root.rotation.x=1.38;}scene.add(root)
 const rust=new T.MeshStandardMaterial({color:0xab5829,roughness:.98})
 function add(g,x,y,z){let o=new T.Mesh(g,rust);o.position.set(x,y,z);root.add(o);o.castShadow=true;return o}
 add(new T.CylinderGeometry(.095,.14,2.95,14),0,0,0).rotation.z=-Math.PI/2
 add(new T.TorusGeometry(.245,.048,9,28),1.68,.12,0).rotation.x=.49
 let curve=new T.CatmullRomCurve3([V(-.72,-1,-.46),V(-1.38,-.62,-.24),V(-1.52,0,0),V(-1.34,.71,.25),V(-.68,1.14,.43)])
 add(new T.TubeGeometry(curve,32,.11,10),0,0,0)
 let shape=new T.Shape();shape.moveTo(-.31,-.3);shape.lineTo(.51,.16);shape.lineTo(-.26,.32);shape.closePath()
 const fluke=add(new T.ExtrudeGeometry(shape,{depth:.06,bevelThickness:.02,bevelSize:.02}),-.7,1.14,.39);fluke.rotation.x=.83
 for(let i=0;i<145;i++){let q=i<80?curve.getPoint(R()):V(R()*2.9-1.45,0,0)
 add(rock,q.x,q.y+R()*.2-.1,q.z+R()*.2-.1).scale.setScalar(.022+R()*.052)}
}
anchor(-130,-5,1);
 // Low rock outcrop in the recess, supporting the exposed shank
 for(let i=0;i<13;i++){
 const x=-131.5+i*.238, z=-5+.09*sin(i)
 let stone=new T.Mesh(rock,new T.MeshStandardMaterial({color:[0x796957,0x78664b,0x8b785d][i%3]}))
 stone.position.set(x,-5.66,z);stone.scale.set(.48,.32+i*.078,.48+R()*.22)
 stone.receiveShadow=true;stone.castShadow=true;scene.add(stone)
 }
 // Weathered fallen crossbeams near the last few pile bents
 batch(new T.BoxGeometry(),26,i=>{
 let x=R()*8-4,z=R()*29-1.5,w=1.1+R()*4.1,h=.135+R()*.19
 return [x,bed(x,z)+h*.28,z,w,h,h*1.32,[0x504233,0x575041,0x625238,0x39392a][i%4],R()*.46,(R()-.5)*(i%5?1.05:2.6),(R()-.5)*.075]})
 anchor(-185,36,.65)
for(let i=0;i<105;i++){let z=-31+i*.33,o=new T.Mesh(new T.TorusGeometry(.16,.034,5,14),new T.MeshStandardMaterial({color:0x683e25}));o.position.set(45,bed(45,z)+.12,z);o.scale.y=1.6;o.rotation.set(Math.PI/2,i%2*1.4,0,'YXZ');scene.add(o)}
}
export function subLight(scene,sea){
const seen=new Set()
scene.traverse(o=>{
 let m=o.material;if(!m||seen.has(m)||!m.isMeshStandardMaterial&& !m.isMeshPhongMaterial)return;seen.add(m)
 m.onBeforeCompile=s=>{
 s.uniforms.ripple={value:sea.tex};s.uniforms.clockS=sea.time
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 loc=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 loc=instanceMatrix*loc;
 #endif
 wp=(modelMatrix*loc).xyz;
 #include <project_vertex>`)
 s.fragmentShader='varying vec3 wp;uniform sampler2D ripple;uniform float clockS;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 q=wp.xz+wp.y*.33;
 float grain=texture2D(ripple,(q+wp.y)/1.8).b;
 outgoingLight*=.86+.25*grain;
 if(wp.y<0.){
 float t=clockS*.045;
 vec2 a=texture2D(ripple,q*.073+t).rg-.5;
 float b=texture2D(ripple,q*.089+a*.057-t*.58).b;
 float c=pow(max(0.,1.-abs(b-.53)),15.);
 float l=length(cameraPosition-wp);
 float dep=min(9.,-wp.y);
 outgoingLight*=vec3(.86,.98,.96)*exp(-dep*vec3(.145,.047,.032))*(.73+.29*grain+.78*c);
 if(cameraPosition.y>=0.)outgoingLight=mix(outgoingLight,vec3(.001,.235,.26),1.-exp(-dep*.21));
 else outgoingLight*=vec3(.74,1.,1.)*(.90+.12*sin(wp.x+wp.y*.6+t*9.)+.27*texture2D(ripple,q*.037+t*.19).b);
 }
 #include <opaque_fragment>`)
 }
})
}
