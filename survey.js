import * as T from 'three'

// Positions, not camera rotations, supply the baseline between overlapping views.
export function survey(anchor){
 const views=[],center=anchor.position
 anchor.updateMatrixWorld(true)
 const landmarks=[[1.95,.12,0],[-1.65,0,0],[-.96,1.46,.42],[-.65,-1.12,-.46]]
 .map(v=>anchor.localToWorld(new T.Vector3(...v)))
 function check(camera,bed){
  const from=camera.position,dist=from.distanceTo(center)
  if(from.y>-.15)return 'Dive with Space'
  if(dist<3)return 'Back up to 3–7 m'
  if(dist>7)return 'Move within 3–7 m'
  for(const pt of [center,...landmarks]){
   const v=pt.clone().project(camera),limit=pt===center?.37:.94
   if(v.z<=0||v.z>=1||Math.max(Math.abs(v.x),Math.abs(v.y))>limit)return 'Centre the whole anchor'
   for(let i=1;i<15;i++){
    const q=from.clone().lerp(pt,i/15)
    if(q.y<bed(q.x,q.z)-.04)return 'Rise above the reef'
   }
  }
  const dir=from.clone().sub(center)
  if(views.some(v=>v.angleTo(dir)<Math.PI/12))return 'Move sideways 1–2 m and reframe'
  return ''
 }
 return {views,check,record(camera){views.push(camera.position.clone().sub(center))}}
}

// Inspect the existing site geometry in neutral lighting after completing the survey.
export function viewer(anchor,canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setSize(960,480,false)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-3.9,3.9,1.95,-1.95,.1,30)
 cam.position.z=8
 const model=anchor.clone(),light=new T.DirectionalLight(0xffebc7,3.2)
 model.position.set(0,0,0);model.rotation.set(-.34,.28,.16,'YXZ')
 light.position.set(-3,5,4)
 scene.add(model,light,new T.HemisphereLight(0xfff7e7,0xb2e5ff,1.65))
 const draw=()=>renderer.render(scene,cam)
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  model.rotation.y+=e.movementX*.014;model.rotation.x+=e.movementY*.014;draw()
 }
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  model.rotation.y+=e.key==='ArrowRight'?.18:e.key==='ArrowLeft'?-.18:0
  model.rotation.x+=e.key==='ArrowUp'?-.18:e.key==='ArrowDown'?.18:0
  draw()
 }
 return draw
}
