import * as T from 'three'
// Filter bright details at quarter resolution, composite in linear light.
export function glow(renderer){
 const source=new T.WebGLRenderTarget(1,1,{samples:2}),small=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 const pass=code=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{frame:{value:source.texture},lights:{value:small.texture},stepUV:{value:new T.Vector2()},sunUV:{value:new T.Vector3()},aspect:{value:1}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D frame,lights;uniform vec2 stepUV;uniform vec3 sunUV;uniform float aspect;
 float ghost(vec2 pos,float k,float radius){
 vec2 d=pos-(sunUV.xy-.5)*k;d.x*=aspect;
 float r=length(d)/radius;
 return (1.-smoothstep(.86,1.,r))*(.3+.7*smoothstep(.48,.97,r));
 }
 void main(){vec3 c=texture2D(frame,v).rgb;
 ${code}
 }`})
 const bright=pass('gl_FragColor=vec4(c*smoothstep(.59,.96,dot(c,vec3(.21,.71,.08))),1.);')
 const final=pass(`vec3 b=vec3(0.);
 for(int i=0;i<12;i++){
 float f=float(i);b+=texture2D(lights,v+vec2(cos(f*2.4),sin(f*2.4))*stepUV*(.35+.38*f)).rgb;
 }
 vec2 edge=(v-.5)*2.;
 float r2=dot(edge,edge);
 vec2 split=edge*r2*stepUV*.172;
 c.r=texture2D(frame,v+split).r;
 c.b=texture2D(frame,v-split).b;
 c+=b*.021;
 // Internal lens reflections on the optical axis through the sun
 if(sunUV.z>0.){
 vec2 q=v-.5;
 vec2 h=(v-sunUV.xy)*vec2(aspect,1.);
 float glare=.003/(.003+dot(h,h));
 vec3 flare=vec3(1.,.77,.43)*glare*.55;
 flare+=vec3(.12,.35,.46)*ghost(q,-.60,.115);
 flare+=vec3(.28,.10,.043)*ghost(q,-.38,.052);
 flare+=vec3(.21,.32,.07)*ghost(q,.56,.021);
 flare+=vec3(.17,.05,.11)*ghost(q,-1.18,.18);
 flare+=vec3(.14,.23,.34)*ghost(q,.32,.039);
 float visible=smoothstep(.25,.77,dot(texture2D(lights,clamp(sunUV.xy,0.,1.)).rgb,vec3(.21,.71,.08)));c+=flare*sunUV.z*visible;
 }
 c*=1.-.235*smoothstep(.16,2.,r2);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 `)
 const size=new T.Vector2()
 return (scene,camera)=>{
 renderer.getDrawingBufferSize(size)
 if(source.width!==size.x||source.height!==size.y){
 source.setSize(size.x,size.y);small.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));final.uniforms.stepUV.value.set(1/small.width,1/small.height)}
 camera.updateMatrixWorld()
 const sun=new T.Vector3(.16,.62,-.82).normalize()
 if(camera.position.y<0){sun.x*=.75;sun.z*=.75;sun.y=Math.sqrt(1-sun.x*sun.x-sun.z*sun.z)}
 const front=camera.getWorldDirection(new T.Vector3()).dot(sun)
 const projected=sun.add(camera.position).project(camera)
 const edge=Math.max(Math.abs(projected.x),Math.abs(projected.y))
 const strength=front>0?(1-T.MathUtils.smoothstep(edge,.64,1.13))*(camera.position.y<0?.18:.52):0
 final.uniforms.sunUV.value.set(projected.x*.5+.5,projected.y*.5+.5,strength)
 final.uniforms.aspect.value=size.x/size.y
 renderer.setRenderTarget(source);renderer.render(scene,camera)
 quad.material=bright;renderer.setRenderTarget(small);renderer.render(quad,cam)
 quad.material=final;renderer.setRenderTarget(null);renderer.render(quad,cam)
 }
}
