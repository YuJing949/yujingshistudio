const $=s=>document.querySelector(s), canvas=$('canvas'), stage=$('#stage')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(23,1,1,9000),bird=new T.Group()
const primary=new T.Group(),partner=new T.Group()
primary.add(bird)
scene.add(primary,partner)
partner.visible=false
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){throw new Error('gpu')}
const pixels=new Uint8Array(256*256*4)
let seed=34891
for(let i=0;i<pixels.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pixels[i]=seed>>>24}
const grain=new T.DataTexture(pixels,256,256)
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true

const vertexShader=`
attribute float _occ;
varying vec3 N,P,V,W;
varying float ao;
void main(){
 vec4 pos=modelViewMatrix*vec4(position,1.);
 N=normalMatrix*normal;P=position*1000.;V=-pos.xyz;W=normal;ao=_occ;
 gl_Position=projectionMatrix*pos;
}`
const fragmentShader=`
varying vec3 N,P,V,W;
varying float ao;
uniform sampler2D grain,shape;
uniform vec3 tint;uniform float opened,accent;uniform float part,kind,lightOn,alpha,lift,inside;
uniform sampler2D studio;
vec3 sky(vec3 dir,float level){
 vec2 st=vec2(atan(dir.x,dir.z)*.159154943+.5,asin(clamp(dir.y,-1.,1.))*.318309886+.5);
 float row=clamp(st.y,.008,.992);
 vec3 a=texture2D(studio,vec2(st.x,(row+level)/7.)).rgb;
 return 8.*a*a;
}
vec3 reflected(vec3 dir,float rough){
 float t=clamp((rough-.19)*11.8,0.,4.99);
 return mix(sky(dir,floor(t)),sky(dir,floor(t)+1.),fract(t));
}
// Split sum approximation to the integrated GGX response
vec3 coat(float nv,float rough,vec3 f0){
 vec4 r=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);
 float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;
 vec2 ab=vec2(-1.04,1.04)*a+r.zw;
 return f0*ab.x+ab.y;
}
vec3 finish(vec3 p,vec3 w){
 vec3 b=w*w;b*=b;b/=max(.0001,b.x+b.y+b.z);
 return b.x*texture2D(grain,p.yz).rgb+b.y*texture2D(grain,p.xz).rgb+b.z*texture2D(grain,p.xy).rgb-.5;
}
void main(){
 vec3 w=normalize(W),v=normalize(V),normal=normalize(N);
 vec3 noise=finish(P/20.,w)+.22*finish(P/49.,w);
 vec3 n=normalize(normal+mat3(viewMatrix)*noise*.045);
 float nv=clamp(dot(n,v),.001,1.),rim=pow(1.-nv,3.);
 vec3 r=reflect(-v,n);
 float rough=clamp(.418+.061*noise.z,.32,.52);
 vec3 diffuse=sky(n,6.);
 vec3 spec=reflected(r,rough)*coat(nv,rough,vec3(.04));
 vec3 white=vec3(.622,.618,.617);
 vec3 L=white*diffuse*(.966-.24*rim+.044*noise.x)+spec;
 float rad=length(P.xz);
 float mask=1.-smoothstep(22.,30.,length(P.xy));
 float sd=(texture2D(shape,(P.xy+32.)/64.).r-.502)*3.984;
 float a=alpha;
 vec2 uv=vec2(P.z+.005,P.y+13.);
 vec2 d=abs(uv)-vec2(3.17,.33);
 float portDist=length(max(d,0.))+min(max(d.x,d.y),0.)-1.30;
 bool lining=kind==0.&&P.x>40.4&&abs(portDist)<.116&&abs(uv.y)<1.75;
 if(kind==0.&&!lining){
  float contact=exp(-max(P.y+31.98,0.)*.42-rad*.032-lift*.27)*(1.-opened);
  L*=1.-.85*contact;
  L*=1.-.14*rim;
  L*=1.-.18*opened;
  L*=1.-.26*exp(-abs(P.z)*8.)*(1.-opened);
  L*=1.-.76*ao;
  float bore=mask*smoothstep(19.,23.,abs(P.z))*(1.-smoothstep(.1,.55,abs(w.z)));
  L+=vec3(.057,.046,.038)*lightOn*mask*exp(min(sd,0.)*2.5);
  L+=vec3(.25,.215,.195)*ao*lightOn*mask*smoothstep(17.,22.,abs(P.z));
  L=mix(L,vec3(.86,.815,.78)*lightOn+.06,bore*.61);
 }else if(kind==1.){
  float under=(1.-opened)*exp(-lift*.19)*smoothstep(-39.,-30.,P.y);
  L*=.87-.53*under;
  L*=1.-.74*ao;
  L*=1.-.44*exp(-abs(P.y+37.84)*2.4);
 }else if(kind==2.||lining){
  vec3 b=w;
  float bevel=0.,cut=1.;
  if(part==178.){
   vec2 p=vec2(P.x-38.1124,P.z+.00052);
   float dist=length(vec2(max(abs(p.x)-1.5,0.),p.y))-2.5;
   vec2 axis=normalize(vec2(sign(p.x)*max(abs(p.x)-1.5,0.),p.y)+.000001);
   bevel=smoothstep(-.24,-.035,dist);
   b=normalize(w+bevel*.65*vec3(axis.x,0.,axis.y));
   cut=(.60+.4*bevel)*(1.-.68*smoothstep(-.095,.01,dist));
  }
  vec3 bn=normalize(mat3(viewMatrix)*(b+noise*.065));
  float mr=(part==178.?.41:.305)+noise.r*.052-.105*bevel;
  vec3 refl=reflected(reflect(-v,bn),mr);
  L=(refl*coat(clamp(dot(bn,v),0.,1.),mr,vec3(.55,.565,.58))*.73+.045*diffuse)*cut;
  if(lining||part==141.)L*=mix(exp(-max(0.,41.58-P.x)*.57),1.,opened);
  L*=1.-.45*ao;
 }else if(kind==3.||kind==4.){
  float fres=.039+.961*pow(1.-nv,5.);
  vec3 transmitted=refract(-v,n,1./1.49);
  vec3 scatter=sky(transmitted,5.)*.13+diffuse*.22;
  float band=smoothstep(-.49,.82,sd);
  vec3 resin=mix(scatter*.56,vec3(1.45,1.28,1.16)*(.54+.55*band),lightOn);
  L=resin*(1.-fres)+reflected(r,.26)*fres+.021*noise.x;
  if(kind==3.){
   a*=mix(.958+.035*fres,.42+.43*fres,opened);
   L=mix(L,.66*scatter+vec3(.04,.06,.09)+.54*fres*reflected(r,.26),opened);
  }else{
   a*=mix(.62,.57+.23*rim,opened);
   L=mix(L,vec3(.21,.64,.85)*diffuse+spec,opened);
  }
 }else if(kind==6.){
  L=mix(vec3(.08)+vec3(1.72,1.52,1.29)*lightOn,vec3(1.18,.58,.075)*diffuse,opened);
 }else if(kind==5.){
  L=mix(vec3(.055)+lightOn*(.27+.23*diffuse),vec3(.038)*diffuse+.6*spec,max(inside,opened));
 }else{
  float metal=step(.6,tint.r);
  L=mix(tint*diffuse+spec*.52,tint*(.24*diffuse+.61*reflected(r,.39)),metal);
 }
 L=mix(L,vec3(.035,.32,.95),accent*.65);
 // Soft highlight roll-off and linear to sRGB conversion
 L=max(L,vec3(0.));
 L=min(L,vec3(.54))+.42*(1.-exp(-max(L-.54,0.)/.42));
 vec3 color=mix(12.92*L,1.055*pow(L,vec3(1./2.4))-.055,step(vec3(.0031308),L));
 gl_FragColor=vec4(color,a);
}
`




