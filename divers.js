// Four students hold a semicircle around a buoyancy instructor.
// Local +Y runs along the spine, +Z is anterior. Geometry is batched per diver.
export function divers(T,scene,bed,x,z){
  const {sin,cos,PI}=Math, V=(...a)=>new T.Vector3(...a), up=V(0,1,0)
  const neoprene=0x15212c, rubber=0x0a1018, seam=0x38434d, buckle=0x9faeb6
  const gold=0xffd632,silver=0xd9e0da
  const rig=new T.Group();scene.add(rig);rig.position.set(x,0,z)
  const suit=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.055,side:T.DoubleSide})
  const bodies=[],sphere=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry()
  const ring=new T.RingGeometry(.67,1,14)
  function diver(dx,dz,yaw,trim,phase,teacher=false){
    const pos=[],rgb=[],norm=[],indices=[]
    const pivot=new T.Group(),model=new T.Group()
    rig.add(pivot);pivot.add(model);pivot.rotation.y=yaw
    const base=bed(x+dx,z+dz)
    pivot.position.set(dx,base+(teacher?.95:.04),dz)
    const origin=new T.Matrix4().makeTranslation(0,teacher?0:1.39,0)
    const head=new T.Matrix4().makeTranslation(0,.61,0).multiply(new T.Matrix4().makeRotationX(teacher?-.08:-.78)).multiply(new T.Matrix4().makeTranslation(0,-.61,0))
    let space=origin
    const identity=new T.Quaternion()
    function mesh(geo,colour,center,scale=V(1,1,1),rotation=identity){
      const c=new T.Color(colour),offset=pos.length/3
      const m=new T.Matrix4().compose(center,rotation,scale).premultiply(space)
      const n=new T.Matrix3().getNormalMatrix(m),a=geo.attributes,v=V()
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n);norm.push(v.x,v.y,v.z)
        rgb.push(c.r,c.g,c.b)
      }
      if(geo.index)for(const i of geo.index.array)indices.push(offset+i)
      else for(let i=0;i<a.position.count;i++)indices.push(offset+i)
    }
    const egg=(c,a,b,d,w,h,r)=>mesh(sphere,c,V(a,b,d),V(w,h,r))
    const block=(c,a,b,d,w,h,r,angle=0)=>mesh(cube,c,V(a,b,d),V(w,h,r),new T.Quaternion().setFromAxisAngle(V(0,0,1),angle))
    function link(c,a,b,r,R=r){
      const A=V(...a),B=V(...b),D=B.clone().sub(A)
      mesh(new T.CylinderGeometry(R,r,D.length(),12),c,A.lerp(B,.5),V(1,1,1),new T.Quaternion().setFromUnitVectors(up,D.normalize()))
    }
    function hose(c,r,...points){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),22,r,6),c,V())}
    // Wetsuit, jacket, waist cinch, integrated pockets
    egg(neoprene,0,.052,0,.173,.197,.122)
    link(neoprene,[0,.02,0],[0,.48,0],.145,.192)
    egg(seam,0,.46,0,.226,.14,.145)
    egg(rubber,0,.287,-.094,.25,.345,.106)
    egg(neoprene,0,.586,.01,.079,.102,.08)
    block(rubber,0,.088,0,.38,.073,.285)
    block(buckle,0,.088,.147,.081,.045,.016)
    block(rubber,0,.397,.179,.32,.034,.03)
    block(buckle,.028,.397,.203,.053,.034,.018)
    for(let s of [-1,1]){
      egg(neoprene,s*.17,.192,.061,.077,.133,.125)
      block(seam,s*.184,.19,.166,.082,.124,.044)
      block(trim,s*.184,.218,.191,.069,.017,.006)
      hose(rubber,.042,[s*.135,.13,.136],[s*.119,.34,.16],[s*.14,.552,.092],[s*.14,.555,-.119])
      block(trim,s*.127,.467,.15,.048,.069,.027,s*-.14)
      block(buckle,s*.123,.307,.201,.052,.048,.012)
      // Thigh, kneepad, shin and boot
      const hip=[s*.091,0,0],knee=teacher?[s*.365,-.108,.29]:[s*.134,-.425,-.03]
      const heel=teacher?[-s*.063,-.22+.048*s,.395]:[s*.167,-.838,-.002]
      link(neoprene,hip,knee,.094,.065)
      egg(seam,...knee,.07,.073,.072)
      link(neoprene,knee,heel,.066,.041)
      egg(rubber,...heel,.055,.058,.075)
      if(!teacher){
        block(trim,.164*s,-.7,.045,.048,.063,.009)
        // Tapered vented fins with raised edge rails
        const shape=new T.Shape()
        shape.moveTo(-.045,0);shape.lineTo(-.115,-.49);shape.lineTo(0,-.462)
        shape.lineTo(.115,-.49);shape.lineTo(.045,0);shape.closePath()
        mesh(new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false}),trim,V(.167*s,-.87,.011))
        egg(rubber,.167*s,-.93,.027,.06,.14,.044)
        for(let a of [-1,1])link(rubber,[.167*s+a*.045,-.91,.028],[.167*s+a*.115,-1.36,.028],.012,.008)
        for(let j=0;j<3;j++)block(rubber,.167*s,-1.075-j*.032,.027,.085,.015,.005)
      }else{
        // The instructor's folded fins project out to either side below the knees.
        link(rubber,heel,[-s*.207,-.222+.048*s,.404],.047,.038)
        block(trim,-s*.32,-.219+.048*s,.393,.352,.024,.169)
        block(rubber,-s*.32,-.211+.048*s,.445,.35,.025,.018)
      }
      // Arms either clasped ahead, or resting palms up above the knees
      const shoulder=[s*.208,.477,0],elbow=teacher?[s*.301,.2,.046]:[s*.34,.227,.134]
      const wrist=teacher?[s*.357,.025,.245]:[s*.093,.289,.329]
      egg(trim,...shoulder,.08,.079,.08)
      link(neoprene,shoulder,elbow,.073,.053)
      egg(neoprene,...elbow,.054,.056,.055)
      link(neoprene,elbow,wrist,.054,.035)
      const [ax,ay,az]=wrist
      egg(rubber,ax,ay,az,.047,.049,.04)
      if(s===1)block(silver,ax,ay+.017,az+.038,.052,.038,.018)
      if(teacher){
        egg(seam,ax,ay-.021,az+.056,.052,.028,.073)
        for(let j=0;j<4;j++)egg(neoprene,ax+(j-1.5)*.019,ay-.014,az+.121,.011,.014,.042)
        egg(neoprene,ax-s*.045,ay+.003,az+.075,.015,.023,.033)
      }else egg(seam,s*.046,.298+s*.016,.351,.066,.036,.041)
    }
    // Cylinder, bands, first stage and backup regulator
    link(silver,[0,.005,-.247],[0,.555,-.247],.098)
    egg(silver,0,.555,-.247,.098,.069,.098)
    for(const h of [.015,.161,.431])link(rubber,[0,h-.023,-.247],[0,h+.023,-.247],.103)
    block(buckle,0,.637,-.247,.044,.08,.044)
    link(buckle,[-.041,.655,-.247],[.089,.655,-.247],.022)
    egg(rubber,.078,.655,-.247,.033,.033,.033)
    hose(gold,.009,[0,.65,-.245],[-.24,.59,-.212],[-.33,.354,-.031],[-.27,.242,.126],[-.18,.312,.215])
    egg(gold,-.18,.312,.215,.04,.039,.034)
    hose(rubber,.017,[0,.57,-.225],[-.16,.644,-.11],[-.209,.55,.072],[-.206,.376,.192])
    const mouth=V(0,.705,.166).applyMatrix4(head)
    hose(rubber,.011,[0,.653,-.245],[.24,.659,-.182],[.298,.598,.045],[.21,mouth.y-.034,.167],mouth.toArray())
    space=origin.clone().multiply(head)
    egg(neoprene,0,.759,.022,.116,.144,.125)
    egg(0xb77a56,0,.747,.094,.095,.098,.058)
    egg(trim,0,.854,.016,.095,.053,.097)
    block(rubber,0,.782,.01,.235,.033,.066)
    for(let s of [-1,1]){
      egg(rubber,.051*s,.786,.14,.063,.055,.035)
      egg(trim,.051*s,.786,.156,.058,.051,.024)
      egg(0x205164,.051*s,.786,.163,.051,.043,.023)
      egg(0xbceafa,.051*s,.803,.183,.028,.006,.004)
    }
    egg(rubber,0,.749,.15,.024,.026,.021)
    egg(rubber,0,.705,.166,.068,.046,.038)
    egg(buckle,0,.705,.185,.043,.042,.028)
    egg(rubber,0,.705,.202,.034,.034,.016)
    mesh(ring,trim,V(0,.705,.219),V(.023,.023,1))
    const geometry=new T.BufferGeometry()
    for(const [name,array] of [['position',pos],['normal',norm],['color',rgb]])geometry.setAttribute(name,new T.Float32BufferAttribute(array,3))
    geometry.setIndex(indices)
    const body=new T.Mesh(geometry,suit);body.castShadow=body.receiveShadow=true;model.add(body);body.name=teacher?"Hiro Yoshida":"Fin pivot student"
    bodies.push({pivot,model,phase,teacher,base,mouth:mouth.applyMatrix4(origin)})
  }
  diver(0,-.61,.08,0xffb626,0,true)
  diver(-2.68,-1.18,1.27,0x34bde8,1)
  diver(2.68,-1.12,-1.27,0xf36537,3)
  diver(-1.9,2.36,2.62,0xb6eb3c,4.35)
  diver(1.91,2.31,-2.65,0x3ebdce,2.2)
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshPhongMaterial({color:0xa3eafb,specular:0xffffff,shininess:30,transparent:true,opacity:.45,depthWrite:false}),bodies.length*44)
  bubbles.frustumCulled=false;rig.add(bubbles)
  const dummy=new T.Object3D(),out=V()
  return function update(t){
    let count=0
    for(const {pivot,model,phase,teacher,base,mouth} of bodies){
      const wave=sin(t*1.07+phase)
      if(teacher){
        pivot.position.y=base+1.05+.09*wave
        model.rotation.y=.18*sin(t*.6)
        model.rotation.z=.045*sin(t*.74)
      }else model.rotation.x=1.053+.187*wave
      model.updateMatrix();pivot.updateMatrix()
      out.copy(mouth).applyMatrix4(model.matrix).applyMatrix4(pivot.matrix)
      for(let j=0;j<44;j++){
        const age=(t+phase*3+j*.117)%5.15, y=out.y+age*(1.03+.11*sin(j*7))
        if(y>-.08||sin(t*1.65+phase-age*1.65)<.06)continue
        const r=.008+.017*(.5+.5*cos(j*8))+.004*age
        dummy.position.set(out.x+(.067+age*.054)*sin(age*4+j*7),y,out.z+.11*cos(age*3+j)+age*.05)
        dummy.scale.set(r*1.2,r*.85,r*1.2);dummy.updateMatrix()
        bubbles.setMatrixAt(count++,dummy.matrix)
      }
    }
    bubbles.count=count;bubbles.instanceMatrix.needsUpdate=true
  }
}
