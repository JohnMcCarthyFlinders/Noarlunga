// Sepia apama. Local +Z points towards the arms. Distances in metres.
export function cuttle(T,scene,bed){
  const {sin,cos,PI,sqrt,max,min,atan2,abs}=Math, TAU=PI*2, V=(...a)=>new T.Vector3(...a)
  const animal=new T.Group(), skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,side:T.DoubleSide})
  animal.name='Southern giant cuttlefish'; animal.visible=false; scene.add(animal)
  const pale=new T.Color(0xffe5b5), ink=new T.Color(0x401322), bronze=new T.Color(0xe27439)
  function mesh(geo,mat=skin){
    const o=new T.Mesh(geo,mat);o.receiveShadow=true;animal.add(o);return o
  }
  function grid(n,m,point){
    const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position,colors=[]
    for(let i=0;i<p.count;i++){
      const [x,y,z,c]=point((i%(n+1))/n,Math.floor(i/(n+1))/m)
      p.setXYZ(i,x,y,z); colors.push(c.r,c.g,c.b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
    mesh(g);return g
  }
  // Mottled mantle with pale cuttlebone ridges and broken zebra markings.
  const radius=u=>sqrt(max(0,1-(u*1.78-1)**2))*(.135+.029*u)
  grid(94,64,(u,v)=>{
    const a=TAU*v,x=radius(u)*cos(a),y=radius(u)*.71*sin(a),z=u*.52-.365
    const f=sin(u*71+sin(a*6)*1.4+sin(9*u+a)*3)+sin(u*47+a*5)*.57+sin(u*193+sin(a*15))*sin(a*26)*.55
    const c=ink.clone().lerp(bronze,.34+.24*f+.12*cos(a*12))
    c.lerp(pale,T.MathUtils.smoothstep(f,.62,1.07)*.94).lerp(pale,T.MathUtils.smoothstep(-sin(a),.1,.95))
    const r=1+.026*sin(a*18+u*59)*sin(u*74)
    return [x*r,y*r+.018*u,z,c]
  })
  const fins=[]
  for(const s of [-1,1]){
    const g=grid(64,6,(u,v)=>{
      const width=.064*(sin(PI*u)**.46)
      const c=new T.Color(0xbf724b).lerp(pale,.44+.27*cos(64*u)+.26*v)
      if(v>.95)c.setHex(0x74faed)
      return [s*(radius(u)*.93+v*width),0,u*.52-.365,c]
    })
    fins.push(g)
  }
  function solid(c){return new T.MeshStandardMaterial({color:c,roughness:.42})}
  const copper=solid(0xb25a33),gold=solid(0xffcf71),black=solid(0x081424),white=solid(0xfff1c8)
  function oval(mat,x,y,z,w,h,d){
    const o=mesh(new T.SphereGeometry(1,20,14),mat);o.position.set(x,y,z);o.scale.set(w,h,d);return o
  }
  oval(copper,0,.001,.158,.118,.089,.115)
  for(const s of [-1,1]){
    oval(copper,s*.093,.047,.19,.064,.057,.068)
    const eye=new T.Group();eye.position.set(s*.126,.052,.207);eye.rotation.y=s*.98;animal.add(eye)
    function iris(m,x,y,z,w,h,d){eye.add(oval(m,x,y,z,w,h,d))}
    iris(black,0,0,0,.043,.039,.022)
    iris(gold,0,0,.003,.041,.036,.022)
    const w=[[-.034,.012],[-.02,-.01],[0,.001],[.019,-.01],[.034,.012]]
    const pupil=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(w.map(([x,y])=>V(x,y,.027-x*x*10))),28,.0065,8),black)
    eye.add(pupil)
    iris(white,-.014,.014,.023,.005,.005,.003)
  }
  const arms=[]
  for(let i=0;i<8;i++){
    const a=i*PI/4+.3
    const g=grid(20,8,(u,v)=>{
      const r=.024*(1-.94*u), spread=.057+u*u*.056
      const color=copper.color.clone().lerp(pale,.34+.27*sin(TAU*v)+.29*sin(u*38))
      return [spread*cos(a)+r*cos(v*TAU),spread*.75*sin(a)+r*sin(v*TAU)-.048*u,.208+(.18+.035*sin(a*3))*u,color]
    })
    arms.push({g,base:g.attributes.position.array.slice(),a})
  }
  const goal=V(),delta=V(),last=V(),start=V(),away=V()
  let elapsed=0,side=1
  function reset(){elapsed=0; animal.visible=false}
  return function update(t,dt,p,yaw){
    if(p.y>-.6||p.distanceToSquared(last)>64)reset()
    last.copy(p)
    if(p.y>-.6)return
    elapsed+=dt
    if(elapsed>35){side=-side;reset();return}
    if(elapsed>=22){animal.visible=false;return}
    if(elapsed<3)return
    const right=side*(1.28+.38*sin(t*.83)),forward=2.05+.52*cos(t*.91)
    goal.set(p.x+right*cos(yaw)-forward*sin(yaw),p.y-.31+.28*sin(t*1.94),p.z-right*sin(yaw)-forward*cos(yaw))
    if(!animal.visible){
      if(elapsed>16)return
      start.set(p.x+side*6*cos(yaw)+3*sin(yaw),p.y-.5,p.z-side*6*sin(yaw)+3*cos(yaw))
      animal.position.copy(start);animal.visible=true
    }
    if(elapsed>15){
      if(elapsed-dt<=15)away.set(side*cos(yaw),0,-side*sin(yaw))
      goal.copy(animal.position).addScaledVector(away,3)
    }
    const bottom=bed(goal.x,goal.z)+.45
    goal.y=min(-.39,max(goal.y,bottom))
    delta.subVectors(goal,animal.position).multiplyScalar(1-Math.exp(-dt*2.1)).clampLength(0,dt*3.85)
    animal.position.add(delta)
    const floor=bed(animal.position.x,animal.position.z)+.28
    if(floor>-.2||elapsed>=22||p.distanceToSquared(animal.position)>165){animal.visible=false;return}
    animal.position.y=max(floor,animal.position.y)
    // Glide mantle-first with eyes turned towards the drone.
    const angle=atan2(p.x-animal.position.x,p.z-animal.position.z)+.38*sin(t*.76)
    const turn=angle-animal.rotation.y
    animal.rotation.order='YXZ'
    animal.rotation.y+=atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*3))
    animal.rotation.x=.12*sin(t*1.63);animal.rotation.z=.13*cos(t*2.2)
    const flash=.5+.5*sin(t*1.4+.7*cos(t*2))
    skin.color.setRGB(1,.56+.44*flash,.37+.63*flash)
    copper.color.setRGB(.61+.21*flash,.105+.155*flash,.036+.086*flash)
    for(const g of fins){
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=(i%65)/64,v=Math.floor(i/65)/6
        pos.setY(i,.011*u+v*(.037*sin(17*u-9*t)+.008*sin(31*u-17*t))*sin(PI*u)**.5)
      }
      pos.needsUpdate=true;g.computeVertexNormals()
    }
    for(const {g,base,a} of arms){
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=(i%21)/20,r=.044*u*u
        pos.setX(i,base[3*i]+r*cos(a+5*u-t*2.6))
        pos.setY(i,base[3*i+1]+r*sin(a+6*u-t*2.5))
      }
      pos.needsUpdate=true;g.computeVertexNormals()
    }
  }
}