let selected=0,ready=false,drag=null,velocity=0,hover=[0,0],moved=false
const RECORD=1, CONNECT=2, EXPLORE=3
function pose(i){
 const result=[...features[i].slice(2),0,i===EXPLORE?1:0]
 return result
}
let target=pose(0),state=target.slice(),start=null,begin=0
const nodes=[]
let section=0,pick=-1,over=-1
const panel=document.createElement('div')
panel.id='parts'
panel.innerHTML='<button id="closeParts"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10h15m-6-6 6 6-6 6"/></svg><span></span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M18 10H3m6-6-6 6 6 6"/></svg></button><svg id="leaders"></svg><div id="labels"></div><div id="readout" aria-live="polite"></div><div id="tabs"></div>'
stage.append(panel)
$('#closeParts span').textContent=en?'Reassemble':'重新装配'
const tabButtons=catalogue.map(([name],i)=>{
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>focusGroup(i);$('#tabs').append(b);return b
})
const assembleButton=$('#closeParts')
assembleButton.onclick=()=>select(0)
// The model can finish loading below the fold. Start only when both the
// assembly control and a useful portion of the viewer are on screen.
let stageVisible=false,buttonVisible=false
function syncCue(){
 const visible=!busy&&!document.hidden&&selected===EXPLORE&&stageVisible&&buttonVisible
 assembleButton.classList.toggle('cue',visible)
}
const cueObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===stage)stageVisible=entry.intersectionRatio>=.3
  else buttonVisible=entry.intersectionRatio>=.9
 }
 syncCue()
},{threshold:[0,.3,.9]})
cueObserver.observe(stage)
cueObserver.observe(assembleButton)
document.addEventListener('visibilitychange',syncCue)
assembleButton.addEventListener('pointerdown',()=>assembleButton.classList.add('pressing'))
for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture']){
 assembleButton.addEventListener(event,()=>assembleButton.classList.remove('pressing'))
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected===EXPLORE)select(0)})
function offsets(id,s){
 const side=[441,444,186,1191,1189,1190].includes(id)?-1:1
 // Separate along the wing axis, preserving the inboard to outboard order.
 const layers=[[1187,1191],[185,186],[443,444],[441,442],[1186,1190,1185,1189]]
 const layer=layers.findIndex(ids=>ids.includes(id))
 if(layer>=0)return [0,0,side*(s===4?[19,50,106,141,-25][layer]:[46,62,89,120,35][layer])]
 if(s===5&&[1168,1184].includes(id))return [0,-12,-6]
 if([160,1161,1162,167,1168,1184].includes(id)){
  return [0,s===5?0:20,s===5?({160:-5,1161:-21,1162:-34,167:-51}[id]??-5):-21-(id===167?9:0)]
 }
 if([183,184,176,177].includes(id))return [0,s===3?(id===183?-81:id===184?-54:-68):-56,0]
 if([174,175].includes(id))return [0,s===3?-47:-49,0]
 if(id===178)return [32,5,0]
 if(id>=1155&&id<=1159||[1166,1167].includes(id))return [s===3&&[1157,1158,1166,1167].includes(id)?-10:0,id===1159?-25:s===3&&[1166,1167].includes(id)?-43:-38,0]
 if(id>=1148&&id<=1154)return [0,s===2?({1149:-25,1150:-14,1152:-8,1154:-5,1153:-23,1151:-26}[id]??-17):-16,0]
 if(id>=1134&&id<=1136)return [0,51,0]
 if([1131,1132,1133].includes(id))return [0,27,0]
 if([1129,1130,1146].includes(id))return [0,0,0]
 return [0,s===1?({1139:22,1140:20,1137:17,1138:17,1147:4}[id]??11):12,0]
}
function belongs(id,s){
 if(!s)return true
 if(s===1)return id>=1129&&id<=1147||[141,1163,1164].includes(id)
 if(s===2)return [1129,1130].includes(id)||id>=1148&&id<=1154
 if(s===3)return id>=1155&&id<=1159||[174,175,176,177,183,184,1166,1167].includes(id)
 if(s===4)return [442,443,185,1187,1186,1185].includes(id)
 return [160,1161,1162,167,1168,1184].includes(id)
}
function shade(id){
 if([1129,1131,1157].includes(id))return [0.024,.105,.073]
 if([1130,1133,1136,1139,1140,1146,1158,1186,1190].includes(id))return [.89,.44,.063]
 if([1132,1135,1138,1148,1155,1156].includes(id))return [.62,.66,.70]
 if([1134,1153,1163,1164,1185,1189].includes(id))return [.92,.83,.62]
 if([1147,1154].includes(id))return [.46,.29,.14]
 if([1166].includes(id))return [.6,.035,.016]
 return [.043,.046,.055]
}
const labels=()=>catalogue[section][8]
function indices(row){return [row[1],...(Array.isArray(row[3])?row[3]:[])]}
function entry(id){
 const i=labels().findIndex(r=>indices(r).includes(id))
 if(i>=0)return i
 if(section===1&&id===1136)return 3
 if(section===1&&id===1131)return 1
 if(section===1&&id===1137)return 4
 if(section===1&&id===1147)return 0
 if(section)return -1
 if([174,175,176,177,183,184].includes(id))return 6
 if(id===1135)return 1
 if([1134,1136].includes(id))return 1
 if([444,178].includes(id))return 7
 return [0,2,5,3,4,4][[5,1,2,3,4,0].findIndex(s=>belongs(id,s))]

}
function explain(){
 let k=over>=0?over:pick,row=labels()[k]
 $('#readout').textContent=row?row[0]+'　'+row[2]:en?'Drag to rotate · Select a part to learn more':'拖动旋转 · 点选零件查看说明'
 Array.from($('#labels').children).forEach((el,i)=>el.classList.toggle('chosen',i===k))
 wake()
}
function initParts(){
 over=pick=-1
 document.body.classList.toggle('exploring',selected===EXPLORE)
 syncCue()
 if(selected!==EXPLORE)return
 tabButtons.forEach((el,i)=>el.setAttribute('aria-pressed',section===i))
 $('#labels').replaceChildren();$('#leaders').replaceChildren()
 labels().forEach(([title,id],i)=>{
  const el=document.createElement('button');el.textContent=title
  el.onclick=()=>{pick=pick===i?-1:i;over=-1;explain()}
  el.onmouseenter=()=>{over=i;explain()};el.onmouseleave=()=>{over=-1;explain()}
  $('#labels').append(el)
  const line=document.createElementNS('http://www.w3.org/2000/svg','path')
  $('#leaders').append(line)
 })
 explain()
}
function focusGroup(i){
 if(i!==section)canvas.animate([{opacity:.35},{opacity:1}],{duration:520,easing:'ease-out'})
 section=i;initParts();start=state.slice();begin=performance.now();target=[...catalogue[i].slice(1,7),0,0,1]
 start[0]-=360*Math.round((start[0]-target[0])/360);velocity=0;hover=[0,0]
 centerTab(tabButtons[i])
}
function annotate(t){
 const show=selected===EXPLORE&&t>.97&&!start
 $('#leaders').style.opacity=$('#labels').style.opacity=show?1:0
 $('#labels').style.visibility=show?'visible':'hidden'
 if(!show)return
 const W=stage.clientWidth,H=stage.clientHeight
 const coords=labels().map(([,id],i)=>{
  const mesh=nodes.find(n=>n.id===id).o
  const geo=mesh.geometry,bb=geo.boundingBox
  if(!geo.userData.pin){
   const pos=geo.attributes.position,anchor=bb.getCenter(new T.Vector3()),test=new T.Vector3(),result=new T.Vector3()
   if([167,442,185,1187,1185,1186].includes(id))anchor.y=bb.max.y
   if(id===1154)anchor.x=bb.max.x
   let best=Infinity
   for(let j=0;j<pos.count;j++){
    test.fromBufferAttribute(pos,j)
    const d=test.distanceToSquared(anchor)
    if(d<best){best=d;result.copy(test)}
   }
   geo.userData.pin=[167,442,185,1187,1185,1186,1154,1133,1168,1166,443].includes(id)?result:anchor
  }
  const p=geo.userData.pin.clone().applyMatrix4(mesh.matrixWorld).project(cam)
  return {i,x:(p.x+1)*W/2,y:(1-p.y)*H/2}
 }).sort((a,b)=>a.x-b.x)
 const split=Math.ceil(coords.length/2)
 for(let j=0;j<2;j++){
  let group=coords.slice(j*split,(j+1)*split).sort((a,b)=>a.y-b.y)
  group.forEach(({i,x,y},r)=>{
   const el=$('#labels').children[i],line=$('#leaders').children[i]
   let left=j?W-(W<580?4:W*.03)-el.offsetWidth:(W<580?4:W*.03),top=46+(H-156)*(r+.5)/group.length
   el.style.transform='translate('+left+'px,'+(top-el.offsetHeight/2)+'px)'
   let xx=left+(j?0:el.offsetWidth)
   line.setAttribute('d','M'+xx+' '+top+' H'+(xx+(j?-1:1)*Math.min(22,Math.abs(x-xx)*.3))+' L'+x+' '+y+' m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0')
   line.classList.toggle('chosen',i===(over>=0?over:pick))
  })
 }
}
const ray=new T.Raycaster()
function hit(e){
 ray.setFromCamera({x:e.offsetX/stage.clientWidth*2-1,y:1-e.offsetY/stage.clientHeight*2},cam)
 const obj=ray.intersectObjects(nodes.filter(n=>n.o.visible).map(n=>n.o),false)[0]?.object
 return obj?entry(+obj.name.split('_')[1]):-1
}
let down=null
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];over=-1})
canvas.addEventListener('pointerup',e=>{
 if(selected===EXPLORE&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){pick=hit(e);explain()}
 down=null
})
canvas.addEventListener('pointermove',e=>{
 if(selected===EXPLORE&&!drag&&!start&&e.pointerType==='mouse'){
  const k=hit(e)
  if(over!==k){over=k;explain()}
 }
})
canvas.addEventListener('pointerleave',()=>{if(selected===EXPLORE){over=-1;explain()}})


