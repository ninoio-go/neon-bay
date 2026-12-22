// Geometry and procedural surfaces for Sunset Run
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function place(root,geo,mat,x=0,y=0,z=0){
 const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);root.add(mesh);return mesh
}
function ground(mat,x,y,z,w,d){
 const mesh=place(scene,new T.PlaneGeometry(w,d),mat,x,y,z)
 mesh.rotation.x=-PI/2;mesh.receiveShadow=true;return mesh
}
function street(){
 const asphalt=texture(512,512,(ctx,w,h)=>{
 let data=ctx.createImageData(w,h)
 for(let i=0;i<data.data.length;i+=4){
 let n=Math.random()*30|0;data.data.set([42+n,39+n,54+n,255],i)
 }
 ctx.putImageData(data,0,0)
 for(let i=0;i<500;i++){
 ctx.fillStyle='rgba(12,9,29,.06)';ctx.fillRect(Math.random()*512,Math.random()*512,Math.random()*5,Math.random()*14)
 }
 })
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(54,54)
 ground(new T.MeshLambertMaterial({map:asphalt}),0,0,0,502,502)
 const sea=new T.ShaderMaterial({uniforms:{clock:{value:0}},vertexShader:`
 varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
 fragmentShader:`uniform float clock;varying vec3 pos;
 void main(){
 vec3 v=normalize(pos-cameraPosition);
 float r=sin(pos.z*5.+sin(pos.x*.7+clock)*2.+clock)+sin(pos.x*1.2+pos.z*12.-clock*1.7);
 float glint=pow(max(0.,dot(normalize(v.xz),normalize(vec2(-.31,-1.)))),36.);
 vec3 water=mix(vec3(.10,.48,.61),vec3(.97,.57,.59),exp(v.y*14.));
 water+=r*.036+vec3(1.,.68,.26)*glint*smoothstep(.25,1.6,r);
 gl_FragColor=vec4(water,1.);}`})
 ground(sea,0,-.44,0,1200,1200)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:220})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.00015
 scene.add(sun.target)
 return (p,t)=>{
 sea.uniforms.clock.value=t
 const x=round(p.x/3)*3,z=round(p.z/3)*3
 sun.position.set(x-42,49,z-78);sun.target.position.set(x,0,z)
 }
}
function palms(points){
 // A shared tapered trunk and arching fronds split into individual leaflets.
 const verts=[],cols=[]
 function tri(a,b,c,tint){verts.push(...a,...b,...c);let col=new T.Color(tint);for(let i=0;i<3;i++)cols.push(col.r,col.g,col.b)}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function trunk(i,j){
 let r=.23-.105*i/30+(i%2)*.022
 return [r*cos(j*PI/5)+.68*(i/30)**2,i*8/30,r*sin(j*PI/5)]
 }
 for(let i=0;i<30;i++)for(let j=0;j<10;j++)quad(trunk(i,j),trunk(i+1,j),trunk(i+1,j+1),trunk(i,j+1),i%2?0x724544:0x91594b)
 for(let i=0;i<17;i++){
 const a=i*2.4,len=4.2-i*.109,up=.9+i*.14
 function leaf(t,w,drop=0){return [.68+cos(a)*len*t-sin(a)*w,8+up*t-2.6*t*t-drop,sin(a)*len*t+cos(a)*w]}
 for(let j=0;j<14;j++){
 let t=j/14,b=t+.077,w=.63*sin(PI*(.04+t*.94))**.65
 for(let s of [-1,1]){
 let col=[0x154940,0x227255,0x0f594a,0x469152][(i+j%2+(s+1))%4]
 quad(leaf(t,0),leaf(b,0),leaf(b+.082,w*.84*s,w*.7),leaf(t+.105,w*s,w*.64),col)
 }
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 let obj=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),points.length)
 points.forEach(([x,z,h],i)=>{dummy.position.set(x,0,z);dummy.rotation.set(0,i*2.4,0);dummy.scale.setScalar(h/8);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)})
 obj.castShadow=true;scene.add(obj)
}
function shopfront(x,z,s,name){
 let t=texture(768,192,(ctx,w,h)=>{
 ctx.fillStyle='#211e38';ctx.fillRect(0,0,w,h)
 ctx.textAlign='center';ctx.font='italic 900 90px sans-serif'
 ctx.strokeStyle=ctx.shadowColor=ctx.fillStyle=s>0?'#ff679c':'#68ffe6';ctx.shadowBlur=17;ctx.lineWidth=5
 ctx.strokeRect(9,9,w-18,h-18);ctx.fillText(name,w/2,128)
 })
 let sign=place(scene,new T.PlaneGeometry(7,1.75),new T.MeshBasicMaterial({map:t}),x,5.25,z)
 sign.rotation.y=s*PI/2
}
// Cross sections run from the front bumper to the rear lip.
function loft(rows,profile){
 const v=[],idx=[],n=profile.length
 rows.forEach(([z,w,y,h],i)=>profile.forEach(([a,b],j)=>{
 v.push(a*w,y+b*h,z)
 if(i){let l=(i-1)*n+j,r=(i-1)*n+(j+1)%n;idx.push(l,r,l+n,r,r+n,l+n)}
 }))
 for(let j=1;j<n-1;j++){let k=v.length/3-n;idx.push(0,j+1,j,k,k+j,k+j+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function enamel(color,glass=false){
 const m=new T.MeshPhongMaterial({color,shininess:85,specular:0xffdbb2,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 vec3 skyColor=mix(vec3(.05,.032,.09),vec3(1.,.43,.29),smoothstep(.01,.09,reflected.y));
 skyColor=mix(skyColor,vec3(.19,.12,.38),smoothstep(.08,.6,reflected.y));
 outgoingLight=mix(outgoingLight,skyColor,${glass?'.52':'.12'}+.46*f);
 #include <opaque_fragment>`)
 };m.customProgramCacheKey=()=>glass?'windows':'paint';return m
}
const paintCache=new Map()
function sportsCar(root,col,type,police){
 if(!paintCache.size){
 const profile=[[-1,.22],[-.95,.04],[-.75,0],[.75,0],[.95,.04],[1,.22],[1,.73],[.95,.94],[.8,1],[0,.98],[-.8,1],[-.95,.94],[-1,.73]]
 const hull=loft([[-2.36,.82,.29,.38],[-2.23,1,.21,.57],[-1.75,1.065,.2,.73],[-1.3,1.06,.2,.76],[-.67,1,.21,.68],[.5,1.01,.21,.7],[1.35,1.107,.2,.83],[1.95,1.08,.21,.78],[2.27,1,.27,.69],[2.32,.94,.34,.56]],profile)
 const glass=loft([[-1.32,.85,.82,.065],[-.57,.77,.84,.52],[-.3,.77,.86,.58],[.53,.78,.86,.58],[1.57,.94,.87,.12]],profile)
 const plate=texture(320,90,(c,w,h)=>{c.fillStyle='#ffedc0';c.fillRect(0,0,w,h);c.fillStyle='#24203c';c.font='bold 71px monospace';c.fillText('BAY  07',10,69)})
 const shadow=texture(128,128,c=>{let gr=c.createRadialGradient(64,64,16,64,64,64);gr.addColorStop(0,'#0e0819fa');gr.addColorStop(.65,'#0e0819a0');gr.addColorStop(1,'#0e081900');c.fillStyle=gr;c.fillRect(0,0,128,128)})
 paintCache.set('base',{hull,glass,window:enamel(0x0b1022,true),plate:new T.MeshBasicMaterial({map:plate}),shadow:new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),rim:new T.CylinderGeometry(.265,.265,.37,24),rubber:new T.CylinderGeometry(.397,.397,.36,32),pipe:new T.CylinderGeometry(.092,.092,.15,16),metal:new T.MeshPhongMaterial({color:0xafb9cd}),dark:new T.MeshPhongMaterial({color:0x10101a})})
 }
 root.userData.wheels=[]
 const b=paintCache.get('base')
 if(!paintCache.has(col))paintCache.set(col,enamel(col))
 let paint=paintCache.get(col)
 place(root,b.hull,paint).castShadow=true
 place(root,b.glass,b.window).scale.y=1+type*.08
 const box=(c,x,y,z,w,h,d,lit=false)=>part(root,c,x,y,z,w,h,d,lit)
 let roof=box(col,0,1.43+type*.11,.11,1.43,.059,.93);roof.material=paint;roof.castShadow=true
 if(!type)for(let i=0;i<6;i++)box(0x29223c,0,1.419-i*.058,.67+i*.126,1.34+i*.04,.014,.028)
 box(black,0,.715,2.326,1.9,.25,.046)
 box(black,0,.363,2.31,1.86,.24,.09)
 box(black,0,.43,-2.333,1.64,.25,.075)
 box(0xff1648,0,.77,2.36,1.78,.039,.018,true)
 box(0xf8ddba,0,.694,2.36,.117,.044,.021,true)
 place(root,new T.PlaneGeometry(.52,.15),b.plate,0,.494,2.366)
 place(root,new T.PlaneGeometry(3.6,6.8),b.shadow,0,.047,0).rotation.x=-PI/2
 for(let s of [-1,1]){
 box(col,s*.832,1.16,1.008,.084,.086,1.2).rotation.x=.417
 box(col,s*.79,1.134,-.87,.067,.075,1.11).rotation.x=-.56
 box(black,s*.845,1.16,.255,.07,.54,.1).rotation.z=s*.26
 box(black,s*1,.251,0,.108,.135,2.09)
 box(black,s*1.04,1,-.725,.3,.08,.115)
 box(col,s*1.17,1.052,-.73,.28,.145,.21)
 box(black,s*1.17,1.05,-.62,.235,.1,.018)
 box(0xfffcdb,s*.68,.656,-2.365,.402,.069,.057,true)
 box(0xff1341,s*.702,.685,2.36,.42,.048,.024,true)
 box(0xff4460,s*.90,.727,2.36,.047,.125,.02,true)
 for(let j of [-1,1]){
 place(root,b.pipe,b.metal,s*(.697+j*.102),.354,2.365).rotation.x=PI/2
 let hole=place(root,b.pipe,b.dark,s*(.697+j*.102),.354,2.371);hole.rotation.x=PI/2;hole.scale.set(.76,1,.76)
 let x=s*(j===1?.95:.91),z=j*1.48
 place(root,b.rubber,b.dark,x,.403,z).rotation.z=PI/2
 place(root,b.rim,b.metal,x,.403,z).rotation.z=PI/2
 place(root,b.rim,b.dark,x+s*.013,.403,z).scale.set(.87,1,.87)
 let hub=root.children.at(-1);hub.rotation.z=PI/2
 const wheel=new T.Group();root.add(wheel);wheel.position.set(x+s*.208,.403,z);root.userData.wheels.push(wheel)
 for(let k=0;k<5;k++)part(wheel,0xb1bad2,0,0,0,.02,.44,.031).rotation.x=k*PI/5
 }
 if(!type)box(black,s*.68,1.051,2,.07,.243,.136)
 }
 for(let i=-2;i<=2;i++)box(black,i*.181,.298,2.34,.039,.165,.207)
 if(!type){box(black,0,1.18,2.034,2.13,.068,.298);box(col,0,1.207,2.15,2.14,.034,.079)}
 return police?box(0xff1644,0,1.66,0,1.5,.176,.38,true):null
}
