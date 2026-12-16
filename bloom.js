import * as T from 'three'
// Filter bright details at quarter resolution, composite in linear light.
export function glow(renderer){
 const source=new T.WebGLRenderTarget(1,1,{samples:2}),small=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 const pass=code=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{frame:{value:source.texture},lights:{value:small.texture},stepUV:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D frame,lights;uniform vec2 stepUV;
 void main(){vec3 c=texture2D(frame,v).rgb;
 ${code}
 }`})
 const bright=pass('gl_FragColor=vec4(c*smoothstep(.59,.96,dot(c,vec3(.21,.71,.08))),1.);')
 const final=pass(`vec3 b=vec3(0.);
 for(int i=0;i<12;i++){
 float f=float(i);b+=texture2D(lights,v+vec2(cos(f*2.4),sin(f*2.4))*stepUV*(.35+.38*f)).rgb;
 }
 vec2 edge=(v-.5)*2.;
 gl_FragColor=vec4((c+b*.016)*(1.-.065*dot(edge,edge)),1.);
 #include <colorspace_fragment>
 `)
 const size=new T.Vector2()
 return (scene,camera)=>{
 renderer.getDrawingBufferSize(size)
 if(source.width!==size.x||source.height!==size.y){
 source.setSize(size.x,size.y);small.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));final.uniforms.stepUV.value.set(1/small.width,1/small.height)}
 renderer.setRenderTarget(source);renderer.render(scene,camera)
 quad.material=bright;renderer.setRenderTarget(small);renderer.render(quad,cam)
 quad.material=final;renderer.setRenderTarget(null);renderer.render(quad,cam)
 }
}