let studio,shape
const sizes={"arc.png":44816,"electronics.bin":59931,"exterior.bin":1016585,"lighting.bin":173428,"speaker.bin":5780,"studio.bin":70077}
const offline=window.parrotAssets
async function bytes(file,report){
 if(offline){
  let str=offline[file],out=new Uint8Array(sizes[file])
  for(let i=0;i<str.length;i+=131072){
   let s=atob(str.slice(i,i+131072))
   for(let j=0;j<s.length;j++)out[i*.75+j]=s.charCodeAt(j)
   report(i*.75+s.length)
  }
  delete offline[file];return out
 }
 const res=await fetch('assets/'+file)
 if(!res.ok)throw Error(file)
 let reader=res.body.getReader(),data=new Uint8Array(sizes[file]),offset=0
 for(;;){
  const {value,done}=await reader.read();if(done)break
  data.set(value,offset);offset+=value.length;report(offset)
 }
 if(offset!==sizes[file])throw Error(file+' length')
 return data
}
async function fetchGroup(files,from,to){
 const amounts=files.map(()=>0),sum=a=>a.reduce((x,y)=>x+y,0),total=sum(files.map(file=>sizes[file]))
 return Promise.all(files.map(async(file,i)=>{
  const b=await bytes(file,n=>{amounts[i]=n;progress(from+(to-from)*sum(amounts)/total)})
  if(file.endsWith('png')){
   const url=URL.createObjectURL(new Blob([b],{type:'image/png'}))
   try{const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;return t}finally{URL.revokeObjectURL(url)}
  }
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 }))
}
function unpack(data){
 const view=new DataView(data.buffer)
 let k=0
 function int(){k+=4;return view.getUint32(k-4,true)}
 function real(){k+=4;return view.getFloat32(k-4,true)}
 function delta(n,stride){
  const a=new Uint16Array(n);let acc=0
  for(let j=0;j<n;j++){
   if(j%stride===0)acc=0
   acc=(acc+data[k+j]+(data[k+n+j]<<8))&65535;a[j]=acc
  }
  k+=2*n;return a
 }
 let count=int()
 for(let i=0;i<count;i++){
  const id=int(),nv=int(),ni=int(),lo=[real(),real(),real()],span=[real(),real(),real()]
  const arr=delta(6*nv,nv),positions=new Float32Array(3*nv),normals=new Int16Array(3*nv)
  for(let c=0;c<3;c++)for(let j=0;j<nv;j++){
   positions[j*3+c]=lo[c]+span[c]*arr[c*nv+j]/65535
   normals[j*3+c]=arr[(c+3)*nv+j]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  geo.setIndex(new T.BufferAttribute(delta(ni,ni),1))
  geo.setAttribute('_occ',new T.BufferAttribute(data.slice(k,k+nv),1,true));k+=nv
  geo.computeBoundingBox();geo.computeBoundingSphere()
  const o=new T.Mesh(geo,null);o.name='model_'+id
  const kind=id===443||id===444?0:id===183||id===184?1:id===441||id===442?3:id===185||id===186?4:id===160||id===167?5:id===1187||id===1191?6:id>1000?-1:2
    o.scale.setScalar(1000)
  o.material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{studio:{value:studio},tint:{value:new T.Vector3(...shade(+id))},opened:{value:0},accent:{value:0},grain:{value:grain},shape:{value:shape},inside:{value:0},part:{value:+id},kind:{value:kind},lightOn:{value:0},alpha:{value:1},lift:{value:0}}})
  const base=kind===1||[176,177].includes(+id)
  ;(base?primary:bird).add(o)
  let prepass
  if(kind===3||kind===4){
   prepass=o.clone()
   prepass.material=new T.ShaderMaterial({vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,depthWrite:true,transparent:true})
   prepass.renderOrder=kind===4?.5:2.5;bird.add(prepass)
  }
  nodes.push({o,kind,base,prepass,id:+id})

 }
 if(k!==data.length)throw Error('geometry')
}
let busy=true
async function initial(){
 await paint();progress(8)
 const [shell,light,voice,env,field,insideData]=await fetchGroup(['exterior.bin','lighting.bin','speaker.bin','studio.bin','arc.png','electronics.bin'],8,71)
 progress(74);await paint()
 studio=new T.DataTexture(env,128,448)
 studio.wrapS=T.RepeatWrapping;studio.magFilter=studio.minFilter=T.LinearFilter;studio.needsUpdate=true
 shape=field
 unpack(shell);unpack(light);unpack(voice);unpack(insideData)
 progress(83);await paint()
 select(EXPLORE);state=target.slice();start=null;resize()
 draw();progress(94)
 await paint()
 draw();renderer.getContext().finish()
 ready=true;await reveal();busy=false;syncCue();wake()
}
const buttons=features.map(([title],i)=>{
 let b=document.createElement('button');b.textContent=title
 b.onclick=()=>select(selected===i?0:i);$('nav').append(b);return b
})
function select(i){
 transitionPair(i,performance.now())
 selected=i;section=0;initParts();velocity=0;hover=[0,0];moved=false;start=state.slice();target=pose(i)
 start[0]-=360*Math.round((start[0]-target[0])/360);begin=performance.now()
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const caption=$('#caption')
 caption.textContent=features[i][1]
 if(wide())buttons[i].after(caption)
 else $('nav').after(caption)
 if(!wide())centerTab(buttons[i])
 $('#hint span').textContent=en?'Drag to rotate':'拖动旋转'
 wake()
}
function centerTab(b){
 const rail=b.parentElement
 rail.scrollTo({left:b.offsetLeft+(b.offsetWidth-rail.clientWidth)/2,behavior:'smooth'})
}
$('#reset').textContent=en?'Reset view':'重置视角'
$('#reset').onclick=()=>select(0)
const expanded=()=>!!document.fullscreenElement||document.body.classList.contains('expanded')
function syncFull(){
 const label=expanded()?(en?'Exit fullscreen':'退出全屏'):(en?'Fullscreen':'全屏')
 $('#full').title=label
 $('#full').setAttribute('aria-label',label)
}
function inlineFull(on){
 document.body.classList.toggle('expanded',on)
 window.frameElement?.toggleAttribute('data-expanded',on)
 syncFull()
}
$('#full').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 if(expanded())return inlineFull(false)
 try{await document.documentElement.requestFullscreen()}catch{inlineFull(true)}
}
document.onfullscreenchange=syncFull
syncFull()
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let frame=0,last=0,inView=true
function wake(){if(!frame&&!document.hidden&&inView)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0
 const dt=clamp((t-last)/16.67,.1,3);last=t
 if(start){
  let x=clamp((t-begin)/(start[8]!==target[8]?1850:900),0,1),k=x*x*x*(10+x*(-15+6*x))
  state=start.map((v,i)=>v+(target[i]-v)*k)
  if(x===1)start=null
 }else{
  if(!drag&&Math.abs(velocity)>.012){target[0]+=velocity*dt;velocity*=Math.pow(.87,dt)}else velocity=0
  state=state.map((v,i)=>v+((target[i]+(hover[i]||0))-v)*(1-Math.pow(drag?.46:.82,dt)))
 }
 if(ready&&!busy)draw(t)
 if(start||velocity||selected===CONNECT||pair.travel>0||(selected===RECORD&&t-begin<1050)||state.some((v,i)=>Math.abs(v-target[i]-(hover[i]||0))>.001))wake()
}
const wide=()=>innerWidth>=900
const ease=v=>{v=clamp(v,0,1);return v*v*v*(10+v*(-15+6*v))}
const pair={travel:0,from:0,since:0,tip:0,exitHalf:0,exitTurn:0}
function transitionPair(next,now){
 if(next===CONNECT&&!partner.children.length){
  // Reuse the assembled exterior and depth passes, never duplicate internal electronics.
  for(const {o,prepass,id} of nodes){
   if(id>1000&&id!==1187&&id!==1191)continue
   if(id===443)pair.tip=-o.geometry.boundingBox.min.x*1000
   for(const mesh of [o,prepass]){
    if(!mesh)continue
    const twin=mesh.clone()
    twin.position.set(0,0,0);twin.visible=true
    partner.add(twin)
   }
  }
 }
 pair.from=pair.travel
 pair.since=now
}
function animatePair(t){
 const connecting=selected===CONNECT,ms=Math.max(0,t-pair.since)
 const v=pair.travel=connecting?pair.from+(1-pair.from)*ease(ms/1320):pair.from*(1-ease(ms/830))
 partner.visible=v>0
 if(!partner.visible){primary.position.x=0;primary.rotation.y=0;return 0}
 // Sweep the second body out from behind the first along a clear arc.
 const angle=v*Math.PI/2
 const reach=pair.tip+11-11*ease((ms-1320)/680)+1.5*ease((ms-2000)/400)
 const exitFraction=v/Math.max(.001,pair.from)
 const half=connecting?reach:pair.tip+11+(pair.exitHalf-pair.tip-11)*exitFraction
 if(connecting)pair.exitHalf=half
 const offset=half*Math.sin(angle)
 primary.position.x=offset
 partner.position.set(-offset,0,-2*half*Math.cos(angle))
 // Turn both beaks inward for contact; keep bases and shells on the same pivot.
 const turn=connecting ? .27*v*(1-ease((ms-1160)/760)):pair.exitTurn*exitFraction
 if(connecting)pair.exitTurn=turn
 primary.rotation.y=turn
 partner.rotation.y=Math.PI-turn-.62*(1-v)
 partner.scale.setScalar(ease(v/.32))
 return v
}
function draw(t=performance.now()){
 const travel=animatePair(t),ms=t-pair.since
 const brightness=selected===RECORD?ease((t-begin-180)/800):
  selected===CONNECT?ease((ms-1910)/170)*(.5+.5*Math.cos(Math.max(0,ms-2080)*Math.PI/1200)):0
 let [az,el,h,x,y,z,lift,inside,open=0]=state
 const a=az*Math.PI/180,e=el*Math.PI/180
 // A longer lens reduces perspective differences across the two bases.
 cam.fov=23-10*travel
 let d=h/2/Math.tan(cam.fov*Math.PI/360)*Math.max(1,1.12/(cam.aspect*(wide()?.75:1)))
 // Keep both silhouettes inside the usable area even on a portrait screen.
 const viewport=cam.aspect*(wide()?.75:1)
 const fitPair=Math.max(1,234/(111*viewport))/Math.max(1,1.12/viewport)
 d*=1+(fitPair-1)*travel
 const ref=catalogue[section],aspect=cam.aspect
 const fit=Math.max(1,ref[7]/ref[3]/aspect*(stage.clientWidth<600?1.11:stage.clientWidth<960?1.14:1.12))
 d=d*(1-open)+open*h/2/Math.tan(cam.fov*Math.PI/360)*fit
 const center=new T.Vector3(x,y,z)
 cam.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(d).add(center)
 // Keep the base above the instructions in shallow landscape embeds.
 const overviewShift=section===0?open*clamp((aspect-1.15)*.21,0,.105):0
 cam.lookAt(center);cam.setViewOffset(canvas.width,canvas.height,wide()?-.125*canvas.width*(1-open):0,canvas.height*(.02+overviewShift),canvas.width,canvas.height)
 bird.position.y=lift
 for(let {o,kind,base,prepass,id} of nodes){
  const external=[441,442,443,444].includes(id),inner=id>1000&&![1187,1191].includes(id)
  let u0=clamp((open-(external?0:.18))/(external?.79:.82),0,1)
  const amount=u0*u0*(3-2*u0)
  const delta=offsets(id,section)
  o.position.set(...delta.map(q=>q*amount))
  o.visible=(!inner||open>.025)&&(!section||belongs(id,section))
  if(prepass)prepass.position.copy(o.position)
  const hot=over>=0?over:pick
  o.material.uniforms.opened.value=amount
  o.material.uniforms.accent.value=selected===EXPLORE&&hot>=0&&entry(id)===hot?1:0

  if(prepass)prepass.visible=o.visible&&inside<.01;let mat=o.material,u=mat.uniforms
  u.inside.value=inside;u.lift.value=lift;u.lightOn.value=brightness*(1-amount)
  const fade=!base&&kind!==5&&inside>.001
  const blended=fade||kind===3||kind===4
  if(mat.transparent!==blended){mat.transparent=blended;mat.depthWrite=!blended;mat.needsUpdate=true}
  u.alpha.value=fade?1-inside*(kind===0?.76:.96):1
  o.renderOrder=kind===3?3:kind===4?1:fade?kind===0?2:1:0
 }
 renderer.render(scene,cam);annotate(open)
}

