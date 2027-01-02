// Makes photos move. Each photo has a small mask in <dir>mv/: red = water or shine, green = leaves and grass, blue = sky or lamps.
// People, buildings and equipment are left out of the masks, so they stay as photographed. Without WebGL, or with reduced motion, the plain photos show.
(()=>{const S=document.currentScript,dir=S.dataset.dir,K=Object.fromEntries(S.dataset.set.split(',').map(x=>{const[a,b]=x.split(':');return[a,b||'o']}));
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const G=document.createElement('canvas'),g=G.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)return;
const V='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}',F=`precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 C;uniform vec2 I;uniform float t,sh,sw,lamp,snow,cl;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 T(vec2 q){return texture2D(A,clamp(q/I,.002,.998)).rgb;}
void main(){vec2 u=C.xy+v*C.zw,p=u*I,q=p;vec3 m=texture2D(B,u).rgb;float w=m.r*(1.-sh),s=m.g*sw,k=m.b*(1.-lamp);
q+=w*vec2(9.*(n(vec2(p.x*.02,p.y*.16-t*.9))-.5)+2.*sin(p.y*.5+t*2.),5.*(n(vec2(p.x*.03+t*.5,p.y*.2+t*.6))-.5));
float gu=.45+.55*sin(t*.6+p.x*.004);q+=s*gu*vec2(6.*sin(t*1.1+p.y*.014)+2.6*sin(t*2.7+p.x*.035),2.6*sin(t*1.4+p.x*.02)+1.3*sin(t*3.2+p.y*.05));
float a=fract(t*.05),b=fract(t*.05+.5);vec2 f=vec2(44.,4.)*k;
vec3 c=mix(T(q-f*(a-.5)),T(q-f*(b-.5)),abs(a*2.-1.));
c+=w*pow(n(vec2(p.x*.06+t*.4,p.y*.5-t*1.2)),6.)*vec3(1.,.97,.9)*1.2;
c*=1.+m.g*.15*(n(vec2(p.x*.007-t*.45,p.y*.007+t*.1))-.5)*2.;
float e=n(vec2(p.x*.0045-t*.07,p.y*.011))*.65+n(vec2(p.x*.013-t*.11,p.y*.03+3.))*.35;c+=cl*k*smoothstep(.42,.78,e)*(vec3(.95,.86,.84)-c)*.42;
float x=(u.x+u.y*.35)-(fract(t*.11)*3.2-.7);c+=sh*m.r*exp(-x*x/.006)*(.05+.38*c);
c+=lamp*m.b*c*vec3(1.,.8,.5)*(.17+.12*sin(t*.9)+.05*sin(t*2.3));
if(snow>0.)for(float i=0.;i<4.;i++){float z=26.+i*17.;vec2 r=p/z+vec2(t*(.25+.1*i)+.4*sin(t*.5+i),-t*(2.3-.3*i));vec2 d=floor(r),o=vec2(h(d+i),h(d+i+7.))*.7+.15;float l=length(fract(r)-o);c+=step(.45,h(d+i*3.))*smoothstep(.09,.02,l)*(.35+.12*i);}
gl_FragColor=vec4(c,1.);}`;
const P=g.createProgram();for(const[y,z]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const o=g.createShader(y);g.shaderSource(o,z);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))return console.error(g.getShaderInfoLog(o));g.attachShader(P,o)}
g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const ap=g.getAttribLocation(P,'p');g.enableVertexAttribArray(ap);g.vertexAttribPointer(ap,2,g.FLOAT,false,0,0);
const U={};for(const k of['A','B','C','I','t','sh','sw','lamp','snow','cl'])U[k]=g.getUniformLocation(P,k);g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.uniform1f(U.cl,+S.dataset.clouds||0);
const M={o:[0,1,0,0],i:[1,.4,1,0],m:[1,1,0,0],s:[0,1,0,1]},cache={};
const tx=m=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return t};
const name=i=>{const m=(i.currentSrc||i.src).match(/\/([\w-]+)\.\w+(\?.*)?$/);return m&&K[m[1]]&&i.src.includes(dir.replace(/^\.\//,''))?m[1]:''};
const get=(k,i)=>cache[k]||(cache[k]=(async()=>{const m=new Image;m.src=dir+'mv/'+k+'.webp';await Promise.all([m.decode(),i.decode()]);return{a:tx(i),b:tx(m),w:i.naturalWidth,h:i.naturalHeight}})());
const live=new Set,t0=performance.now();let raf=0,last=0;
const load=async o=>{const k=name(o.i);if(o.k===k)return;o.k=k;o.r=0;o.c.remove();if(!k)return;try{const r=await get(k,o.i);if(o.k===k)o.r=r}catch{}};
const pc=(s,f)=>s.endsWith('%')?parseFloat(s)/100:f;
const go=now=>{raf=0;if(g.isContextLost()){for(const o of live)o.c.remove();return}if(now-last>31){last=now;for(const o of live){const r=o.r,i=o.i;if(!r)continue;const w=i.clientWidth,h=i.clientHeight;if(!w||!h)continue;const st=getComputedStyle(i);if(st.objectFit==='contain')continue;const clip=st.clipPath;if(/inset\(0(px|%)? 100%/.test(clip)||st.opacity==='0'){o.c.style.visibility='hidden';continue}
const d=Math.min(1.5,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(o.c.width!==W||o.c.height!==H){o.c.width=W;o.c.height=H}if(G.width<W||G.height<H){G.width=Math.max(G.width,W);G.height=Math.max(G.height,H)}
const k=Math.max(w/r.w,h/r.h),[ox,oy]=st.objectPosition.split(' '),cw=w/(r.w*k),ch=h/(r.h*k);g.viewport(0,G.height-H,W,H);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,r.a);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,r.b);
g.uniform4f(U.C,(1-cw)*pc(ox,.5),(1-ch)*pc(oy||'50%',.5),cw,ch);g.uniform2f(U.I,1000,1000*r.h/r.w);g.uniform1f(U.t,(now-t0)/1000);['sh','sw','lamp','snow'].forEach((u,j)=>g.uniform1f(U[u],M[K[o.k]][j]));g.drawArrays(g.TRIANGLES,0,3);o.x.drawImage(G,0,0,W,H,0,0,W,H);
const s=o.c.style,l=i.offsetLeft+i.clientLeft,tp=i.offsetTop+i.clientTop;s.left=l+'px';s.top=tp+'px';s.width=w+'px';s.height=h+'px';s.clipPath=clip;s.borderRadius=st.borderRadius;s.transform=st.transform;s.zIndex=st.zIndex;s.visibility=st.visibility;if(!o.c.isConnected)i.after(o.c)}}if(live.size)raf=requestAnimationFrame(go)};
const by=new Map,io=new IntersectionObserver(es=>{for(const e of es){const o=by.get(e.target);e.isIntersecting?(live.add(o),load(o)):live.delete(o)}if(live.size&&!raf)raf=requestAnimationFrame(go)},{rootMargin:'120px'});
const start=()=>{const skip=S.dataset.skip;for(const i of document.images){if(by.has(i)||!name(i)||skip&&i.matches(skip))continue;const c=document.createElement('canvas');c.className='moving';c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;min-width:0;min-height:0;aspect-ratio:auto';if(getComputedStyle(i.parentNode).position==='static')i.parentNode.style.position='relative';const o={i,c,x:c.getContext('2d')};by.set(i,o);i.addEventListener('load',()=>{if(live.has(o))load(o)});io.observe(i)}};
document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start()})();
