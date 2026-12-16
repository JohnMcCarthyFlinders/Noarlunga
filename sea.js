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
 float windowLight=smoothstep(.63,.68,f);
 c=mix(vec3(.013,.22,.24)*(1.+a.x),vec3(.46,.86,.9),windowLight);
 c+=vec3(1.,.97,.83)*pow(max(0.,dot(-e+vec3(d.x,0.,d.y)*.35,sun)),80.);
 c=mix(c,vec3(.00243,.17144,.2462),smoothstep(2.,18.,dist));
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
return {time,tex,update(t,cam){time.value=t;sky.position.copy(cam.position);sky.visible=cam.position.y>=0;w.position.set(cam.position.x,0,cam.position.z)}}
}