const compact=()=>innerWidth<=760||matchMedia('(pointer:coarse)').matches
let fast=false,settle
function resize(){
 const caption=$('#caption')
 if(wide()&&caption.parentElement!==$('nav'))buttons[selected].after(caption)
 if(!wide()&&caption.parentElement===$('nav')){$('nav').after(caption);centerTab(buttons[selected])}
 const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight)
 const high=Math.min(Math.max(devicePixelRatio,1.32),compact()?1.6:2,Math.sqrt(3700000/(w*h)))
 const pixel=fast?Math.min(high,compact()?.92:1,Math.sqrt(1380000/(w*h))):high
 renderer.setPixelRatio(pixel);renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix();wake()
}
function moving(){
 if(!fast){fast=true;resize()}
 clearTimeout(settle);settle=setTimeout(()=>{fast=false;resize()},215)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelAnimationFrame(frame);frame=0}
 else wake()
})
new ResizeObserver(resize).observe(stage)
const pointers=new Map(),gap=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function interrupt(){if(start){target=[...state.slice(0,3),...target.slice(3)];start=null}hover=[0,0];wake()}
canvas.onpointerdown=e=>{
 interrupt();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 drag=e;velocity=0;moved=true
}
canvas.onpointermove=e=>{
 if(!drag){
  if(selected!==EXPLORE&&!moved&&!start&&e.pointerType==='mouse'){hover=[(e.offsetX/stage.clientWidth-.5)*8,(e.offsetY/stage.clientHeight-.5)*5];wake()}
  return
 }
 if(!pointers.has(e.pointerId))return
 moving();const prev=pointers.get(e.pointerId),old=pointers.size===2?gap():0
 pointers.set(e.pointerId,e)
 if(old&&!expanded())return
 if(old)target[2]=clamp(target[2]*old/Math.max(1,gap()),34,selected===EXPLORE?370:200)
 else{
  let dx=(prev.x-e.x)*.43
  target[0]+=dx;if(e.pointerType!=='touch'||expanded())target[1]=clamp(target[1]+(e.y-prev.y)*.32,-74,78)
  velocity=clamp(dx*16/Math.max(12,e.timeStamp-prev.timeStamp),-5,5)
 }
 drag=e;wake()
}
canvas.onpointercancel=canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(drag&&e.timeStamp-drag.timeStamp>85)velocity=0
 drag=pointers.values().next().value;wake()
}
canvas.onpointerleave=()=>{hover=[0,0];wake()}
canvas.onwheel=e=>{if(!expanded())return;moving();e.preventDefault();interrupt();target[2]=clamp(target[2]*Math.exp(clamp(e.deltaY,-160,160)*.0014),34,selected===EXPLORE?370:200)}
canvas.ondblclick=()=>select(0)
canvas.onkeydown=e=>{
 if(e.key.startsWith('Arrow')){e.preventDefault();interrupt();target[0]+=e.key==='ArrowLeft'?12:e.key==='ArrowRight'?-12:0;target[1]=clamp(target[1]+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0),-74,78)}
 if(e.key==='Home')select(0)
}
new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting
 if(inView)wake()
}).observe(stage)
resize();initial().catch(fail)
