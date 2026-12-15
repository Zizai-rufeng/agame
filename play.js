const choices=Array.from(document.querySelectorAll('#items button')),jumpButton=document.querySelector('#jump'),soundButton=document.querySelector('#sound');
let selected=0,muted=false,audio,master,hiss;
const seconds=()=>performance.now()*.001;
let shots=[],marks=[],jumpAt=-50,heapAt=-50,holding=null,holdJob,view=null,fxTime=0,landing=false,emerged=false;
let heapItem=2,holdButton=null;
const dropTime=1.15;
function enableAudio(){
 if(muted)return;
 try{
 if(!audio){
 const Engine=window.AudioContext||window.webkitAudioContext;
 if(!Engine)return;
 audio=new Engine();
 master=audio.createGain();master.gain.value=.46;
 const comp=audio.createDynamicsCompressor();master.connect(comp);comp.connect(audio.destination);
 hiss=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
 const a=hiss.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function sound(name){
 if(!audio||muted||!master)return;
 const t=audio.currentTime;
 function note(type,at,dur,vol,...freq){
  const osc=audio.createOscillator(),g=audio.createGain(),start=t+at;
  osc.type=type;osc.frequency.setValueAtTime(freq[0],start);
  for(let i=1;i<freq.length;i++)osc.frequency.exponentialRampToValueAtTime(freq[i],start+dur*i/(freq.length-1));
  g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.007);
  g.gain.exponentialRampToValueAtTime(.0001,start+dur);
  osc.connect(g);g.connect(master);osc.start(start);osc.stop(start+dur+.01)
 }
 function noise(at,dur,hz,vol,end){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain(),start=t+at;
  src.buffer=hiss;filter.type='bandpass';filter.Q.value=.82;
  filter.frequency.setValueAtTime(hz,start);filter.frequency.exponentialRampToValueAtTime(end||hz,start+dur);
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(vol,start+.01);g.gain.exponentialRampToValueAtTime(.0001,start+dur);
  src.connect(filter);filter.connect(g);g.connect(master);src.start(start,Math.random()*.2,dur)
 }
 if(name==='throw')noise(0,.26,550,.19,3400);
 if(name===0){
  noise(0,.32,1250,.93,240);note('sine',0,.24,.82,220,72,46);
  for(let i=0;i<7;i++)note('sine',.016+i*.022,.114,.34,320+rand(i)*570,100+55*i,75)
 }else if(name===1){
  for(let i=0;i<6;i++)noise(i*.013,.064,6700-i*380,.94,1820);
  note('triangle',.045,.38,.52,500,132,76);
  note('sine',.106,.29,.34,190,510,110);note('sine',.23,.24,.28,286,602,280)
 }else if(name===3){
  noise(0,.32,395,.93,125);note('triangle',0,.39,.72,139,47,83,39);
  for(let i=0;i<5;i++)note('sine',i*.044,.14,.42,139-i*9,50,90);
 }else if(name===2){
  noise(0,.19,4300,.83,960);noise(.048,.126,2300,.6,670);
  note('square',0,.135,.24,620,465,302);note('square',.074,.25,.23,286,140,72)
 }else if(name==='jump'){
  note('triangle',0,.17,.36,230,90);
  note('sine',.08,.58,.76,124,642,282,508,324,430);
  note('sine',.154,.32,.25,250,910,620)
 }else if(name==='bounce'){
  note('sine',0,.49,.93,274,75,201,103,158,128);
  note('triangle',.11,.37,.39,140,377,200,285);
  note('sine',.265,.25,.26,180,362,237)
 }else if(name==='drop'){
  note('sine',0,dropTime+.03,.24,1510,1230,865,472,188,60);
  noise(.31,.6,2400,.22,560);noise(.83,.37,1450,.44,330);
  note('sine',dropTime,.72,.95,182,54,42,39);
  noise(dropTime,.43,710,.98,116);
  note('triangle',dropTime+.08,.37,.42,198,69,138,57);
  for(let i=0;i<5;i++)note('sine',dropTime+i*.032,.22,.34,152+rand(i)*188,65,93,44);
 }else if(name==='shower'){
  for(let i=0;i<14;i++){
   noise(i*.073,.13,heapItem===1?4900:1060,.52,heapItem===1?1760:290);
   note(heapItem===1?'triangle':'sine',i*.073,.19,.25,heapItem===1?683:302,112+rand(i)*90,95)
  }
  note('sine',.92,.43,.6,196,48,110)
 }else if(name==='rain'){
  for(let i=0;i<15;i++)noise(i*.069,.225,1230+rand(i)*4800,.46,435);
  note('triangle',.82,.47,.6,228,58,40);note('sine',1.03,.35,.38,444,211,180)
 }else if(name==='release'){
  for(let i=0;i<8;i++)noise(i*.044,.28,1720+i*360,.41,580);
  note('sine',.03,.48,.49,210,357,940)
 }else if(name==='select')note('sine',0,.128,.22,520,875)
}
soundButton.onclick=()=>{
 muted=!muted;
 if(master)master.gain.value=muted?0:.46;
 soundButton.setAttribute('aria-pressed',String(muted));label(soundButton,muted?'开启声音':'静音');
 if(!muted){enableAudio();sound('select')}
};
function selectItem(i){
 selected=i;choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
choices.forEach((b,i)=>{b.onclick=()=>{selectItem(i);enableAudio();if(!buried())sound('select')}});
function leap(){
 if(buried()||seconds()-jumpAt<.86)return;
 if(clock-patAt<1.15){patAt=-30}
 enableAudio();jumpAt=seconds();landing=false;sound('jump');
 jumpButton.classList.remove('boing');void jumpButton.offsetWidth;jumpButton.classList.add('boing');
}
jumpButton.onclick=leap;
function jumpMotion(t){
 const elapsed=t-jumpAt;
 let height=0,squash=0;
 if(elapsed>=0&&elapsed<.14)squash=-.145*sin(pi*elapsed/.14);
 else if(elapsed>=.14&&elapsed<.74){
  let f=(elapsed-.14)/.60;
  height=.695*4*f*(1-f);squash=.102*sin(tau*f)*Math.exp(-f*2);
 }else if(elapsed>=.74&&elapsed<1.46){
  let a=elapsed-.74;
  squash=-.232*sin(30*a)*Math.exp(-a*6.6);
  height=.07*Math.max(0,-sin(30*a))*Math.exp(-a*4);
 }
 if(!landing&&elapsed>=.74){landing=true;if(elapsed<1.04)sound('bounce')}
 return {height,squash}
}
// A tap is unprojected using the depth and body part at the actual visible pixel.
function locate(x,y){
 if(!view||!W)return null;
 let u=(x-view.x)/view.w*W,v=(y-view.y)/view.h*H;
 if(u<0||v<0||u>=W||v>=H)return null;
 let k=Math.floor(v)*W+Math.floor(u),id=parts[k];if(!id)return null;
 let dep=depth[k]-9,ratio=(cam.D-dep)/(cam.D*scale);
 let dx=(u-W/2)*ratio,dy=(H/2-v)*ratio,d=dep*cam.ct-dy*cam.st;
 const p=[dx*cam.ca+d*cam.sa,dy*cam.ct+dep*cam.st+1.66,d*cam.ca-dx*cam.sa];
 let bone=bones[id],ax=sub(bone.tip,bone.origin),len=Math.hypot(...ax),diff=sub(p,bone.origin);
 let weight=len?clamp((ax[0]*diff[0]+ax[1]*diff[1]+ax[2]*diff[2])/(len*len),0,1):0;
 return {id,weight,off:sub(p,between(bone.origin,bone.tip,weight)),angle:cam.a}
}
function anchor(target){
 let b=bones[target.id];return project(...add(between(b.origin,b.tip,target.weight),target.off))
}
function toScreen(p){return [view.x+view.w*p[0]/W,view.y+view.h*p[1]/H]}
function launch(target){
 if(!target||buried())return;
 enableAudio();sound('throw');
 const rect=choices[selected].getBoundingClientRect();
 shots.push({item:selected,target,x:rect.left+rect.width/2,y:rect.top+rect.height/2,start:seconds()});
 if(shots.length>16)shots.shift()
}
function impact(shot,now){
 const {item,target}=shot;sound(item);
 marks.push({item,target,start:now,seed:Math.random()*55});
 if(marks.length>26)marks.shift()
}
function splatImage(item){
 const c=document.createElement('canvas');c.width=c.height=192;
 const g=c.getContext('2d');g.translate(96,96);g.lineJoin='round';
 const red=item===0;
 function splash(n,r,offset,fill,edge,width){
  g.beginPath();
  for(let i=0;i<n;i++){
   let a=i*tau/n,b=(i+.5)*tau/n,k=r*(.77+.26*rand(i+8));
   let x=k*cos(a),y=k*sin(a)+offset;
   if(i===0)g.moveTo(x,y);
   let h=r*(1.10+rand(i+21)*.84),end=(i+1)*tau/n,e=r*(.77+.26*rand((i+1)%n+8));
   g.bezierCurveTo(cos(b-.19)*h,sin(b-.19)*h+offset,cos(b+.19)*h,sin(b+.19)*h+offset,e*cos(end),e*sin(end)+offset)
  }
  g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=width;g.stroke()
 }
 function dot(x,y,w,h,c,turn=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,turn,0,tau);g.fill()}
 if(item===3){
  splash(10,52,2,'#905132','#492821',5);
  dot(5,10,41,31,'#6e351e');dot(-3,0,39,28,'#aa5f33');dot(-15,-13,15,6,'#db9360',-.4);
  dot(14,8,5,6,'#773820');dot(23,-9,3,4,'#8e4323');
  return new Uint8Array(g.getImageData(0,0,192,192).data.buffer)
 }
 splash(8,53,3,red?'#ee2415':'#fffde9',red?'#a91820':'#edbf77',4.8);
 if(red){
  dot(-1,-1,43,39,'#ff4824');
  for(let i=0;i<8;i++)dot(30*cos(i*.8),29*sin(i*.8),3,7,'#ffb545',i*.8);
  dot(-17,-24,13,5,'#ffb582',-.45);dot(-34,-12,4,4,'#ffd394')
 }else{
  dot(3,5,36,34,'#ec8610');dot(2,0,34,32,'#ffcb17');dot(-10,-13,11,6,'#fff699',-.56);
 }
 return new Uint8Array(g.getImageData(0,0,192,192).data.buffer)
}
const splashes=[splatImage(0),splatImage(1),null,splatImage(3)];
function blendPixel(i,alpha,r,g,b){
 let j=i*4,arr=out.data;
 arr[j]=mix(arr[j],r,alpha);arr[j+1]=mix(arr[j+1],g,alpha);arr[j+2]=mix(arr[j+2],b,alpha)
}
function coat(now){
 let flash=[0,0];
 for(const mark of marks){
  const age=now-mark.start,q=mark.target,person=+(q.id>=16);
  if(mark.item===2){flash[person]=Math.max(flash[person],.78*clamp((.35-age)/.22,0,1));continue}
  const facing=clamp((cos(cam.a-q.angle)+.015)*3.6,0,1);if(!facing)continue;
  let [x,y,z]=anchor(q),fade=clamp((3.48-age)/.48,0,1)*facing;
  const grow=1-.55*Math.exp(-age*25)*cos(age*31),radius=scale*(person?.355:.375)*grow*cam.D/(cam.D+9-z);
  const img=splashes[mark.item];
  for(let v=Math.max(0,Math.floor(y-radius));v<Math.min(H,y+radius*1.45);v++){
   let fy=(v-y)/radius;
   for(let u=Math.max(0,Math.floor(x-radius));u<Math.min(W,x+radius);u++){
    let i=v*W+u;
    if(!parts[i]||+(parts[i]>=16)!==person||Math.abs(depth[i]-z)>.35)continue;
    let fx=(u-x)/radius,dx=Math.floor(96*(1+fx)),dy=Math.floor(96*(1+fy));
    if(dx<0||dx>=192)continue;
    let j=(dy*192+dx)*4;
    if(dy>=0&&dy<192&&img[j+3])blendPixel(i,fade*img[j+3]/255,img[j],img[j+1],img[j+2]);
    else if(fy>.24&&Math.abs(fx)<.5){
     const n=Math.round(fx*2.7),u0=n*.365-.05;
     const tip=.44+Math.min(1,age*.84)*(.82-.26*Math.abs(n)+.1*n);
     const dx=fx-u0,w0=.041+.02*Math.exp(-((fy-tip)**2)*80);
     if(dx*dx+Math.max(0,fy-tip)**2>w0*w0)continue;
     if(mark.item===3)blendPixel(i,fade,125,63,37);else if(mark.item)blendPixel(i,fade,255,236,163);else blendPixel(i,fade,231,39,27)
    }
   }
  }
 }
 if(flash[0]||flash[1])for(let i=0;i<parts.length;i++)if(parts[i]){
 let a=flash[+(parts[i]>=16)];if(a)blendPixel(i,a,255,19,25)
 }
}
function flying(now){
 for(let shot of shots){
  let p=clamp((now-shot.start)/.37,0,1),[tx,ty]=toScreen(anchor(shot.target));
  const at=t=>[mix(shot.x,tx,t),mix(shot.y,ty,t)-4*t*(1-t)*Math.min(.23*sh,160)];
  let [x,y]=at(p),r=clamp(view.w*.062,32,67)*(1+.4*sin(p*pi));
  line([at(Math.max(0,p-.16)),at(Math.max(0,p-.08)),[x,y]],'#fff9ddaa',r*.23);
  props.throwOne(shot.item,p,x,y,r)
 }
 for(let mark of marks){
  const t=now-mark.start,[x,y]=toScreen(anchor(mark.target)),item=mark.item;
  const size=clamp(view.w/4.8,80,250);
  if(t<.47){
   let f=t/.47;ctx.globalAlpha=1-f*f;
   for(let j=0;j<12;j++){
    let a=tau*j/12+mark.seed,dx=cos(a),dy=sin(a),d=size*(.12+f*(.3+rand(j+mark.seed)*.59)),r=size*(1-f)*(.019+.035*rand(j));
    local(x+d*dx,y+d*dy+f*f*size*.6,1,()=>{
     ctx.rotate(a);
     if(item===2)path([[0,-r],[5*r,0],[0,r]],j%2?'#fff9d2':'#ffde1c','#482a27',1);
     else oval(0,0,r*1.45,r,item===3?'#8a4d2c':item?(j%2?'#fffce1':'#ffcc1a'):'#ff3822',item===3?'#522819':item?'#df9933':'#bf241e',1)
    })
   }
   ctx.globalAlpha=1;
  }
  if((item===1||item===3)&&t<3.46&&cos(cam.a-mark.target.angle)>.18){
   ctx.globalAlpha=clamp((3.46-t)*2.2,0,1);
   for(let j=-1;j<=1;j++){
    const f=(t*1.2+(j+1)*.32)%1;
    let pts=[];for(let k=0;k<=12;k++)pts.push([x+size*(.137*j+.029*sin(k*.56+t*8)),y-size*(.15+f*.34+k*.018)]);
    ctx.save();ctx.globalAlpha*=sin(f*pi)*.91;line(pts,'#396639',size*.047);line(pts,item===3?'#cda958':'#c4f137',size*.023);ctx.restore()
   }
   ctx.globalAlpha=1;
  }
  if(item===2&&t<.72){
   ctx.save();ctx.globalAlpha=clamp((.73-t)*3.8,0,1);
   ctx.translate(x+size*.22,Math.max(52,y-size*(.22+.55*t)));ctx.rotate(-.14);
   ctx.font='italic 1000 '+clamp(size*.35,32,67)+'px system-ui';ctx.textAlign='center';
   ctx.lineWidth=7;ctx.strokeStyle='#302034';ctx.strokeText('−1',0,0);
   ctx.lineWidth=3;ctx.strokeStyle='#fff6db';ctx.strokeText('−1',0,0);ctx.fillStyle='#fa2e2c';ctx.fillText('−1',0,0);ctx.restore()
  }
 }
}
function buried(){return seconds()-heapAt<7.18}
function stopHold(){
 clearTimeout(holdJob);holding=null;
 if(holdButton)holdButton.classList.remove('holding');holdButton=null
}
function startHold(id,pt,btn=choices[selected]){
 if(buried())return;
 stopHold();holding=id;holdButton=btn;btn.classList.add('holding');
 holdJob=setTimeout(()=>{
  if(holding!==id)return;
  if(pt)pt.cancelled=true;
  heapItem=choices.indexOf(btn);stopHold();selectItem(heapItem);patAt=-30;shots=[];marks=[];jumpAt=-50;landing=true;
  heapAt=seconds();emerged=false;enableAudio();sound(heapItem===2?'rain':heapItem===3?'drop':'shower');jumpButton.disabled=true;
 },600)
}
choices.forEach((btn,index)=>{
 btn.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  selectItem(index);enableAudio();btn.setPointerCapture(e.pointerId);startHold(e.pointerId,null,btn)
 });
 btn.addEventListener('pointermove',e=>{
  if(e.pointerId!==holding)return;
  let r=btn.getBoundingClientRect();
  if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-12||e.clientY>r.bottom+12)stopHold()
 });
 btn.addEventListener('keydown',e=>{
  if(!e.repeat&&(e.key===' '||e.key==='Enter')){selectItem(index);enableAudio();startHold('key',null,btn)}
 });
 for(let event of ['pointerup','pointercancel','lostpointercapture','keyup','blur']){
  btn.addEventListener(event,()=>{if(holdButton===btn)stopHold()})
 }
 btn.oncontextmenu=e=>e.preventDefault();
});
window.addEventListener('blur',()=>{stopHold();fingers.clear()});
world.oncontextmenu=e=>e.preventDefault();

