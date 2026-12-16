// Distances in metres. Local +X is the direction a person faces.
export function people(T,scene,bed){
 const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),{sin,cos,PI,sqrt,max,min}=Math
 const S=T.MathUtils.smoothstep,L=T.MathUtils.lerp
 const temp=new T.Object3D(),q=new T.Quaternion(),basis=new T.Quaternion(),origin=V(),colour=new T.Color()
 function batch(geometry,count,mat=new T.MeshStandardMaterial()){
  const o=new T.InstancedMesh(geometry,mat,count);o.count=0;o.frustumCulled=false;o.castShadow=!mat.transparent;o.receiveShadow=true;scene.add(o);return o
 }
 const balls=batch(new T.SphereGeometry(1,12,9),650),rods=batch(new T.CylinderGeometry(.83,1,1,10),380),spray=batch(new T.SphereGeometry(1,6,4),220,new T.MeshBasicMaterial({transparent:true,opacity:.76,depthWrite:false}))
 const all=[balls,rods,spray]
 function set(x,y,z,yaw=0,pitch=0){origin.set(x,y,z);basis.setFromEuler(new T.Euler(0,yaw,pitch,'YXZ'))}
 function part(mesh,p,w,h,d,c,rot){
  temp.position.copy(p).applyQuaternion(basis).add(origin)
  temp.quaternion.copy(basis);if(rot)temp.quaternion.multiply(rot)
  temp.scale.set(w,h,d);temp.updateMatrix()
  mesh.setMatrixAt(mesh.count,temp.matrix);mesh.setColorAt(mesh.count++,colour.set(c))
 }
 function egg(p,w,h,d,c){part(balls,p,w,h,d,c)}
 function link(a,b,r,c,mesh=rods){
  const delta=b.clone().sub(a),len=delta.length()
  if(len<.00001)return
  q.setFromUnitVectors(Y,delta.normalize())
  part(mesh,a.clone().lerp(b,.5),r,mesh===balls?len*.62:len,r,c,q)
 }
 const dark=0x192731,cream=0xf8f5df,skins=[0xb4764b,0xe2aa7f,0x905539,0xf2bb89],shirts=[0x165b73,0xe6af43,0xb64535,0x244667]
 function person(i,fish,step=0,tuck=0,arms=0,swim=0,phase=0){
  const skin=skins[i%4],shirt=fish?shirts[i%4]:[0x204958,0x276f9a,0x902b42,0x23273b][i%4],shorts=fish?dark:[0xf3a31d,0x181f2a,0x192934,0x1cb5ab][i%4]
  egg(V(0,0,0),.137,.145,.18,shorts)
  egg(V(.014,.27,0),.136,.303,.204,shirt)
  egg(V(.01,.441,0),.134,.118,.235,shirt)
  link(V(.026,.48,0),V(.043,.64,0),.072,skin)
  egg(V(.044,.69,0),.119,.15,.11,skin)
  egg(V(.153,.674,0),.026,.038,.028,skin)
  egg(V(.018,.777,0),.131,.085,.122,fish?cream:shorts)
  egg(V(.136,.718,0),.035,.035,.109,dark)
  if(fish)egg(V(i%2?.09:.025,.766,0),i%2?.159:.213,.015,i%2?.124:.214,cream)
  for(const k of [-1,1]){
   const hip=V(0,-.005,k*.097),bend=k*step,run=sin(phase+k*PI/2)
   const a=.07+.39*bend+1.12*tuck+.17*swim*run,b=a-.12-.51*max(0,-bend)-1.65*tuck-.22*swim
   const knee=hip.clone().add(V(.423*sin(a),-.423*cos(a),k*.021)),ankle=knee.clone().add(V(.417*sin(b),-.417*cos(b),k*.016))
   link(hip,knee,.092,skin);link(hip,hip.clone().lerp(knee,.68),.108,shorts)
   egg(knee,.065,.066,.064,skin)
   link(knee,ankle,.064,skin);link(knee,knee.clone().lerp(ankle,.7),.068,skin,balls)
   egg(ankle.clone().add(V(.052,-.043,0)),.127,.056,.054,fish?dark:skin)
   const shoulder=V(.016,.427,k*.203),elbow=V(-.11*bend,.152,k*(.237+.21*arms)),hand=V(.063-.21*bend,-.115,k*(.232+.53*arms))
   if(fish){elbow.set(.13,.19,k*.204);hand.set(.384+k*.082,.275+k*.038,k*.041)}
   else{
    elbow.y+=.26*arms;hand.y+=.51*arms
    if(swim){
     const h=phase+k*PI/2
     elbow.lerp(V(.28*sin(h),.427+.27*cos(h),k*.312),swim)
     hand.lerp(V(.52*sin(h),.427+.55*cos(h),k*.32),swim)
    }
   }
   link(shoulder,elbow,.067,skin);link(shoulder,shoulder.clone().lerp(elbow,.65),.083,shirt)
   egg(elbow,.054,.055,.053,skin);link(elbow,hand,.053,skin);egg(hand,.055,.067,.042,skin)
  }
 }
 // Leave the seaward ten metres clear. Curve the monofilament into the water.
 const lines=[]
 for(const [i,z] of [15.1,30.8,35.6,61,94,135,181,228].entries()){
  set(-1.32,4.424,z,PI);person(i,true)
  const a=V(.15,.17,0),end=V(2.63,1.23+i%3*.52,.12*sin(z))
  link(a,end,.018,dark);link(a,a.clone().lerp(end,.155),.027,0xac824a)
  egg(V(.401,.194,0),.054,.07,.054,0xb6bcc1)
  for(let f=1;f<=5;f++)egg(a.clone().lerp(end,f*.2),.024,.024,.022,cream)
  link(V(-.12,-.914,.67),V(-.12,-.61,.67),.148,cream)
  set(0,0,0)
  const tip=V(-1.32-end.x,4.424+end.y,z-end.z),float=V(-11-i%4*2,.04,z+2*cos(z))
  egg(float,.052,.069,.052,0xff6032)
  let prev=tip
  for(let j=1;j<=12;j++){const u=j/12,p=tip.clone().lerp(float,u);p.y-=.52*sin(u*PI);lines.push(prev,p);prev=p}
 }
 const line=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color:0xf4f9eb,transparent:true,opacity:.66}));scene.add(line)
 const baseline=all.map(o=>o.count)
 function swimmer(i,t){
  const Z=21.1+i*1.48,v=2.28+.14*i,h=1.72+i*.1
  const contact=(h+sqrt(h*h+19.62*4.59))/9.81
  const impact=1.84+v*contact
  let x=1.84,y=5.52,z=Z,yaw=0,tilt=0,step=0,tuck=0,arms=.32,swim=0
  if(t<contact){
   x+=v*t;y+=h*t-4.905*t*t
   tuck=sin(PI*t/contact)**2*.73;tilt=-.29*tuck;arms=.32+.64*sin(PI*t/contact)
  }else if(t<8){
   const u=t-contact,f=S(u,0,8-contact)
   x=L(impact,3.07,f)+.53*sin(PI*f);z=L(Z,17.32,f)
   y=L(.9-8.6*u,-1.06,S(u,0,.34))+.83*S(u,.34,1.5)+.052*sin(6*t)+.76*S(t,7,8)
   yaw=1.57*S(u,.35,1.5)+.35*S(u,1.5,3)-.35*S(t,7,8)
   swim=S(u,.38,1.4)*(1-S(t,6.96,8));tilt=-1.13*swim;arms=.29
  }else if(t<17){
   x=3.07;z=L(17.32,5,(t-8)/9);yaw=PI/2
   const rise=(a,b)=>min(1,max(0,(a-z)/(a-b)))
   y=.515+.7*rise(16.4,15.2)+.9*rise(13.4,11.9)+2.32*rise(9.9,6)
   step=sin(9*t);tilt=-.08
  }else if(t<28.4){
   let f=S(t,17,18.7)
   x=L(3.07,1.17,f);z=L(5,Z,min(1,max(0,(t-18.5)/9.7)))
   yaw=PI/2+PI/2*S(t,17,17.5)+PI/2*S(t,18.2,18.9)+PI/2*S(t,27.7,28.4)
   y=4.43;step=sin(t*8)*(1-S(t,28,28.4))
  }else{
   let f=S(t,28.4,29.6)
   x=L(1.17,1.84,f);y=L(4.43,5.52,f)-.21*sin(PI*S(t,29.6,30))
   tuck=.65*sin(PI*f)+.38*sin(PI*S(t,29.6,30));arms=.32
  }
  set(x,y,z,yaw,tilt);person(i,false,step,tuck,arms,swim,t*5)
  const dt=t-contact
  if(dt>0&&dt<1.15){
   set(impact,0,Z)
   for(let k=0;k<63;k++){
    const angle=k*2.4,r=(.56+.65*sin(k*13)**2)*dt+.12,H=dt*(2.24+3.24*sin(k*7)**2-4.9*dt)
    if(H<0)continue
    const size=.047*(1-dt/1.15)
    part(spray,V(r*cos(angle),H,r*sin(angle)),size,size*1.5,size,0xd9ffff)
   }
  }
 }
 return function update(t){
  all.forEach((m,i)=>m.count=baseline[i])
  for(let i=0;i<4;i++)swimmer(i,(t+[.34,28.24,12.1,18.66][i])%30)
  for(const m of all){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
