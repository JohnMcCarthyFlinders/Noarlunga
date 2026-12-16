// Interpretive 1921 timber jetty, with repaired spans and shore-facing access stairs.
export function pier(T,scene,L) {
  let seed=1921
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const batches={}, V=(...p)=>new T.Vector3(...p), up=V(0,1,0)
  const box=new T.BoxGeometry(), tube=new T.CylinderGeometry(.5,.5,1,12),
    stone=new T.IcosahedronGeometry(1), cap=new T.SphereGeometry(.5,10,6)
  function grain(board){
    const c=document.createElement('canvas')
    c.width=board?1024:256;c.height=board?64:512
    const ctx=c.getContext('2d')
    if (!board){ctx.translate(256,0);ctx.rotate(Math.PI/2)}
    const w=board?1024:512,h=board?64:256
    ctx.fillStyle='#e7e3df';ctx.fillRect(0,0,w,h)
    for(let i=0;i<h*35;i++){
      const x=random()*w,y=random()*h,ln=1+random()**4*230
      ctx.strokeStyle=random()>.45?'#40261425':'#ffffff65'
      ctx.lineWidth=.2+random()
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+ln*.45,y+random()*4-2,x+ln,y+random()*2-1);ctx.stroke()
    }
    if(board){
      for(const x of [52,128,510,896,972])for(const y of [15,49]){
        ctx.fillStyle='#574636';ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill()
        ctx.fillStyle='#a6a8aa';ctx.beginPath();ctx.arc(x,y-.5,2.3,0,7);ctx.fill()
      }
      ctx.fillStyle='#58443870';ctx.fillRect(0,0,w,2);ctx.fillRect(0,h-2,w,2)
    }
    const t=new T.CanvasTexture(c)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
    return t
  }
  const timber=grain(false),plank=grain(true)
  const styles={
    boards:{map:plank}, wood:{map:timber}, pile:{map:timber},
    steel:{roughness:.35,metalness:.28}, metal:{roughness:.43,metalness:.25},
    light:{emissive:0xfff8de,emissiveIntensity:.34}, rock:{}, iron:{}
  }
  const geos={boards:box,wood:box,pile:tube,steel:tube,metal:box,light:cap,rock:stone,iron:tube}
  function part(k,col,x,y,z,w,h,d,q){
    const mat=new T.Matrix4().compose(V(x,y,z),q||new T.Quaternion(),V(w,h,d))
    ;(batches[k]??=[]).push([mat,new T.Color(col)])
  }
  function beam(k,col,a,b,w,d=w){
    const start=V(...a),end=V(...b),axis=end.clone().sub(start),m=start.lerp(end,.5)
    part(k,col,m.x,m.y,m.z,w,axis.length(),d,new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
  }
  const silver=0xbcc8ce, grey=0x839097, oak=0x917763, dark=0x594937
  const rail=(a,b,w=.052)=>beam('steel',silver,a,b,w)
  const board=()=>[0xd5bfa7,0xc7b7a5,0xc4ae99,0xbba793,0xd0c2b3,0xc8b099][Math.floor(random()*6)]
  function support(x,z,top=2.98,d=.39){
    part('pile',0x706153,x,(top+.44)/2,z,d,top-.44,d)
    part('pile',0x423a32,x,-3.78,z,d+.027,8.44,d+.027)
    for(let y of [top-.25,.54,-.12])part('iron',0x43413c,x,y,z,d+.049,.11,d+.049)
    for(let j=0;j<52;j++){
      const r=random()*6.283,rad=d*.51,y=.39-random()**1.6*5.8,s=.03+.066*random()
      part('rock',[0x554932,0x6b613b,0x97805b,0x323735,0x3e4831][j%5],x+rad*Math.sin(r),y,z+rad*Math.cos(r),s,s*1.65,s)
    }
  }
  const length=L+30, bays=Math.round(length/6), span=(length-.5)/bays
  const stairs=[[0,-1],[L/2,-1],[L+14,1]]
  for(let j=0;j<Math.ceil(length*5);j++)part('boards',board(),0,3.44,j*.2+.1,3.8,.12,.193)
  for(let j=0;j<=bays;j++){
    let z=.25+j*span
    part('wood',oak,0,2.88,z,4.1,.3,.38)
    for(let sign of [-1,1]){
      support(sign*1.43,z)
      part('metal',grey,sign*1.43,2.95,z+.205,.19,.4,.026)
      for(let y of [2.81,3.07])beam('iron',dark,[sign*1.43,y,z+.2],[sign*1.43,y,z+.25],.044)
      if(j%3===0)beam('wood',dark,[sign*1.43,.37,z+sign*.235],[-sign*1.43,2.78,z+sign*.235],.14,.12)
      if(j<bays && j%4===1)beam('wood',dark,[sign*1.55,.4,z],[sign*1.55,2.8,z+span],.16,.15)
    }
    if(j<bays)for(let x of [-1.7,-1.43,0,1.43,1.7])part('wood',oak,x,3.19,z+span/2,.2,.38,span)
    if(j%5===1){
      const x=1.85
      part('steel',grey,x,6.32,z,.116,6.2,.116)
      part('steel',grey,x,3.91,z,.186,1.26,.186)
      rail([x,9.37,z],[x-.68,9.66,z],.09)
      part('metal',grey,x-.92,9.65,z,.62,.12,.31)
      part('light',0xfff9e3,x-.92,9.575,z,.53,.09,.26)
    }
  }
  for(let side of [-1,1]){
    let x=1.84*side,start=0
    for(let [end,s] of [...stairs,[length,side]]){
      if(s!==side)continue
      let n=Math.ceil((end-start)/2.5)
      if(n>0){
        part('wood',oak,x,3.59,(start+end)/2,.105,.18,end-start)
        for(let j=0;j<=n;j++){
          let z=start+(end-start)*j/n
          rail([x,3.32,z],[x,4.56,z],.071)
          part('metal',grey,x,3.68,z,.13,.08,.13)
        }
        for(let y of [3.85,4.19,4.56])rail([x,y,start],[x,y,end],y===4.56?.066:.035)
      }
      start=end+2
    }
  }
  for(let x of [-1.84,0,1.84])rail([x,3.5,0],[x,4.56,0],.075)
  for(let y of [3.85,4.19,4.56])rail([-4.2,y,0],[1.84,y,0])
  part('wood',oak,0,3.59,0,3.8,.18,.13)
  for(const [z,s] of stairs){
    const x=s*3.05, steel=z===0, mat=steel?'metal':'boards'
    const floor=(off,y,len)=>{
      for(let j=0;j<len*5;j++)part(mat,steel?grey:board(),x,y-.055,z+off+.1+.2*j,2.35,.11,.193)
      for(let a of [-.94,.94])part('wood',dark,x+a,y-.21,z+off+len*.5,.19,.2,len)
    }
    floor(0,3.5,2); floor(7,.5,2)
    for(let a of [-.94,.94]){
      for(let j of [.23,1.8,7.2,8.8])support(x+a,z+j,j<2?3.25:.26,.29)
    }
    if(z>0)rail([s*1.84,4.56,z],[s*4.2,4.56,z])
    rail([s*4.2,4.56,z],[s*4.2,4.56,z+2])
    rail([s*4.2,3.5,z],[s*4.2,4.56,z])
    for(let [off,base,n] of [[2,3.5,16],[9,.5,8]]){
      const dz=5/16,dy=3/16
      for(let j=0;j<n;j++){
        let y=base-(j+1)*dy,zz=z+off+(j+.5)*dz
        part(mat,steel?grey:board(),x,y-.04,zz,2.25,.08,dz)
        if(steel)part('metal',0xebbc39,x,y+.002,zz+.127,2.25,.01,.05)
      }
      for(let a of [-1.07,1.07]){
        const p=x+a,b=z+off
        beam(steel?'metal':'wood',steel?grey:oak,[p,base-.19,b],[p,base-.19-n*dy,b+dz*n],.115,.24)
        for(let h of [.53,1.04]){
          rail([p,base+h,b],[p,base+h-n*dy,b+dz*n])
          if(off===9)rail([p,base+h,b-2],[p,base+h,b])
        }
        for(let j=0;j<=n;j+=4)rail([p,base-j*dy-.15,b+j*dz],[p,base-j*dy+1.04,b+j*dz])
      }
    }
  }
  for(const [key,list] of Object.entries(batches)){
    const mesh=new T.InstancedMesh(geos[key],new T.MeshStandardMaterial(styles[key]),list.length)
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.castShadow=key!=='rock';mesh.receiveShadow=true;mesh.name='Jetty '+key
    scene.add(mesh)
  }
}