function drawHeap(t){
 const release=clamp((t-6.15)/.91,0,1);
 const s=Math.min(sh*.168,sw*.228)*clamp(zoom,.72,1.65),cx=sw/2,foot=sh/2+1.65*s,high=s*3.88;
 const shake=t>5.79&&t<6.21?sin(t*61)*s*.039:0;
 props.heap(heapItem,t,cx+shake,s,release);
 const showAt=heapItem===3?dropTime+.25:1.07;
 if(t>showAt&&t<6.32){
  const a=t-showAt;
  const font=clamp(Math.min(sw*.052,sh*.044),16,30),w=font*8.15,h=font*2.45;
  const y=clamp(foot-high-h*.83+sin(a*3)*4,Math.max(h*.67+8,sw<600&&sh>sw?102:0),sh*.36);
  local(cx+shake,y,Math.min(1.1,clamp(a/.18,0,1)*(1+.175*sin(a*18)*Math.exp(-a*4)))*clamp((6.32-t)/.23,0,1),()=>{
   const drawBubble=(dy,color)=>{
    const r=h*.43;
    ctx.beginPath();ctx.moveTo(-w/2+r,-h/2+dy);
    ctx.arcTo(w/2,-h/2+dy,w/2,h/2+dy,r);ctx.arcTo(w/2,h/2+dy,0,h/2+dy,r);
    ctx.lineTo(w*.12,h/2+dy);ctx.quadraticCurveTo(w*.09,h*.71+dy,-w*.028,h*.81+dy);
    ctx.lineTo(0,h/2+dy);
    ctx.arcTo(-w/2,h/2+dy,-w/2,dy,r);ctx.arcTo(-w/2,-h/2+dy,0,-h/2+dy,r);
    ctx.closePath();fill(color);stroke('#242238',3)
   };
   drawBubble(4,'#242238');drawBubble(0,'#fffef6');
   ctx.font='900 '+font+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#242238';
   ctx.fillText(['要变番茄酱了！','这蛋放了多久？','作业太多了…','臭晕了…'][heapItem],0,1,w*.88)
  })
 }
}
function updateActions(now){
 let heap=now-heapAt;
 if(heap>=6.15&&!emerged){
  emerged=true;jumpAt=heapAt+6.15;landing=false;
  if(heap<6.6){if(heapItem===2)sound('release');else sound(heapItem);sound('jump')}
 }
 if(heap>=7.18&&jumpButton.disabled)jumpButton.disabled=false;
 let had=shots.length||marks.length;
 shots=shots.filter(s=>{if(now-s.start<.37)return true;impact(s,now);return false});
 marks=marks.filter(m=>now-m.start<(m.item===2?.74:3.48));
 if(had||heap<7.22||now-jumpAt<1.55||fxTime-jumpAt<1.55||fxTime-heapAt<7.22)dirty=true;
 fxTime=now
}

