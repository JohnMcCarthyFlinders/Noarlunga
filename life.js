// Local coordinates: nose along +x. Each phase batch shares its deforming mesh.
export function life(T,scene,L,bed) {
  const {sin,cos,PI,max,min,abs}=Math, TAU=PI*2
  let seed=85754
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.06,side:T.DoubleSide})
  const white=0xfafcf7, ink=0x152331
  function build(k) {
    const pos=[],rgb=[],idx=[]
    function sheet(n,m,fn) {
      const start=pos.length/3
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++) {
        const [x,y,z,col]=fn(i/n,j/m)
        pos.push(x,y,z)
        rgb.push(...(col.isColor?col:new T.Color(col)).toArray())
        if(i*j){let a=start+j*(n+1)+i;idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)}
      }
    }
    function egg(x,y,z,w,h,d,c,n=8,m=6) {
      sheet(n,m,(u,v)=>{
        const a=TAU*u,b=PI*(v-.5)
        return [x+w*cos(b)*cos(a),y+h*sin(b),z-d*cos(b)*sin(a),c]
      })
    }
    // A tapered, fan-shaped fin or feather, defined at its root and tip.
    function fan(a,b,c,d,col,tip=col,n=1) {
      sheet(n,1,(u,v)=>[...[0,1,2].map(i=>(a[i]*(1-v)+b[i]*v)*(1-u)+(c[i]*(1-v)+d[i]*v)*u),new T.Color(col).lerp(new T.Color(tip),u)])
    }
    if(k===3) {
      egg(.015,0,0,.185,.071,.066,white,15,9)
      egg(.135,.046,0,.08,.057,.052,white)
      egg(.19,.08,0,.06,.05,.049,white,12)
      egg(.268,.075,0,.053,.011,.014,0xe44828)
      for(const s of [-1,1]){
        egg(.211,.087,s*.045,.008,.008,.004,ink)
        egg(-.15,-.044,.021*s,.059,.006,.008,0xe34e26)
        fan([-.09,.02,0],[-.09,.016,.044*s],[-.307,-.006,0],[-.29,-.005,.09*s],white)
        // Arm and palm of the wing, then the spreading dark primary tips.
        const a=[.115,.023,.028*s],b=[-.123,.015,.032*s],c=[.09,.11,.254*s],d=[-.099,.09,.25*s]
        fan(a,b,c,d,0xe0e6eb,0xb0bbca)
        fan(c,d,[.048,.1,.367*s],[-.09,.083,.355*s],0xb0bbca,0xb9c5d0)
        for(let i=0;i<8;i++){
          const u=i/7,x=.067-.16*u,z=(.54-.15*u*u)*s
          fan([x+.01,.105,.315*s],[x-.026,.093,.316*s],[x-.068,.062,z],[x-.096,.058,z-.015*s],0xb2bfcb,i<5?ink:0x76818f,4)
        }
      }
    } else {
      // 0 silver sweep, 1 zebra fish, 2 old wife
      const h=[.161,.222,.245][k], w=[.083,.078,.065][k]
      const fin=[0x457288,0xadb77c,0x3a4540][k]
      function skin(u,v){
        const silver=new T.Color([0xe1edf7,0xfff5c6,0xf2edd4][k]).lerp(new T.Color([0x335c78,0x738771,0x747164][k]),max(0,v*.62+.29))
        let f=u+.025*v*v+.018*v
        if((k===1 && f>.14 && f<.87 && sin((f-.13)*TAU*6.8)>.01) ||
           (k===2 && f>.08 && f<.97 && sin((f-.05)*TAU*8.2)>(f>.6?-.29:.06))) return new T.Color(ink)
        return silver
      }
      sheet(k?64:22,12,(u,v)=>{
        const a=TAU*v,r=Math.pow(sin(PI*u),.68)*(.56+.79*u)+.21*(1-u)**6
        return [-.29+.79*u,h*r*cos(a),w*r*sin(a),skin(u,cos(a))]
      })
      for(const s of [-1,1]){
        const z=s*w*.58
        egg(.371,.046,z,.036,.036,.014,0xd9c977)
        egg(.375,.046,z*1.15,.025,.025,.012,0x081821)
        egg(.382,.055,z*1.38,.007,.007,.004,white,5,4)
        fan([.244,0,s*w*.96],[.244,-.05,s*w*.92],[.074,-.092,s*w*1.66],[.105,-.123,s*w*1.7],fin,0xb4c0a2)
        fan([-.226,.031*s,0],[-.23,0,0],[-.48,.159*s,0],[-.388,0,0],fin,0x607b76)
        fan([-.16,.071*s,0],[.169,.7*h*s,0],[-.248,h*1.09*s,0],[.069,h*1.25*s,0],fin,0x71867d)
        if(k===2) fan([-.09,.20*s,0],[.21,.19*s,0],[-.24,.427*s,0],[-.22,.43*s,0],ink,0x839080)
      }
      egg(.485,-.012,0,.018,.006,.023,ink)
    }
    let g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const groups=[]
  for(let k=0;k<4;k++){
    const base=build(k)
    for(let i=0;i<4;i++){
      const g=base.clone(),mesh=new T.InstancedMesh(g,material,256)
      mesh.frustumCulled=false
      mesh.count=0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.castShadow=k===3
      mesh.receiveShadow=true
      scene.add(mesh)
      groups.push({mesh,raw:base.attributes.position.array,k,phase:i*1.57})
    }
  }
  const schools=[]
  function school(x,z,k,n,r=4) {
    const members=[]
    for(let j=0;j<n;j++)members.push({batch:groups[4*k+j%4],a:rand()*1.35,b:rand(),s:k===3?.86+rand()*.45:.22+rand()*.24,dx:(rand()-.5)*1.5,dz:(rand()-.5)*2.7})
    schools.push({x,z,k,members,r,omega:(rand()>.5?1:-1)*(.64+rand()*.38)/r,theta:TAU*rand(),depth:.28+.39*rand()})
  }
  for(let i=0;i<.91*L;i+=10)school((rand()>.5?1:-1)*5.8,i+3,Math.floor(rand()*3),10+(rand()*12|0),3.1)
  for(let x=-205;x<125;x+=11)school(x,3+rand()*6,Math.floor(rand()*3),16,3.9)
  school(-129,1,2,9,2.4)
  school(0,4,1,15,3)
  school(-2,3,0,32,3.1);school(2,11,1,28,3.6);school(-1,17,2,31,4.3);school(-5,1,2,16,2.5)
  school(-5,11,0,20,4)
  for(let i=0;i<L+15;i+=32)school((rand()-.5)*28,i,3,2,8+rand()*14)
  school(-8,6,3,3,13)
  const obj=new T.Object3D()
  return function update(t,p) {
    for(const {mesh} of groups)mesh.count=0
    for(const {x,z,k,members,r,omega,theta,depth} of schools) {
      const gull=k===3, range=gull?180:24
      if((x-p.x)**2+(z-p.z)**2>(range+r)**2 || (gull && p.y<-.35))continue
      for(const {batch:{mesh},a,b,s,dx,dz} of members) {
        const h=theta+omega*t*(gull?5.8:1)+a*(gull?2:1)
        const X=x+cos(h)*r+dx,Z=z+sin(h)*r*.72+dz
        const floor=gull?0:bed(X,Z)
        if(floor>-.85&&!gull)continue
        const Y=gull?6.2+6*b+sin(h*2+a):max(floor+.34,min(-.42,depth*floor+b*1.1-.55+.18*sin(h*2+b)))
        obj.position.set(X,Y,Z)
        obj.rotation.set(gull?.22*sin(h+1):.035*sin(h),Math.atan2(-.72*cos(h)*omega,-sin(h)*omega),.05*sin(h*2+b),'YZX')
        obj.scale.setScalar(s)
        obj.updateMatrix()
        if(mesh.count<256)mesh.setMatrixAt(mesh.count++,obj.matrix)
      }
    }
    for(const {mesh,raw,k,phase} of groups){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      const pos=mesh.geometry.attributes.position,buf=pos.array
      if(k===3) {
        const flap=.53*sin(t*12+phase)*max(0,sin(t*1.2+phase))
        for(let i=0;i<buf.length;i+=3) {
          const span=abs(raw[i+2])
          buf[i+1]=raw[i+1]+flap*max(0,span-.066)
          buf[i+2]=raw[i+2]*(1-.45*flap*flap)
        }
      }else {
        const beat=t*10+phase
        for(let i=0;i<buf.length;i+=3)buf[i+2]=raw[i+2]+.27*(.22-raw[i])**2*sin(beat+raw[i]*5)
      }
      pos.needsUpdate=true
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
