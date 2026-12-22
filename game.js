'use strict'
const T=THREE,$=s=>document.getElementById(s),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.12,650),renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
const {sin,cos,PI,abs,round,hypot,random}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
scene.background=new T.Color(0xffae92);scene.fog=new T.FogExp2(0xffaf98,.007)
scene.add(new T.HemisphereLight(0xfff4ef,0xe2adfb,1.85))
const sun=new T.DirectionalLight(0xffd6a3,2.1);sun.position.set(-60,42,-45);scene.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(510,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float y=max(0.,d.y);vec3 c=mix(vec3(1.,.69,.59),vec3(1.,.41,.61),smoothstep(.0,.22,y));c=mix(c,vec3(.22,.18,.52),smoothstep(.15,.62,y));float l=distance(d,normalize(vec3(-.31,.155,-1.)));c+=vec3(.32,.24,.02)*exp(-l*6.);if(l<.084&& (y>.14||fract(y*76.)>.18))c=vec3(1.,.95,.61);gl_FragColor=vec4(c,1.);}`}))
scene.add(sky)
const cube=new T.BoxGeometry(),dummy=new T.Object3D(),batches=[[],[]]
function block(x,y,z,w,h,d,color,flat=0,ry=0,rz=0){
 dummy.position.set(x,y,z);dummy.rotation.set(0,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();batches[flat].push([dummy.matrix.clone(),new T.Color(color)])
}
const D=60,B=240,road=n=>round(n/D)*D,edge=n=>abs(n-road(n))
const renderStreet=street()
block(0,-.31,0,502,.6,502,0x343448)
block(-262,-.38,0,24,.5,502,0xffcb88)
for(let i=-B;i<=B;i+=D){
 for(let j=-246;j<250;j+=6){
 for(let s of [-1,1]){
 if(edge(j)>6)block(i+s*7,.016,j,.14,.02,6,0xe9dbd0)
 if(edge(j)>6)block(j,.016,i+s*7,6,.02,.14,0xe9dbd0)
 }
 if(edge(j)>9){block(i,.02,j,.23,.02,3,0xffb848);block(j,.02,i,3,.02,.23,0xffb848)}
 }
}
let seed=817
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const palmLocations=[]
function palm(x,z){palmLocations.push([x,z,6+rnd()*4])}
for(let x=-240;x<=240;x+=60)for(let z=-240;z<=240;z+=60){
 for(let s of [-1,1])for(let k=-5;k<=5;k++){
 block(x+k*1.16,.02,z+s*9,.61,.019,2.2,0xcfc5bc)
 block(x+s*9,.02,z+k*1.16,2.2,.019,.61,0xcfc5bc)
 }
}
for(let j=-240;j<=240;j+=13)palm(-249,j)
const parks=[],colors=[0xed947a,0x8479a5,0xffce9b,0x50618a,0xab7095,0x438b9a]
for(let x=-210;x<=210;x+=60)for(let z=-210;z<=210;z+=60){
 let park=rnd()<.13&&x>-210
 block(x,.045,z,44,.1,44,park?0x548876:0xb29299)
 if(park)parks.push({x,z})
 for(let i of [-1,1])for(let j of [-1,1]){
 let X=x+i*9,Z=z+j*9,h=5+Math.floor(rnd()*(x===-210?4:abs(x)<100?19:9))*3
 if(park){palm(X,Z);continue}
 block(X,h/2,Z,17.8,h,17.8,colors[Math.floor(rnd()*6)])
 block(X,h+.5,Z,13,1,13,0x665776)
 let neon=rnd()<.5?0xff4185:0x49ffed
 if(x===-210&&i===-1&&j===1)shopfront(X-9.24,Z,-1,['COAST','MARINA','PACIFIC','PALMS','OCEAN  7','VISTA','CLUB  86','CORAL'][(z+210)/60])
 for(let y=3;y<h;y+=3){
 let col=rnd()<.12?0xffbc73:0x283859
 block(X,y,Z+j*8.93,16,1.4,.1,col)
 block(X+i*8.93,y,Z,.1,1.4,16,col)
 }
 for(let f of [-1,1]){
 for(let n=-3;n<=3;n++){
 block(X+i*9.18,1.43,Z+f*4.2+n,.09,2.65,.055,0x706074)
 block(X+f*4.2+n,1.43,Z+j*9.18,.055,2.65,.09,0x706074)
 }
 for(let y of [.36,2.28]){
 block(X+i*9.18,y,Z+f*4.2,.09,.08,7.86,0xd4a381)
 block(X+f*4.2,y,Z+j*9.18,7.86,.08,.09,0xd4a381)
 }
 block(X+i*9.18,1.35,Z+f*4.2,.09,.85,1.65,0x936075)
 block(X+i*9.24,1.4,Z+f*4.2,.08,.064,1.24,neon,1)
 block(X+i*9.06,1.41,Z+f*4.2,.15,2.7,7.8,0x29324c)
 block(X+f*4.2,1.41,Z+j*9.06,7.8,2.7,.15,0x29324c)
 block(X+i*9.58,2.91,Z+f*4.2,1.45,.18,8,0x482d57)
 block(X+i*10.32,2.91,Z+f*4.2,.042,.073,8,neon,1)
 }
 for(let n=-6;n<=6;n+=4){
 block(X+n,h/2,Z+j*9,.34,h,.12,0x987f99)
 block(X+i*9,h/2,Z+n,.12,h,.34,0x987f99)
 }
 block(X,3.99,Z+j*9,18,.22,.4,neon,1)
 block(X+i*9,4,Z,.4,.22,18,neon,1)
 }
 palm(x-20,z+13);palm(x+20,z-13)
 for(let s of [-1,1]){
 block(x+20*s,3,z+20*s,.16,6,.16,0x34324b)
 block(x+20*s,6,z+21*s,.35,.23,2.5,0xffe6ab,1)
 }
}
palms(palmLocations)
for(let i=0;i<2;i++){
 let a=batches[i],mesh=new T.InstancedMesh(cube,i?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),a.length)
 mesh.castShadow=!i;mesh.receiveShadow=!i; a.forEach(([mat,col],j)=>{mesh.setMatrixAt(j,mat);mesh.setColorAt(j,col)});scene.add(mesh)
}
const mats=new Map()
function part(parent,color,x,y,z,w,h,d,flat=false){
 const k=color+'-'+flat
 if(!mats.has(k))mats.set(k,flat?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
 let o=new T.Mesh(cube,mats.get(k));o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o
}
function group(){let o=new T.Group();scene.add(o);return o}
const cars=[],cops=[],black=0x131426
function car(x,z,a,col,type=0,police=false){
 let o=group(),light=sportsCar(o,col,type,police)
 let r={o,x,z,a,type,light,ai:false,speed:8+rnd()*7}
 cars.push(r);return r
}
let ride=car(-237,34,0,0x00cebd),player={x:ride.x,z:ride.z,a:0},man=group()
part(man,0xf34c70,0,1,0,.61,.76,.36);part(man,0xa95e43,0,1.61,0,.4,.45,.4);part(man,black,0,1.84,-.06,.49,.18,.59)
let legs=[-1,1].map(s=>{part(man,0xb36950,s*.39,.99,0,.16,.68,.2);return part(man,black,s*.16,.42,0,.24,.84,.28)})
for(let i=0;i<46;i++){
 let a=(i%4)*PI/2,r=(Math.floor(rnd()*9)-4)*60+3*(i%4<2?1:-1),q=rnd()*440-220
 let v=car(i%2?q:r,i%2?r:q,a,[0xffa423,0xf73962,0xe5ebfe,0x6555ff,0x282437][i%5],i%2);v.ai=true
}
const walkers=[]
for(let i=0;i<68;i++){
 let o=group(),x=(Math.floor(rnd()*8)-4)*60+10,z=rnd()*460-230
 part(o,colors[i%6],0,1,0,.52,.7,.33);part(o,0xc68462,0,1.55,0,.38,.4,.38)
 for(let s of [-1,1])part(o,black,s*.14,.4,0,.2,.8,.26)
 o.position.set(x,0,z);walkers.push(o)
}
let db={money:500,level:0,wins:0,chips:[],best:0},canSave=true
try{Object.assign(db,JSON.parse(localStorage.sunsetRun||'{}'))}catch{canSave=false}
function save(){try{localStorage.sunsetRun=JSON.stringify(db)}catch{canSave=false;note('浏览器未允许保存进度')}}
let time=0,until=0,job=null,heat=0,escape=0,caught=0,v=0,hp=100,nitro=100,closeView=false,hit=0,keys=new Set(),audio,osc,gain
function note(s){$('msg').textContent=s;until=time+3}
const chips=[]
for(let i=0;i<24;i++){
 let x=(i%8-4)*60,z=(Math.floor(i/8)*3-4)*60+15+round(rnd()*30),o=group()
 part(o,0xff4195,0,0,0,1.3,1.3,.35,true).rotation.z=.785
 o.position.set(x,1,z);o.visible=!db.chips.includes(i);chips.push({x,z,o})
}
let marker=group()
let ring=new T.Mesh(new T.TorusGeometry(5,.22,8,48),new T.MeshBasicMaterial({color:0xffe854}))
ring.rotation.x=PI/2;marker.add(ring)
let beam=part(marker,0xffde3e,0,16,0,2,32,2,true)
beam.material.transparent=true;beam.material.opacity=.38
const phone=$('phone'),titles=['沿海快车','街头计时赛','金库脱身','地下速递'],desc=['接客后平稳送达，碰撞扣小费','限时穿过 7 个检查点','取货触发三星追捕，甩开警察再交货','连续送达 4 站，每站增加时间'],pay=[650,1500,2200,1200]
function point(prev,low=110,high=520){
 for(let i=0;i<100;i++){
 let p={x:(Math.floor(random()*9)-4)*60,z:(Math.floor(random()*9)-4)*60}
 if(dist(p,prev)>low&&dist(p,prev)<high)return p
 }return {x:0,z:0}
}
function start(k){
 let path=[],q=player
 for(let i=0;i<[2,7,2,4][k];i++){q=point(q,95,k===1?195:k===3?255:460);path.push(q)}
 job={k,path,n:0,t:[95,82,150,36][k],bonus:300}
 phone.close();note('已接单 · 跟随黄色箭头')
}
function menu(){
 keys.clear();if(gain)gain.gain.value=0
 $('balance').textContent='$'+db.money
 $('jobs').innerHTML=job?'<button id="cancel">'+titles[job.k]+' · 放弃当前委托</button>':titles.map((s,i)=>
  `<button style="--tone:${['#56ffdf','#ffda76','#ff83ad','#bba6ff'][i]}"><b>$${pay[i].toLocaleString()}</b><kbd>${i+1}</kbd> ${s}<small>${desc[i]}</small></button>`).join('')
 Array.from($('jobs').children).forEach((b,i)=>b.onclick=()=>{if(job){job=null;menu()}else start(i)})
 let cost=(db.level+1)*750
 $('shop').innerHTML='<button id="tune">车队动力 Lv.'+db.level+(db.level===5?' 已满级':'　升级 $'+cost)+'</button><button id="fix">维修 $150</button>'
 $('records').textContent='完成 '+db.wins+' 单　芯片 '+db.chips.length+'/24　极速 '+db.best+' km/h'+(canSave?'':'　无法存档')
 $('tune').disabled=db.level===5||db.money<cost
 $('tune').onclick=()=>{db.level++;db.money-=cost;save();menu()}
 $('fix').disabled=hp>=100||db.money<150
 $('fix').onclick=()=>{db.money-=150;hp=100;save();menu()}
 if(!phone.open)phone.showModal()
}
$('back').onclick=()=>phone.close()
$('sound').onclick=()=>{
 if(!audio){audio=new AudioContext();osc=audio.createOscillator();gain=audio.createGain();gain.gain.value=0;osc.type='triangle';osc.connect(gain).connect(audio.destination);osc.start()}
 else if(audio.state==='running'){audio.suspend();$('sound').textContent='开启引擎声';return}else audio.resume()
 $('sound').textContent='关闭引擎声'
}
function wanted(n){heat=Math.max(heat,n);escape=0}
function clearPolice(){heat=escape=caught=0;for(let r of cops){scene.remove(r.o);cars.splice(cars.indexOf(r),1)}cops.length=0}
function reset(){player.x=road(player.x);player.z=road(player.z);v=0}
function bust(){
 note(hp<=0?'车辆报废 · 救援费 $250':'被捕 · 罚款 $250');db.money=Math.max(0,db.money-250);save();clearPolice();job=null;hp=100;reset()
}
function enter(){
 if(ride){
 for(let a of [player.a,player.a+PI]){
 let p={x:player.x+2.5*cos(a),z:player.z+2.5*sin(a)}
 if(!blocked(p,.4)){Object.assign(player,p);ride=null;v=0;return}
 }return note('车门被挡住了')
 }
 let r=cars.filter(r=>!r.light).sort((a,b)=>dist(a,player)-dist(b,player))[0]
 if(dist(r,player)>6)return note('靠近车辆再按 F')
 if(r.ai){wanted(2);note('夺车成功 · 甩掉巡警！');r.ai=false}
 ride=r;Object.assign(player,{x:r.x,z:r.z,a:r.a});v=0
}
onkeydown=e=>{
 let k=e.code
 if(k==='Tab'||k==='KeyM'){e.preventDefault();if(!e.repeat)phone.open?phone.close():menu();return}
 if(phone.open){if(!job&&/^Digit[1-4]$/.test(k))start(+k.slice(-1)-1);return}
 keys.add(k);if(e.repeat)return
 if(k==='KeyF'){if(ride&&abs(v)>6)note('先减速停车再下车');else enter()}
 if(k==='KeyC')closeView=!closeView
 if(k==='KeyR'){if(abs(v)>3)note('减速后才能救援');else{reset();if(heat)escape=0}}
 if(k==='Escape'){e.preventDefault();menu()}
}
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();if(gain)gain.gain.value=0;save()};onpagehide=save
function blocked(p,r){
 if(abs(p.x)>249-r||abs(p.z)>249-r)return true
 return edge(p.x)<=(12-r)||edge(p.z)<=(12-r)?false:!parks.some(q=>abs(p.x-q.x)<29&&abs(p.z-q.z)<29)
}
function drive(dt){
 let f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),shift=keys.has('ShiftLeft')||keys.has('ShiftRight'),brake=keys.has('Space')
 let boost=ride&&shift&&nitro>1&&f>0
 if(ride){
 let max=(ride.type?31:38)+db.level*3
 nitro=clamp(nitro+dt*(boost?-27:7),0,100)
 v+=dt*f*(boost?38:f*v<0?35:14+db.level*2)
 v*=Math.exp(-dt*(brake?2.6:!f?.85:.17))
 v=clamp(v,-14,max+20)
 if(!boost&&v>max)v=Math.max(max,v-dt*29)
 player.a+=s*dt*(brake?3:1.95)*clamp(v/4,-1,1)
 }else{v=f*(shift?10:5);player.a+=s*dt*2.8}
 let x=player.x,z=player.z
 player.x+=sin(player.a)*v*dt;player.z-=cos(player.a)*v*dt
 if(blocked(player,ride?1.6:.4)){player.x=x;player.z=z;crash();v*=-.28}
 if(ride){Object.assign(ride,player);db.best=Math.max(db.best,round(abs(v)*3.6))}
 if(gain){gain.gain.value=ride?.055:0;osc.frequency.value=45+abs(v)*3}
}
function crash(){
 if(!ride||time<hit||abs(v)<6)return
 hp-=Math.min(22,abs(v)*.46);hit=time+.65
 if(job?.k===0&&job.n)job.bonus=Math.max(0,job.bonus-100)
}
function pursuit(dt){
 while(cops.length<heat){
 let q=point(player,65,135),r=car(q.x,q.z,0,0xf0f2ff,1,true);cops.push(r)
 }
 let nearest=Infinity
 for(let r of cops){
 let d=dist(r,player);nearest=Math.min(d,nearest)
 let tx=player.x,tz=player.z
 if(d>14){
 if(edge(r.x)>1){tz=road(r.z);tx=road(player.x);if(abs(tx-r.x)<1)tx=road(r.x)}
 else if(edge(r.z)>1){tx=road(r.x);tz=road(player.z)}
 else if(abs(tx-r.x)>abs(tz-r.z)){tz=road(r.z);tx=road(tx)}else{tx=road(r.x);tz=road(tz)}
 }
 r.a=Math.atan2(tx-r.x,r.z-tz)
 let step=Math.min(hypot(tx-r.x,tz-r.z),dt*(19+heat*2),Math.max(0,d-3))
 let q={x:r.x+sin(r.a)*step,z:r.z-cos(r.a)*step}
 if(!blocked(q,1))Object.assign(r,q)
 r.light.material.color.set(sin(time*17)>0?0xff1547:0x166aff)
 }
 if(heat){
 caught=nearest<7&&abs(v)<5?caught+dt:0
 escape=nearest>53?escape+dt:0
 if(escape>7){clearPolice();note('成功逃脱！')}
 }
}
function traffic(dt){
 for(let r of cars){
 if(r.ai){
 r.x+=sin(r.a)*dt*r.speed;r.z-=cos(r.a)*dt*r.speed
 if(abs(r.x)>246)r.x*=-.999
 if(abs(r.z)>246)r.z*=-.999
 }
 if(r!==ride&&ride&&dist(r,player)<3.45&&abs(v)>5&&time>hit){
 crash();v*=-.33;if(!r.light)wanted(1)
 }
 for(const wheel of r.o.userData.wheels)wheel.rotation.x-=dt*(r===ride?v:r.ai?r.speed:r.light?19:0)/.4
 r.o.visible=dist(r,player)<134;r.o.position.set(r.x,0,r.z);r.o.rotation.y=-r.a
 }
 for(let [i,o] of walkers.entries()){o.position.z+=dt*(i%2?1.4:-1.4);if(abs(o.position.z)>244)o.position.z*=-.999;o.position.y=.06+sin(time*8+i)*.055}
 man.visible=!ride;man.position.set(player.x,.1,player.z);man.rotation.y=-player.a
 legs[0].rotation.x=sin(time*11)*v*.07;legs[1].rotation.x=-legs[0].rotation.x
}
function mission(dt){
 for(let [i,q] of chips.entries()){
 if(!q.o.visible)continue
 q.o.rotation.y=time*2
 if(dist(q,player)<3.6){db.chips.push(i);q.o.visible=false;db.money+=250;note('收藏芯片 +$250　'+db.chips.length+'/24');save()}
 }
 if(!job)return
 let j=job
 j.t-=dt
 if(j.t<=0){job=null;note('超时 · 打开手机重新接单');return}
 if(!ride||dist(player,j.path[j.n])>6)return
 if(j.k===0&&abs(v)>4)return
 if(j.k===2&&j.n===1&&heat)return
 j.n++
 if(j.n===j.path.length){
 let reward=pay[j.k]+(j.k===0?j.bonus:0);db.money+=reward;db.wins++;job=null;note('委托完成　+$'+reward);save()
 }else if(j.k===2){wanted(3);note('警报响起 · 甩掉追兵再交货')}
 else if(j.k===3){j.t+=20;note('已送达 · +20 秒')}
 else if(j.k===0)note('乘客上车 · 平稳驾驶保留小费')
}
const m=$('radar').getContext('2d')
m.scale(2,2)
function hud(){
 let q=job?.path[job.n],a=player.a
 marker.visible=!!q
 if(q)marker.position.set(q.x,.3,q.z)
 m.fillStyle='#191934';m.fillRect(0,0,188,188);m.save();m.translate(94,94);m.rotate(-a)
 m.scale(.7,.7);m.translate(-player.x,-player.z)
 m.fillStyle='#1b647b';m.fillRect(-500,-500,250,1000)
 m.fillStyle='#686381'
 for(let i=-240;i<=240;i+=60){m.fillRect(i-7,-248,14,496);m.fillRect(-248,i-7,496,14)}
 m.fillStyle='#b69676';m.fillRect(-250,-248,5,496)
 m.fillStyle='#36575b';for(const p of parks)m.fillRect(p.x-21,p.z-21,42,42)
 m.strokeStyle='#faf2ff47';m.lineWidth=1;m.beginPath()
 for(let i=-240;i<=240;i+=60){m.moveTo(i,-248);m.lineTo(i,248);m.moveTo(-248,i);m.lineTo(248,i)}m.stroke()
 $('north').style.left=50-44*sin(a)+'%';$('north').style.top=50-44*cos(a)+'%'
 function dot(p,color,size){m.fillStyle=color;m.beginPath();m.arc(p.x,p.z,size,0,2*PI);m.fill()}
 chips.filter(p=>p.o.visible).forEach(p=>dot(p,'#ff559d',4))
 cops.forEach(p=>dot(p,'#ff362b',6))
 if(q){let k=Math.min(1,119/dist(player,q));dot({x:player.x+(q.x-player.x)*k,z:player.z+(q.z-player.z)*k},'#ffdc45',8)}
 m.restore();m.fillStyle='#58ffe4';m.beginPath();m.moveTo(94,81);m.lineTo(85,103);m.lineTo(94,99);m.lineTo(103,103);m.closePath();m.strokeStyle='#15152b';m.lineWidth=3;m.stroke();m.fill()
 $('cash').textContent=db.money.toLocaleString()
 $('stars').textContent=heat?'★'.repeat(heat)+'☆'.repeat(3-heat):''
 $('rank').textContent=heat?(caught?'即将被捕 '+Math.ceil(4-caught)+'s':escape?'脱身倒计时 '+Math.ceil(7-escape)+'s':'拉开 53 米并保持 7 秒'):'芯片 '+db.chips.length+' / 24'
 $('model').textContent=ride?(ride.type?'巡游 GT':'疾风 R')+'　Lv.'+db.level:'步行'
 const speed=round(abs(v)*3.6)
 $('v').textContent=speed
 $('arc').style.strokeDasharray=Math.min(69.44,1+speed/260*68.44)+' 100'
 const meter=(label,value,color)=>`<div class="meter">${label}<i style="--value:${clamp(value,0,100)}%;--color:${color}"></i></div>`
 $('bars').innerHTML=ride?meter('车况',hp,hp<30?'#ff5061':'#ff92b6')+meter('氮气',nitro,'#56ffdf'):''
 $('task').innerHTML=job?'<b>'+titles[job.k]+'　'+(job.n+1)+' / '+job.path.length+'</b>　'+Math.ceil(job.t)+' 秒<br>'+(!ride?'先找辆车':job.k===0?job.n?'停车送客 · 小费 $'+job.bonus:'停车接客':job.k===2?job.n?heat?'逃脱通缉':'前往交货':'前往取货':'通过检查点'):'<b>自由漫游</b>　按 Tab 接任务'
 $('tip').innerHTML=q?'<span style="color:#ffe053"><b style="display:inline-block;color:inherit;transform:rotate('+(Math.atan2(q.x-player.x,player.z-q.z)-a)+'rad)">⬆</b>　'+round(dist(player,q))+' m</span>':''
 if(time>until)$('msg').textContent=''
}
let orbit=0,dragging=false,last=0,refresh=0
const screenView=renderer.domElement
screenView.onpointerdown=e=>{screenView.setPointerCapture(e.pointerId);dragging=true}
screenView.onlostpointercapture=()=>dragging=false
screenView.onpointermove=e=>{if(dragging)orbit-=e.movementX*.009}
function frame(ms){
 requestAnimationFrame(frame)
 let dt=Math.min((ms-last)/1000,.05);last=ms
 if(phone.open)return
 time+=dt;drive(dt);pursuit(dt);traffic(dt);if(caught>4||hp<=0)bust();mission(dt)
 if(!dragging)orbit*=Math.exp(-dt*6)
 let {x,z}=player,a=player.a+orbit,d=closeView?3.4:ride?7.65:5
 while(d>1&&blocked({x:x-sin(a)*d,z:z+cos(a)*d},.25))d-=.4
 cam.position.set(x-sin(a)*d,closeView?2.3:ride?3.55:3,z+cos(a)*d)
 cam.lookAt(x+sin(a)*5,1.25,z-cos(a)*5);sky.position.copy(cam.position)
 if(time>=refresh){hud();refresh=time+.08}
 renderStreet(player,time);renderer.render(scene,cam)
}
note('欢迎来到落日湾　·　按 W 出发')
requestAnimationFrame(frame)
