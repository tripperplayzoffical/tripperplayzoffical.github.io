// Screen-only film look: bloom, grain, vignette, lens fringing. VR renders straight to the headset.
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
export function makePost(ren,scene,cam){
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),c=new EffectComposer(ren,rt);c.addPass(new RenderPass(scene,cam));const b=new UnrealBloomPass(new T.Vector2(256,256),.24,.6,1.1);c.addPass(b);c.addPass(new OutputPass());
 const f=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},fear:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float t,fear;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
 void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*(.012+.03*fear);vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.86-.35*fear);c*=1.-r*(1.05+.9*fear);c+=(h(u*917.+fract(t)*7.)-.5)*(.035+.05*fear)*(1.-l*.7);gl_FragColor=vec4(max(c,0.),1.);}`});c.addPass(f);
 return{render:()=>c.render(),size(w,h,r){c.setPixelRatio(r);c.setSize(w,h);b.setSize(w*r/2,h*r/2)},set(x,t){f.uniforms.fear.value+=(x-f.uniforms.fear.value)*.05;f.uniforms.t.value=t%10}}}
