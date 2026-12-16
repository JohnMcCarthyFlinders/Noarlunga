// The supplied 1024 × 576 side view provides texture coordinates for both flanks.
// Local forward is +Z and the origin is the fish's lips.
export function makeTriggerfish(T,scene){
 const animal=new T.Group(),body=new T.Group()
 animal.add(body);scene.add(animal);animal.visible=false
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=576
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#20b7c9';ctx.fillRect(0,0,1024,576)
 const pixels=new Uint8Array(1024*576*4);const map=new T.DataTexture(pixels,1024,576);map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const source=new Image()
 source.onload=()=>{ctx.drawImage(source,0,0,1024,576);pixels.set(ctx.getImageData(0,0,1024,576).data);map.needsUpdate=true}
 source.src='triggerfish.webp'
 const mat=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x9bada7,side:T.DoubleSide,shininess:34,specular:0x39434a})
 const animated=[]
 function surface(vertices,idx,fin=false){
  const g=new T.BufferGeometry(),pos=[],uv=[]
  for(const [x,y,w] of vertices){
    pos.push(.00142*w,.00142*(390-y-.135*(x-190)),.00142*(190-x));uv.push(x/1024,y/576)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat);mesh.castShadow=true;body.add(mesh)
  animated.push({p:g.attributes.position,base:pos,fin})
 }
 const profile=[[192,388,393,3],[201,369,399,15],[216,348,419,24],[246,311,427,38],[282,274,440,55],[320,240,451,68],[353,214,459,75],[392,190,467,80],[437,171,475,82],[468,164,479,78],[500,162,482,72],[537,166,453,66],[579,176,417,56],[619,190,393,45],[651,217,369,33],[677,249,345,23],[697,286,333,19],[721,282,337,14],[752,273,347,4]]
 const points=[],indices=[],N=48
 for(let i=0;i<profile.length;i++){
  const [x,a,b,w]=profile[i]
  for(let j=0;j<N;j++){
   let r=2*Math.PI*j/N
   points.push([x,(a+b)/2+(b-a)/2*Math.cos(r),w*Math.sin(r)])
   if(i){const u=i*N+j,v=i*N+(j+1)%N;indices.push(u-N,u,v,v,v-N,u-N)}
  }
 }
 for(let j=1;j<N-1;j++){let k=points.length-N;indices.push(0,j,j+1,k,k+j+1,k+j)}
 surface(points,indices)
 function fin(outline){
  const v=outline.map(([x,y])=>new T.Vector2(x,y))
  surface(outline.map(([x,y])=>[x,y,0]),T.ShapeUtils.triangulateShape(v,[]).flat(),true)
 }
 fin([[373,202],[436,120],[470,161],[490,175]])
 fin([[475,180],[509,129],[553,72],[585,45],[607,40],[640,55],[598,51],[577,69],[575,96],[591,128],[624,163],[680,212],[705,250],[703,273],[674,299],[568,210]])
 fin([[543,411],[672,335],[689,344],[672,384],[635,437],[616,501],[578,457]])
 fin([[735,283],[780,251],[812,236],[883,222],[839,239],[819,268],[814,324],[823,378],[861,401],[799,386],[739,336]])
 for(const side of [-1,1]){
  const finPoints=[[425,320,81],[479,281,111],[472,363,104],[451,393,95],[427,389,78]]
  surface(finPoints.map(([x,y,w])=>[x,y,side*w]),[0,1,2,0,2,3,0,3,4],true)
 }
 return {animal,swim(t){
  if(!animal.visible)return
  body.rotation.z=.065*Math.sin(t*3.7);body.rotation.y=.072*Math.sin(t*9.5)
  for(const {p,base,fin} of animated){
   for(let j=0;j<p.count;j++){
    const z=-base[3*j+2],y=base[3*j+1]
    const tail=Math.max(0,z-.44)
    p.setX(j,base[j*3]+tail*tail*.54*Math.sin(t*12-z*6)+(fin?.022*Math.sin(t*13+z*16)*Math.min(1,Math.abs(y)*4):0))
   }
   p.needsUpdate=true
  }
 }}
}
