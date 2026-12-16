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
  // North-side openings measured approximately by counting bays on aerial photographs.
  const stairs=[[4,1],[164,1],[L+15,1]]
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
    if(j%6===3){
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
  for(let y of [3.85,4.19,4.56])rail([-1.84,y,0],[1.84,y,0])
  part('wood',oak,0,3.59,0,3.8,.18,.13)
  // Outer stair runs landward. The middle landing is approached from the opposite end.
  for(const [z] of stairs){
    const sea=z===4, beach=z>L, dir=sea?1:-1, x=sea?3.02:2.94
    const Z=u=>z+(dir===1?0:2)+dir*u
    const width=2*(x-1.9), grating=0xd5a13c
    const mkRail=(a,b,d=.05)=>rail([a[0],a[1],Z(a[2])],[b[0],b[1],Z(b[2])],d)
    // Amber mesh grating over framed landings and treads, visible gaps and contrasting nosings
    function tread(u,y,len){
      if(!sea){part('boards',board(),x,y-.046,Z(u+len/2),width,.09,len-.006);return}
      const n=Math.round(len/.065)
      for(let i=0;i<n;i++)part('metal',grating,x,y-.025,Z(u+(i+.5)*len/n),width,.05,len/n*.64)
      for(let i=0;i<=26;i++)part('metal',0xc18d2f,x+width*(i/26-.5),y-.03,Z(u+len*.5),.024,.05,len)
      part('metal',0x493826,x,y-.016,Z(u+len-.024),width,.038,.044)
    }
    function platform(u,y,len,outer=true,inner=true){
      let n=Math.ceil(len/.25)
      for(let j=0;j<n;j++)tread(u+j*len/n,y,len/n)
      for(let a of [-1,1]){
        let X=x+a*(width/2-.14)
        part(sea?'metal':'wood',sea?grey:dark,X,y-.184,Z(u+len/2),.17,.19,len)
        if(a===1||u>0){
          for(let f of [u+.16,u+len-.16]){
            if(y>.54)support(X,Z(f),y-.24,.245)
            else part('steel',0x3f4849,X,(y-8)/2,Z(f),.21,y+7.8,.21)
          }
        }
        if(a===1?outer:inner)guard(a,u,u+len,y,y)
      }
      for(let f of [u+.16,u+len-.16])part(sea?'metal':'wood',sea?grey:oak,x,y-.29,Z(f),width+.12,.14,.16)
    }
    function guard(a,u,v,y,endY){
      let X=x+a*(width/2-.04),n=Math.ceil((v-u)/1.4)
      for(let j=0;j<=n;j++){
        let h=y+(endY-y)*j/n,t=u+(v-u)*j/n
        part('metal',silver,X,h+.44,Z(t),.065,1.22,.065)
      }
      for(let h of [.43,.75,1.04])mkRail([X,y+h,u],[X,endY+h,v],h>1?.065:.037)
    }
    function flight(u,y,n,dy,dz=.298){
      for(let j=0;j<n;j++)tread(u+j*dz,y-(j+1)*dy,dz)
      for(let a of [-1,1]){
        let X=x+a*(width/2-.04)
        beam(sea?'metal':'wood',sea?grey:oak,[X,y-.16,Z(u)],[X,y-.16-dy*n,Z(u+n*dz)],.1,.22)
        guard(a,u,u+dz*n,y,y-dy*n)
      }
    }
    platform(0,3.5,2,true,false)
    for(let y of [3.87,4.21,4.54])mkRail([1.84,y,0],[x*2-1.94,y,0])
    if(sea){
      flight(2,3.5,13,2.32/13,.3)
      platform(5.9,1.18,2)
      flight(7.9,1.18,5,.18,.3)
      platform(9.4,.28,1.8)
      flight(11.2,.28,4,.175,.3)
      platform(12.4,-.42,1.62,false,false)
      for(let a of [-1,1])part('steel',0x40454a,x+a*.97,-3.25,Z(12.6),.19,9.5,.19)
    }else if(beach){
      flight(2,3.5,7,.155)
      platform(4.086,2.415,1.45)
      flight(5.536,2.415,14,.159)
    }else{
      flight(2,3.5,15,.183)
      platform(6.47,.755,2.75,false,true)
      for(let a of [-.36,.36]){
        mkRail([x+a,-.93,9.29],[x+a,1.65,9.29],.065)
        mkRail([x+a,1.65,9.29],[x+a,1.65,8.75],.065)
        mkRail([x+a,1.65,8.75],[x+a,.74,8.75],.065)
      }
      for(let i=0;i<6;i++)mkRail([x-.36,.7-i*.30,9.29],[x+.36,.7-i*.30,9.29],.062)
    }
  }
  for(const [key,list] of Object.entries(batches)){
    const mesh=new T.InstancedMesh(geos[key],new T.MeshStandardMaterial(styles[key]),list.length)
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.castShadow=key!=='rock';mesh.receiveShadow=true;mesh.name='Jetty '+key
    scene.add(mesh)
  }
}
