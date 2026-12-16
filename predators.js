import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Local forward is +Z. The shark's origin is its snout at the upper lip.
export function predators(T,scene,bed) {
  const {sin,cos,PI}=Math,V=(...p)=>new T.Vector3(...p)
  const skin=0x526778,ink=0x101721,belly=0xe2e6df,white=0xf9f9f3,red=0xdf412d
  function group(parent,x=0,y=0,z=0){
    let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54})
  // Bake rigid details into one geometry per joint.
  function add(parent,g,c,x=0,y=0,z=0){
    const p=g.attributes.position,colors=[]
    for(let i=0;i<p.count;i++){
      let color=typeof c==='function'?c(p.getX(i),p.getY(i),p.getZ(i)):c
      colors.push(...new T.Color(color).toArray())
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.deleteAttribute('uv')
    let o=new T.Mesh(g,material);parent.add(o);o.position.set(x,y,z);return o
  }
  function bake(parent){
    let list=[]
    for(let o of [...parent.children])if(o.isMesh){
      o.updateMatrix();list.push(o.geometry.applyMatrix4(o.matrix));parent.remove(o)
    }
    let g=mergeGeometries(list),m=new T.Mesh(g,material)
    m.castShadow=m.receiveShadow=true;parent.add(m);return m
  }
  const egg=(parent,c,x,y,z,w,h,d)=>add(parent,new T.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z)
  function tube(parent,c,r,points){
    add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),16,r,7,false),c)
  }
  // Elliptical sections swept along the spine or across a fin.
  function loft(parent,sections,color,axis='z',n=32){
    let pos=[],indices=[]
    sections.forEach(([x,y,z,w,h],i)=>{
      for(let j=0;j<n;j++){
        let a=j*PI*2/n,u=w*cos(a),v=h*sin(a)
        if(axis==='x')pos.push(x,y+u,z+v)
        else if(axis==='y')pos.push(x+v,y,z+u)
        else pos.push(x+u,y+v,z)
        if(i){
          let A=i*n+j,B=i*n+(j+1)%n
          indices.push(A,B,A-n,B,B-n,A-n)
        }
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals()
    add(parent,g,color)
  }
  const shark=group(scene),jaw=group(shark,0,-.055,-.83)
  shark.visible=false
  const sections=[
    [0,.065,.002,.002],[-.055,.092,.164,.084],[-.15,.13,.276,.13],[-.27,.164,.347,.166],
    [-.45,.19,.414,.208],[-.62,.21,.459,.265],[-.77,.191,.486,.324],
    [-.9,.089,.51,.47],[-1.12,.049,.536,.566],[-1.46,.045,.555,.603],
    [-1.83,.05,.55,.61],[-2.2,.064,.513,.565],[-2.63,.068,.433,.473],
    [-2.98,.079,.346,.36],[-3.4,.073,.226,.235],[-3.78,.081,.137,.16],
    [-4.07,.083,.119,.136],[-4.27,.104,.105,.165],[-4.46,.116,.004,.006]
  ]
  loft(shark,sections.map(([z,y,w,h])=>[0,y,z,w,h]),(x,y,z)=>{
    const line=-.06+.039*sin(z*8)+.015*sin(z*33)
    return y<line?belly:y<line+.08?0x87969f:y>.36?0x425563:skin
  },'z',48)
  // Lower jaw, throat and paired rows of inset triangular teeth.
  loft(jaw,[[0,-.06,-.19,.32,.11],[0,-.107,0,.447,.19],[0,-.094,.26,.422,.147],
    [0,-.065,.48,.35,.097],[0,-.05,.621,.245,.069],[0,-.04,.7,.001,.001]],belly)
  egg(shark,0x441f28,0,-.009,-.75,.408,.32,.15)
  egg(shark,0x773a40,0,.025,-.448,.358,.056,.295)
  egg(jaw,0x97464e,0,.02,.298,.369,.054,.328)
  egg(jaw,0x662f39,0,.06,.26,.26,.043,.227)
  for(const lower of [false,true]){
    let holder=lower?jaw:shark
    const gum=[]
    for(let i=-12;i<=12;i++){
      let a=i*1.47/12,x=(lower?.378:.399)*sin(a),z=(lower?.02:-.655)+(lower?.605:.524)*cos(a)
      let y=lower?.045:.002-.047*(1-cos(a))
      gum.push([x,y,z])
      const h=.07+.083*cos(a)**2
      let tooth=add(holder,new T.ConeGeometry(.052,h,3).scale(1,.99,.45),0xfff3d2,x,y+(lower?1:-1)*h*.39,z)
      tooth.rotation.set(lower?-.12:PI+.11,a,.1*sin(a),'YXZ')
    }
    tube(holder,0xb16a66,.032,gum)
  }
  for(let s of [-1,1]){
    egg(shark,0x26323a,s*.405,.174,-.485,.069,.083,.09)
    egg(shark,0x05080a,s*.435,.176,-.465,.055,.067,.07)
    egg(shark,white,s*.465,.202,-.417,.012,.012,.012)
    egg(shark,ink,s*.211,.063,-.1,.044,.013,.019).rotation.y=s*.52
    for(let i=0;i<5;i++){
      const z=-.99-i*.087, x=.523+i*.007
      tube(shark,0x24343d,.012,[[s*(x-.043),.248,z],[s*x,.08,z-.048],[s*(x-.015),-.126,z-.022],[s*(x-.054),-.214,z+.003]])
    }
    loft(shark,[[s*.38,-.176,-1.45,.118,.411],[s*.63,-.23,-1.59,.09,.351],[s*.94,-.304,-1.83,.054,.232],
       [s*1.26,-.374,-2.071,.033,.102],[s*1.41,-.346,-2.19,.002,.002]],(x,y,z)=>y<-.16-Math.abs(x)*.197?belly:skin,'x')
    loft(shark,[[s*.15,-.245,-2.83,.06,.183],[s*.28,-.301,-2.95,.053,.141],[s*.454,-.318,-3.15,.002,.002]],skin,'x')
  }
  loft(shark,[[0,.52,-1.99,.395,.117],[0,.68,-2.027,.295,.083],[0,.94,-2.09,.177,.054],
    [0,1.16,-2.207,.101,.034],[0,1.28,-2.312,.015,.004]],skin,'y')
  loft(shark,[[0,.237,-3.497,.148,.043],[0,.436,-3.64,.004,.002]],skin,'y')
  loft(shark,[[0,-.74,-4.954,.012,.004],[0,-.567,-4.755,.09,.039],[0,-.3,-4.506,.159,.061],
    [0,-.1,-4.323,.188,.083],[0,.1,-4.25,.25,.112],[0,.32,-4.304,.216,.093],
    [0,.59,-4.457,.164,.063],[0,.89,-4.702,.106,.043],[0,1.14,-4.987,.003,.002]],skin,'y')
  bake(jaw)
  const fish=bake(shark),vertices=fish.geometry.attributes.position,base=vertices.array.slice()
  fish.frustumCulled=false
  function makeGull(flying){
    const bird=group(scene),head=group(bird,0,.105,.124),wings=[]
    egg(bird,white,0,0,0,.093,.112,.206)
    egg(bird,0xb9c8d3,0,.054,-.068,.084,.074,.183)
    egg(head,white,0,0,.009,.079,.08,.09)
    loft(head,[[0,-.009,.068,.035,.028],[0,-.007,.127,.02,.018],[0,-.015,.185,.008,.008],[0,-.023,.19,.001,.001]],red)
    if(flying)egg(head,red,0,-.045,.112,.019,.011,.062).rotation.x=.38
    for(const s of [-1,1]){
      egg(head,red,s*.054,.009,.056,.021,.022,.021)
      egg(head,white,s*.057,.009,.06,.018,.018,.018)
      egg(head,ink,s*.064,.009,.069,.011,.012,.011)
      egg(head,white,s*.069,.014,.078,.003,.003,.003)
      for(let n=0;n<5;n++)egg(bird,white,s*n*.015,.023,-.241,.02,.01,.102).rotation.y=-s*n*.047
      const x=s*.039
      tube(bird,red,.006,[[x,-.062,0],[x,-.125,-.022],[x,-.215,flying?-.106:0]])
      for(let j=-1;j<=1;j++)egg(bird,red,x+j*.011,-.213,flying?-.134:.027,.009,.005,.038).rotation.y=.39*j
      if(flying){
        const wing=group(bird,s*.057,.044,.045),tip=group(wing,s*.31,.05,-.04)
        wings.push({s,wing,tip})
        loft(wing,[[0,0,0,.037,.146],[s*.139,.04,-.04,.041,.113],[s*.31,.05,-.04,.025,.097]],0xc5ced4,'x')
        for(let i=0;i<8;i++)egg(wing,0xbac7d1,s*(.028+.039*i),.049*sin(i*.22),-.109,.027,.012,.076).rotation.y=s*.19
        loft(tip,[[0,0,0,.027,.096],[s*.136,-.026,.013,.017,.072],[s*.312,-.081,-.091,.002,.006]],0xd6e0e5,'x')
        for(let i=0;i<8;i++){
          let len=.198-.011*i,a=i*.088+.25,dx=s*(.115+len*.44),z=-.043-i*.01
          egg(tip,i<5?ink:0xa8b5c0,dx,-.06,z,len,.01,.024).rotation.set(0,s*a,-s*.16,'YXZ')
          egg(tip,white,dx+s*len*cos(a)*.85,-.06-len*.13,z-len*sin(a)*.85,.026,.011,.016).rotation.y=s*a
        }
        bake(tip);bake(wing)
      }else egg(bird,(x,y,z)=>z<-.112?ink:0xb8c4cc,s*.064,.044,-.092,.04,.074,.212).rotation.x=.21
    }
    bake(head);bake(bird)
    return {bird,head,wings}
  }
  const flyer=makeGull(true),gull=flyer.bird
  gull.visible=false
  const flock=[[-9,280,.4],[-9.7,280.25,-1.5],[-8.5,279.1,2.8]].map(([x,z,a])=>{
    const b=makeGull(false);b.bird.position.set(x,bed(x,z)+.215,z);b.bird.rotation.y=a;return b
  })
  return {shark,gull,update(t,bite=0){
    if(shark.visible){
      jaw.rotation.x=bite*1.03
      for(let i=0;i<base.length;i+=3){
        let d=-base[i+2]
        if(d>1.5)vertices.array[i]=base[i]+.062*(d-1.5)**2*sin(t*6.6-d*1.45)
      }
      vertices.needsUpdate=true
    }
    if(gull.visible){
      for(let {s,wing,tip} of flyer.wings){
        wing.rotation.z=s*(.12+.82*sin(t*15))
        tip.rotation.z=s*(-.32+.48*sin(t*15-1.1))
      }
      flyer.head.rotation.x=.16*cos(t*9)
    }
    flock.forEach(({head},i)=>{head.rotation.y=.9*sin(t*1.04+i*4);head.rotation.x=.9*Math.max(0,sin(t*1.93+i*2))**9})
  }}
}
