import * as T from 'three'
import {Water} from 'three/examples/jsm/objects/Water.js'
export function ocean(scene){
const time={value:0},sun={value:new T.Vector3(.16,.62,-.82).normalize()}
// Tileable multi-scale slope field for wind ripples
const n=512, a=new Float32Array(n*n),data=new Uint8Array(n*n*4)
for(let k=0;k<65;k++){
 let m=5*Math.pow(1.055,k),x=Math.round(m*Math.cos(k*1.74)),y=Math.round(m*Math.sin(k*1.74))
 for(let i=0;i<n*n;i++)a[i]+=Math.sin((x*(i%n)+y*(i>>9))*Math.PI/256+k)/m
}
for(let i=0;i<a.length;i++){
 let x=i%512,y=i>>9
 data[i*4]=T.MathUtils.clamp(128+180*(a[y*n+(x+1)%512]-a[y*n+(x+511)%512]),0,255)
 data[i*4+1]=T.MathUtils.clamp(128+180*(a[(y+1)%512*n+x]-a[(y+511)%512*n+x]),0,255)
 data[i*4+2]=T.MathUtils.clamp(128+85*a[i],0,255);data[i*4+3]=255
}
const tex=new T.DataTexture(data,n,n)
tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
const shared={time,sun,rip:{value:tex}}
const sky=new T.Mesh(new T.SphereGeometry(1900,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:shared,vertexShader:`
varying vec3 v;
void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 v; uniform vec3 sun; uniform sampler2D rip;uniform float time;
void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);
 vec3 c=mix(vec3(.77,.90,.97),vec3(.027,.285,.72),1.-exp(-6.1*h));
 vec2 uv=d.xz/(h+.018)*.023+time*.00025;
 float cloud=texture2D(rip,uv).b+.33*texture2D(rip,uv*2.6).b+.12*texture2D(rip,uv*8.).b;
 c=mix(c,vec3(1.),smoothstep(.80,1.14,cloud)*smoothstep(.02,.22,h)*.82);
 float s=max(0.,dot(d,sun)); c+=vec3(1.,.92,.71)*(.36*pow(s,10.)+.8*pow(s,280.)+smoothstep(.99985,.99997,s));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}))
sky.renderOrder=-10;scene.add(sky)
// Light curtains parallel to the refracted solar direction. Each strip samples
// one surface cross-section and is independently hidden by scenery and fish.
const shafts=new T.Group()
scene.add(shafts)
const samples=new T.InstancedBufferGeometry();T.BufferGeometry.prototype.copy.call(samples,new T.PlaneGeometry(1,1))
const grid=[]
for(let i=0;i<9;i++)for(let j=0;j<3;j++){
 const a=j*Math.PI/3
 grid.push(Math.cos(a),Math.sin(a),i-4,j)
}
samples.setAttribute('band',new T.InstancedBufferAttribute(new Float32Array(grid),4))
samples.instanceCount=grid.length/4
const rays=new T.Mesh(samples,new T.ShaderMaterial({
 uniforms:shared,side:T.DoubleSide,transparent:true,forceSinglePass:true,
 depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 attribute vec4 band;
 uniform vec3 sun;
 varying vec3 pos;
 varying vec2 uvBeam;
 varying vec2 axis;
 void main(){
   vec3 light=refract(-sun,vec3(0.,1.,0.),.75);
   vec2 slope=light.xz/light.y;
   vec2 base=cameraPosition.xz-cameraPosition.y*slope;
   axis=band.xy;
   vec2 tangent=vec2(-axis.y,axis.x);
   float offset=(floor(dot(base,axis)/4.2)+band.z)*4.2;
   float across=dot(base,tangent)+position.x*46.;
   vec2 source=axis*offset+tangent*across;
   float y=(position.y-.5)*17.;
   pos=vec3(source.x,y,source.y);
   pos.xz+=slope*y;
   uvBeam=vec2(across,offset+band.w*21.);
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }
 `,
 fragmentShader:`
 uniform sampler2D rip; uniform float time; uniform vec3 sun;
 varying vec3 pos; varying vec2 uvBeam; varying vec2 axis;
 void main(){
   if(cameraPosition.y>=0.)discard;
   vec3 ray=pos-cameraPosition;
   float dist=length(ray);
   vec3 dir=ray/max(.001,dist);
   vec3 light=-refract(-sun,vec3(0.,1.,0.),.75);
   vec2 projected=pos.xz+(3.5-pos.y)*light.xz/light.y;
   float pier=1.-.9*(1.-smoothstep(1.8,2.4,abs(projected.x)))*step(0.,projected.y)*step(projected.y,270.);
   vec2 q=uvBeam*vec2(.031,.051);
   float c=texture2D(rip,q+time*vec2(.003,.004)).b;
   float b=texture2D(rip,q*2.17-time*vec2(.008,.004)).b;
   float a=texture2D(rip,q*5.+time*.006).b;
   float pattern=smoothstep(.46,.84,c*.62+b*.38)*(.18+b*b+.28*a);
   float face=abs(dot(dir.xz-dir.y*light.xz/light.y,axis));
   float attenuation=exp(pos.y*.22-dist*.069)*smoothstep(0.,1.5,dist)*(1.-smoothstep(11.,17.,dist));
   float phase=.65+1.6*pow(max(0.,dot(dir,light)),3.);
   float opacity=.145*smoothstep(.02,1.,-pos.y)*attenuation*pattern*pier*phase*smoothstep(.02,.38,face);
   gl_FragColor=vec4(vec3(.48,.96,1.),opacity);
   #include <colorspace_fragment>
 }`
}))
rays.renderOrder=3;rays.frustumCulled=false;shafts.add(rays)
const geo=new T.PlaneGeometry(2,2,250,250),pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
 const f=x=>x*(30+1800*Math.pow(x,8))
 pos.setXY(i,f(pos.getX(i)),f(pos.getY(i)))
}
const w=new Water(geo,{textureWidth:1024,textureHeight:640,side:T.DoubleSide})
w.rotation.x=-Math.PI/2;scene.add(w)
const m=w.material;Object.assign(m.uniforms,shared);m.transparent=true;m.forceSinglePass=true;m.depthWrite=false
m.vertexShader=`uniform mat4 textureMatrix;uniform float time;varying vec4 mc;varying vec3 p;
void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 mc=textureMatrix*vec4(p,1.);
 p.y+=.055*sin(dot(p.xz,vec2(.69,1.73))+time*2.3)+.034*sin(p.x*2.18-p.z*1.41+time*2.71)+.018*sin(p.z*5.2+p.x*1.36-time*3.1);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
m.fragmentShader=`
uniform sampler2D mirrorSampler,rip;uniform vec3 sun;uniform float time;
varying vec4 mc;varying vec3 p;
void main(){
 vec3 e=cameraPosition-p;float dist=length(e);e/=dist;
 vec2 q=p.xz;float t=time;
 vec2 d=vec2(.69,1.73)*.055*cos(dot(q,vec2(.69,1.73))+t*2.3)+vec2(2.18,-1.41)*.034*cos(q.x*2.18-q.y*1.41+t*2.71)+vec2(1.36,5.2)*.018*cos(q.y*5.2+q.x*1.36-t*3.1);
 vec2 a=texture2D(rip,q/17.+vec2(.013,.027)*t).rg+texture2D(rip,q.yx/7.6-vec2(.021,.018)*t).gr+texture2D(rip,q/2.7+vec2(.035,-.016)*t).rg-1.5;
 d=(d*.72+a*.48)*mix(1.,.25,smoothstep(6.,125.,dist));
 vec3 N=normalize(vec3(-d.x,1.,-d.y));float f=abs(dot(e,N));vec3 R=reflect(-e,N);
 vec3 c;float alpha=1.;
 if(cameraPosition.y<0.){
 // Snell's window. At grazing angles the ripples reflect the seabed.
 vec3 air=refract(-e,-N,1.333);
 float windowLight=smoothstep(.661,.684,f);
 vec2 shift=d*.085*(1.+.45/max(.5,dist));
 vec3 seafloor=texture2D(mirrorSampler,clamp(mc.xy/mc.w+shift,.002,.998)).rgb;
 vec3 water=vec3(.00243,.17144,.2462);
 vec3 reflected=mix(water,seafloor*vec3(.36,.92,1.09),.76);
 reflected*=clamp(.83-R.y*.67+a.x*.4,.55,1.55);
 float h=max(air.y,0.);
 vec3 above=mix(vec3(.89,1.06,1.2),vec3(.13,.64,1.05),1.-exp(-4.2*h));
 vec2 cloudUV=air.xz/(h+.018)*.023+time*.00025;
 above+=.31*smoothstep(.54,.95,texture2D(rip,cloudUV).b);
 float spec=clamp(dot(air,sun),0.,1.);
 float glare=dot(-e,-refract(-sun,vec3(0.,1.,0.),.75));
 above+=vec3(1.,.96,.82)*(.8*pow(spec,18.)+2.*pow(spec,110.)+6.*pow(spec,1200.));
 vec2 deck=q+air.xz*(3.5-p.y)/max(.01,h);
 float shadow=(1.-smoothstep(1.87,1.98,abs(deck.x)))*step(0.,deck.y)*step(deck.y,270.);
 above=mix(above,vec3(.008,.071,.091),shadow);
 c=mix(reflected,above,windowLight);
 c+=vec3(.29,.67,.69)*pow(clamp(glare,0.,1.),15.)*(1.-shadow);
 c=mix(c,water,1.-exp(-dist*.069));
 c=mix(c,water,smoothstep(6.,24.,dist));
 }else{
 vec2 uv=clamp(mc.xy/mc.w+d*.042*(1.+2./max(1.,dist)),.001,.999);
 vec3 refl=texture2D(mirrorSampler,uv).rgb;
 float F=.034+.94*pow(1.-min(f,1.),4.);
 float depth=clamp((270.-q.y)/270.,0.,1.);
 float shore=270.-q.y+sin(q.x*.06)*2.;
 float foam=(1.-smoothstep(.0,1.8,abs(shore-1.5-sin(t*1.7+q.x*.25)-a.x*2.)))*smoothstep(-.5,.35,a.y);
 vec3 base=mix(vec3(.056,.61,.57),vec3(.002,.215,.27),sqrt(depth));
 base=mix(base,vec3(.005,.105,.20),smoothstep(-25.,-65.,q.y));
 base*=.91+.20*texture2D(rip,q/145.).b;
 base*=.84+.20*smoothstep(0.,7.,abs(q.x+1.));
 float k=1.-exp(-(.08+depth*.55)/max(.04,abs(e.y)));
 float spec=max(dot(R,sun),0.);
 float glow=pow(spec,380.)*.65+pow(spec,2000.)*4.;
 alpha=clamp(k*(1.-F)+F+glow+foam,.02,1.);
 c=(base*k*(1.-F)+refl*F+vec3(1.,.965,.82)*glow+foam)/alpha;
 c=mix(c,vec3(.21,.48,.68),smoothstep(60.,380.,dist));
 }
 gl_FragColor=vec4(c,alpha);
 #include <colorspace_fragment>
}`.replace('smoothstep(-25.,-65.,q.y)','(1.-smoothstep(-65.,-25.,q.y))')
return {time,tex,update(t,cam){time.value=t;shafts.visible=cam.position.y<0;w.rotation.x=shafts.visible?Math.PI/2:-Math.PI/2;sky.position.copy(cam.position);sky.visible=cam.position.y>=0;w.position.set(cam.position.x,0,cam.position.z)}}
}
