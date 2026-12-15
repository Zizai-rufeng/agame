const initial=-.615,toggle=document.querySelector('#toggle'),reset=document.querySelector('#reset'),full=document.querySelector('#full'),guide=document.querySelector('.guide');
let angle=initial,zoom=1,clock=.17,playing=true,dirty=true,prev=0,detail=912,lag=0,resetting=false,immersive=false;
function resize(){
 sw=innerWidth;sh=innerHeight;dpr=Math.min(devicePixelRatio||1,2,2100/Math.max(sw,sh));
 world.width=sw*dpr;world.height=sh*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.lineCap='round';ctx.lineJoin='round';dirty=true
}
function render(){
 const unitSize=Math.min(sh*.153,sw*.225,sw<=1100&&sh>620||sh>=sw?Math.max(43,(sh*.5-(sw<375&&document.documentElement.classList.contains("upma")?269:206))/1.98):Infinity)*zoom,D=9.4,f=D*unitSize,tilt=Math.atan(sh*.171/f);
 cam={a:angle,sa:sin(angle),ca:cos(angle),D,f,st:sin(tilt),ct:cos(tilt),horizon:sh*.329};
 guide.style.display=zoom>1.1?'none':'';sky(clock);track(clock);
 const heap=fxTime-heapAt;
 if(heap>=1.12&&heap<6.15){drawHeap(heap);return}
 const jump=jumpMotion(fxTime);
 let dimension=unitSize*4.8;
 let shadows=model(clock,cam,clamp(Math.round(dimension*dpr/24)*24,400,detail));
 let w=dimension*(1-jump.squash*.54),h=dimension*(1+jump.squash);
 view={w,h,x:(sw-w)*.5,y:(sh-h)*.5-unitSize*(jump.height+1.65*jump.squash)};
 ctx.save();ctx.globalAlpha=1-jump.height*.8;effects(clock,shadows);ctx.restore();
 coat(fxTime);lc.putImageData(out,0,0);

 if(heapItem===3&&heap>=0&&heap<dropTime){
  // Compress both figures toward the ground as the falling mass passes over them.
  const pressure=clamp((heap/dropTime-.58)/.42,0,1)**2;
  const compression=pressure*h*.92;
  ctx.drawImage(layer,view.x,view.y+.856*compression,w,h-compression)
 }else if(heap<1.12||heap>=6.15)ctx.drawImage(layer,view.x,view.y,w,h);
 drawPat();flying(fxTime);
 if(heap<7.18)drawHeap(heap);
}
function frame(now){
 let dt=clamp((now-prev)*.001,0,.1);prev=now;
 if(exam.frame(dt)){requestAnimationFrame(frame);return}
 updateActions(seconds());
 if(playing&&fxTime-heapAt>=6.85){
  lag=clamp(lag+(dt>.041?1:-.4),0,16);
  if(lag>=16&&detail>624){detail-=96;lag=0}
  clock+=dt;updatePat();dirty=true
 }
 if(resetting){
 const f=1-Math.exp(-dt*14);
 angle=mix(angle,initial,f);zoom=mix(zoom,1,f);dirty=true;
 if(Math.abs(angle-initial)+Math.abs(zoom-1)<.002){angle=initial;zoom=1;resetting=false}
 }
 if(dirty){render();dirty=false}
 requestAnimationFrame(frame)
}
function adjust(ratio){
 zoom=clamp(zoom*ratio,.64,2.25);dirty=true;resetting=false
}
const fingers=new Map();
const span=()=>{
 let [a,b]=fingers.values();return Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))
}
world.addEventListener('pointerdown',e=>{if(exam.pointer(e))return;
 if(e.pointerType==='mouse'&&e.button!==0)return;

 enableAudio();resetting=false;world.setPointerCapture(e.pointerId);
 const target=locate(e.clientX,e.clientY);
 const point={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,target,cancelled:false,drag:false};
 fingers.set(e.pointerId,point);
 if(fingers.size>1){stopHold();for(let finger of fingers.values())finger.cancelled=true}
 else if(target)startHold(e.pointerId,point);
 guide.style.opacity='0'
});
world.addEventListener('pointermove',e=>{if(exam.pointer(e))return;
 if(!fingers.has(e.pointerId))return;
 let pt=fingers.get(e.pointerId),dist=fingers.size===2?span():0;
 if(fingers.size===1&&!pt.drag){
  if(Math.hypot(e.clientX-pt.sx,e.clientY-pt.sy)<7)return;
  pt.cancelled=true;pt.drag=true;stopHold();
 }
 if(fingers.size===1)angle-=(e.clientX-pt.x)*tau/Math.min(sw*1.45,sh*1.3);
 pt.x=e.clientX;pt.y=e.clientY;
 if(dist)adjust(span()/dist);
 dirty=true
});
for(let type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,e=>{if(exam.pointer(e))return;
 const pt=fingers.get(e.pointerId);
 if(holding===e.pointerId)stopHold();
 if(pt&&!pt.cancelled&&type==='pointerup'&&Math.hypot(e.clientX-pt.sx,e.clientY-pt.sy)<9)launch(pt.target);
 fingers.delete(e.pointerId);
 for(let p of fingers.values()){p.drag=true;p.cancelled=true}
 if(!fingers.size)guide.style.opacity=''
});
world.addEventListener('wheel',e=>{if(exam.busy)return;e.preventDefault();adjust(Math.exp(-e.deltaY*(e.deltaMode?.028:.00078)))},{passive:false});
function label(button,title){button.setAttribute('aria-label',title);button.title=title}
toggle.onclick=()=>{
 if(exam.busy){exam.pause();return} playing=!playing;exam.syncAudio();toggle.classList.toggle('stopped',!playing);label(toggle,playing?'暂停':'继续')
};
reset.onclick=()=>{
 angle=initial+Math.atan2(sin(angle-initial),cos(angle-initial));resetting=true
};
world.ondblclick=e=>{if(exam.busy)return;if(!locate(e.clientX,e.clientY)&&!buried())reset.click()};
function updateFull(){
 let active=!!(document.fullscreenElement||document.webkitFullscreenElement||immersive);
 document.body.classList.toggle('isfull',active);label(full,active?'退出全屏':'全屏');resize()
}
full.onclick=async()=>{
 try{
 if(immersive)immersive=false;
 else if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
 else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
 else immersive=true
 }catch{immersive=true}
 document.querySelector('.logo').style.visibility=immersive?'hidden':'';
 guide.style.visibility=immersive?'hidden':'';updateFull()
};
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('webkitfullscreenchange',updateFull);
window.addEventListener('keydown',e=>{if(exam.key(e))return;
 if(e.target.tagName==='BUTTON'&&e.code==='Space')return;
 switch(e.key){
 case ' ':toggle.click();break;
 case 'j':case 'J':leap();break;
 case '1':case '2':case '3':case '4':choices[Number(e.key)-1].click();break;
 case 'ArrowLeft':angle+=.12;dirty=true;resetting=false;break;
 case 'ArrowRight':angle-=.12;dirty=true;resetting=false;break;
 case '+':case '=':adjust(1.11);break;
 case '-':adjust(.9);break;
 case '0':reset.click();break;
 case 'Escape':if(immersive)full.click();break;
 default:return
 }
 e.preventDefault()
});
document.addEventListener('pointerdown',enableAudio,{passive:true});
window.addEventListener('resize',resize);resize();
ctx.fillStyle='#8ddafe';ctx.fillRect(0,0,sw,sh);
soundButton.addEventListener("click",exam.syncAudio);Promise.all([loadHeads(),art.load()]).then(()=>{exam.ready();requestAnimationFrame(frame)})
