import * as T from 'three'
export const limits={x:[-350,200],z:[-95,298],y:[null,185]}
export function boundary(scene,label){
 const walls=[]
 for(const [axis,pair] of Object.entries(limits))pair.forEach((edge,i)=>{
  if(edge===null)return
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{fade:{value:0}},
   vertexShader:`varying vec2 metres;
    void main(){metres=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 metres;uniform float fade;
    void main(){
     vec2 d=abs(fract(metres+.5)-.5);
     vec2 aa=max(fwidth(metres),vec2(.001));
     vec2 line=1.-smoothstep(vec2(.006),.009+aa,d);
     float a=max(line.x,line.y)*(1.-smoothstep(.06,.4,max(aa.x,aa.y)));
     float radius=1.-smoothstep(4.,16.,length(metres));
     gl_FragColor=vec4(mix(vec3(.11,.54,.68),vec3(.35,1.,.91),a),fade*radius*(.085+.68*a));
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(32,32),material)
  if(axis==='x')mesh.rotation.y=Math.PI/2
  if(axis==='y')mesh.rotation.x=Math.PI/2
  mesh.renderOrder=5;scene.add(mesh)
  walls.push({mesh,axis,edge,sign:i?1:-1})
 })
 return (p,v)=>{
  let nearest=8,ceiling=false
  for(const {mesh,axis,edge,sign} of walls){
   const distance=(edge-p[axis])*sign
   if(distance<=0){p[axis]=edge;if(v[axis]*sign>0)v[axis]=0}
   mesh.visible=distance<8
   if(!mesh.visible)continue
   if(distance<nearest){nearest=distance;ceiling=axis==='y'}
   mesh.material.uniforms.fade.value=1-T.MathUtils.smoothstep(distance,0,8)
   mesh.position.set(Math.round(p.x),Math.round(p.y),Math.round(p.z))
   mesh.position[axis]=edge+sign*.45
  }
  label.hidden=nearest>=8
  if(!label.hidden)label.textContent=(ceiling?'Altitude limit':'Survey boundary')+'  ·  '+Math.max(0,nearest).toFixed(1)+' m'
 }
}