let patAt=-30,patPoint,patSide=-1,patNext=4.3;
function patMotion(t){
 const a=t-patAt;
 if(a<0||a>=1.1)return {move:0};
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const move=smooth(a/.415)*(1-smooth((a-.68)/.42));
 const strike=smooth((a-.415)/.135)*(1-smooth((a-.567)/.152));
 return {side:patSide,move,strike}
}
function updatePat(){
 if(clock>=patNext&&fxTime-jumpAt>1.28&&!buried()){
  patAt=clock;patSide=cam&&cam.sa>0?1:-1;patNext=clock+7.3+rand(clock)*3.75
 }
}
function drawPat(){
 const age=clock-patAt-.55;
 if(age<0||age>1.18||!patPoint||buried())return;
 const [x,y]=toScreen(project(...patPoint));
 if(age<.26){
  const r=clamp(view.w*.062,27,64);
  ctx.save();ctx.globalAlpha=1-age/.26;
  for(let i=0;i<7;i++){
   const a=i*tau/7+.19,d=r*(.5+age*1.96);
   local(x+d*cos(a),y+d*sin(a),1,()=>{
    ctx.rotate(a);path([[0,-r*.085],[r*.61,0],[0,r*.085]],'#ffe536','#663120',1.5)
   })
  }ctx.restore()
 }
 const head=toScreen(anchor({id:17,weight:0,off:[0,.18,0]}));
 const size=clamp(view.w*.138,85,138),side=head[0]>sw-size*1.42?-1:1;
 const bx=clamp(head[0]+size*side*.986,60,sw-60),by=clamp(head[1]-.33*size,88,sh-90);
 local(bx,by,(size/120)*Math.min(1,age*16,(1.18-age)*5)*(1+sin(age*18)*.22*Math.exp(-age*6)),()=>{
  ctx.rotate(-.095*side);
  ctx.save();ctx.scale(side,1);
  for(let y of [4,0]){
   ctx.save();ctx.translate(0,y);ctx.beginPath();ctx.moveTo(-42,23);
   ctx.quadraticCurveTo(-46,33,-62,42);ctx.quadraticCurveTo(-38,40,-24,33);
   ctx.bezierCurveTo(74,51,82,-39,4,-39);ctx.bezierCurveTo(-55,-41,-71,-3,-42,23);
   fill(y?'#242238':'#fffdf2');stroke('#242238',3.6);ctx.restore()
  }ctx.restore();
  ctx.font='900 37px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#242238';ctx.fillText('驾！',7,-1)
 })
}
