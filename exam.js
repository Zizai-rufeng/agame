const $=id=>document.getElementById(id);
let duckPose=0;
const exam=(()=>{
 const music=$('music'),veil=$('veil'),c=ctx;
 const ranks=[[0,'未来可寄','#cdc1d7'],[494,'一段之星','#a2ea76'],[594,'特控之星','#7edaef'],[620,'211之星','#deb4ff'],[640,'985之星','#ffb14c'],[660,'浙大之星','#ffdb39'],[700,'清北之星','#ff8256'],[720,'义中传奇','#ffadea'],[750,'天选之子','#fff69b']];
 const rank=score=>ranks.reduce((i,row,j)=>score>=row[0]?j:i,0);
 const good=[['蒙对了！',5],['书写加分！',2],['灵光一现！',3],['改卷放水！',4],['考运爆棚！',5]];
 const bad=[['计算错了！',-2],['审题错了！',-5],['考试生病！',-10],['赋分爆雷！',-5],['作文乱改！',-5],['洛必达倒扣！',-3]];
 const life=document.querySelectorAll('.lives b');
 const signs=['point','good','bad','road','air'];
 const read=(k,d='')=>{try{return localStorage.getItem(k)||d}catch{return d}};
 function save(k,v){try{localStorage.setItem(k,String(v))}catch{}}
 const buzz=$('buzz');
 const canBuzz=typeof navigator.vibrate==='function';
 $('buzzSetting').hidden=!canBuzz;
 buzz.checked=canBuzz&&read('hitVibration','1')==='1';
 buzz.onchange=()=>save('hitVibration',Number(buzz.checked));
 function impactFeedback(hits){
  if(!canBuzz||!buzz.checked||document.hidden)return;
  try{navigator.vibrate(hits===1?70:[85,65,110])}catch{}
 }
 function bag(values){
  let cards=[];
  return ()=>{
   if(!cards.length)cards=values.slice();
   return cards.splice(Math.floor(Math.random()*cards.length),1)[0]
  }
 }
 const drawGood=bag(good),drawBad=bag(bad),drawBadge=bag(['good','good','bad']);
 let state='lobby',paused=false,r,gesture,menuBeat=0,nextBeat=0,theme;
 function piano(t,midi,length,gain){
  let tone=audio.createOscillator(),amp=audio.createGain();
  tone.frequency.value=440*2**((midi-69)/12);
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+.019);
  amp.gain.exponentialRampToValueAtTime(.0001,t+length);
  tone.connect(amp);amp.connect(theme);tone.start(t);tone.stop(t+length+.01)
 }
 function menuMusic(){
  if(!audio||audio.state!=='running'||muted||!playing)return;
  if(!theme){theme=audio.createGain();theme.connect(master)}
  let now=audio.currentTime;
  if(nextBeat<now)nextBeat=now+.04;
  const tune=[76,79,81,0,79,76,74,72,74,76,79,0,76,0,72,0,69,72,76,79,81,0,79,76,74,71,72,0,0,67,71,74];
  while(nextBeat<now+.14){
   const beat=menuBeat++%32;
   if(beat%4===0)piano(nextBeat,[48,52,53,55,45,53,50,55][beat/4],1.1,.11);
   if(tune[beat])piano(nextBeat,tune[beat],.58,.076);
   if(beat%4===2)piano(nextBeat,beat<16?64:60,.38,.034);
   nextBeat+=.263
  }
 }
 function syncAudio(){
  if(theme)theme.gain.value=state==='lobby'&&playing?1:0;
  music.muted=muted;
  if(state==='lobby'||state==='result'||paused||document.hidden){music.pause();return}
  music.play().catch(()=>{})
 }
 document.addEventListener('pointerdown',()=>{if(state!=='lobby'&&music.paused)syncAudio()},{passive:true});
 function menu(name){
  veil.hidden=!name;
  for(let panel of veil.children)panel.hidden=panel.id!==name;
  veil.scrollTop=0
 }
 function ready(){
  const samples=[['加分标记','捡到一个，总分 +1。'],['金色校徽 · 技能点','随机加 2～5 分。'],['发霉校徽 · 霉运点','随机扣 2～10 分。'],['地面路障','左右变道，或跳过去。'],['空中路障','下滑俯身，或左右变道。']];
  samples.forEach(([name,hint],i)=>{
   const row=document.createElement('div');row.className='sample';
   row.innerHTML='<canvas></canvas><div>'+name+'<small>'+hint+'</small></div>';
   $('samples').append(row);art.sample(row.firstChild,signs[i],i)
  });
  $('effects').innerHTML=[good,bad].map((list,i)=>'<h3>'+(i?'发霉校徽':'金色校徽')+'</h3><article>'+list.map(([event,n])=>'<span>'+event+'<b>'+(n>0?'+':'')+n+'</b></span>').join('')+'</article>').join('');
  $('skip').checked=read('skipRules')==='1';$('start').disabled=false;
 }
 function enter(){
  enableAudio();fingers.clear();stopHold();resetting=false;gesture=null;
  shots=[];marks=[];jumpAt=heapAt=patAt=-50;emerged=landing=true;
  state='rules';paused=false;playing=true;toggle.classList.remove('stopped');label(toggle,'暂停');
  music.currentTime=0;syncAudio();
  if($('skip').checked)begin();else menu('rules')
 }
 function begin(){
  save('skipRules',+$('skip').checked);menu(null);state='intro';paused=false;syncAudio();
  document.body.classList.add('busy');$('hud').hidden=false;
  r={age:0,time:0,meters:0,score:0,hits:0,plus:0,minus:0,goal:0,x:0,leap:-5,slide:-5,crash:-5,
     rows:[],next:25,nextBonus:5.5,nextPoint:3.7,safe:0,serial:0,notice:null,banner:null,from:angle,startZoom:zoom,finish:0,lock:false};
  if(world.dataset.lobby===undefined)world.dataset.lobby=world.getAttribute('aria-label');
  world.setAttribute('aria-label','左右变道，上滑或轻点跳跃，下滑俯身。方向键或 WASD 也可操作。');
  world.focus({preventScroll:true});status()
 }
 function home(){
  state='lobby';paused=false;syncAudio();if(world.dataset.lobby)world.setAttribute('aria-label',world.dataset.lobby);menu(null);gesture=null;duckPose=0;
  document.body.classList.remove('busy');$('hud').hidden=true;
  playing=true;angle=initial;zoom=1;clock=.17;patNext=4.3;patAt=-40;dirty=true;guide.style.opacity='';
  toggle.classList.remove('stopped');label(toggle,'暂停')
 }
 function pause(){
  if(!['intro','run'].includes(state))return;
  paused=!paused;gesture=null;$('volume').textContent=muted?'开启声音':'静音';menu(paused?'pauseMenu':null);syncAudio();prev=performance.now()
 }
 $('tutorial').onclick=()=>{menu('warmup');$('tryIt').focus({preventScroll:true})};
 $('tryIt').onclick=()=>menu(null);
 $('start').onclick=enter;$('go').onclick=begin;$('again').onclick=()=>{music.currentTime=0;begin()};
 $('details').onclick=()=>menu('deck');$('ok').onclick=()=>menu('rules');
 for(let b of document.querySelectorAll('.home,.close'))b.onclick=home;
 $('resume').onclick=pause;
 $('volume').onclick=()=>{soundButton.click();$('volume').textContent=muted?'开启声音':'静音'};

 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!paused)pause();
  syncAudio()
 });
 function action(which){
  if(paused||state!=='run')return;
  if(which===1||which===-1)r.goal=clamp(r.goal+which,-1,1);
  if(which==='up'&&r.time-r.leap>.45){r.slide=-4;r.leap=r.time;sound('jump')}
  if(which==='down'){r.leap=-5;r.slide=r.time;sound('throw')}
 }
 function pointer(e){
  if(state==='lobby')return false;
  if(e.type==='pointerdown'){
   world.setPointerCapture(e.pointerId);gesture={x:e.clientX,y:e.clientY,id:e.pointerId};
  }else if(gesture&&gesture.id===e.pointerId){
   let x=e.clientX-gesture.x,y=e.clientY-gesture.y;
   if(e.type==='pointercancel'||e.type==='lostpointercapture')gesture=null;
   else if(Math.hypot(x,y)>Math.min(28,sw*.055)){
    action(Math.abs(x)>Math.abs(y)?Math.sign(x):y>0?'down':'up');gesture=null
   }else if(e.type==='pointerup'){action('up');gesture=null}
  }
  return true
 }
 function key(e){
  if(state==='lobby'&&!veil.hidden){if(e.key==='Escape')menu(null);return true}
  if(state==='lobby')return false;
  if(e.key==='Escape'&&state==='rules')home();
  if(state==='rules'||state==='result'||e.target.tagName==='BUTTON'&&e.key==='Enter')return true;
  let choice={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:'up',w:'up',' ':'up',arrowdown:'down',s:'down'}[e.key.toLowerCase()];
  if(choice){e.preventDefault();if(!e.repeat)action(choice)}
  else if(e.key==='Escape'||e.key.toLowerCase()==='p')pause();
  return true
 }
 const speed=time=>17+19*(1-Math.exp(-time/47));
 const difficulty=time=>1-Math.exp(-time/39);
 function generate(){
  while(r.next<r.meters+90){
   const at=r.time+(r.next-r.meters)/speed(r.time),level=difficulty(at);
   const row={pos:r.next,things:[]},i=r.serial++;
   const add=(kind,x)=>row.things.push({kind,x,person:Math.random()<.5?1:0});
   const pick=a=>a[Math.floor(Math.random()*a.length)];
   const lanes=[-1,0,1],prev=r.safe;
   // A change of at most one lane always reaches the next opening.
   let options=lanes.filter(x=>Math.abs(x-prev)<=1&&x!==prev);
   const safe=r.safe=pick(options);
   const type=i===0?'road':i===1?'air':Math.random()<.48?'air':'road';
   const roll=Math.random(),reward=at>=r.nextBonus?'badge':at>=r.nextPoint?'point':null;
   if(!reward&&i>1&&roll<.15+level*.26){
    // All lanes require the same jump or slide. Alternate close follow-ups.
    const wall=r.lastWall===type?(type==='air'?'road':'air'):type;
    lanes.forEach(x=>add(wall,x));r.lastWall=wall;r.safe=prev
   }else{
    r.lastWall=null;
    add(type,prev);
    if(i>0&&(i===1||Math.random()<.68+.31*level)){
     add(Math.random()<.67?(type==='air'?'road':'air'):type,lanes.find(x=>x!==prev&&x!==safe))
    }
    if(reward==='badge'){
     add(drawBadge(),safe);r.nextBonus=at+8+Math.random()*6
    }else if(reward){
     add('point',safe);r.nextPoint=at+3.2+Math.random()*3+level*2
    }
   }
   r.rows.push(row);
   const gap=i===0?1.26:1.02-.47*Math.sqrt(level)+Math.random()*.105;
   r.next+=speed(at)*gap
  }
 }
 function status(){
  let score=Math.floor(r.score),idx=rank(score),[lo,name,col]=ranks[idx],next=ranks[idx+1];
  if(score===r.shown&&r.shownHits===r.hits)return;
  r.shown=score;r.shownHits=r.hits;
  life.forEach((el,j)=>el.classList.toggle('lost',j<r.hits));
  $('total').textContent=score;$('rank').textContent=name;$('rank').style.background=col;
  $('distance').textContent=next?'距'+next[1]+'还差 '+(next[0]-score)+' 分':'满分达成！';
  const bar=document.querySelector('.meter i');bar.style.width=(next?100*(score-lo)/(next[0]-lo):100)+'%';bar.style.background=col
 }
 function change(n){
  let old=rank(r.score);r.score=clamp(r.score+n,0,750);
  if(r.score>=690)r.lock=true;
  if(rank(r.score)>old&&r.score>=594)r.banner={at:r.time,title:ranks[rank(r.score)][1]};
  if(rank(r.score)<old)r.banner=null
 }
 function collide(row){
  const hit=row.things.find(o=>Math.abs(o.x-r.x)<=.5);
  if(!hit)return;
  const type=hit.kind;
  if(type==='air'||type==='road'){
   if(type==='air'?duckPose>.38:jumpHeight()>.28)return;
   r.hits++;impactFeedback(r.hits);r.crash=r.time;sound(2);r.banner=null;
   if(r.hits===1){change(-20);r.notice={at:r.time,s:'首考失利！',n:-20}}
   else{state='finish';r.notice={at:r.time,s:'高考结束！',n:0}}
  }else{
   if(jumpHeight()>.56)return;
   hit.taken=true;
   if(type==='point'){change(1);sound('select');r.pick=r.time;return}
   let [s,n]=type==='good'?drawGood():drawBad();
   if(n>0)r.plus++;else r.minus++;
   change(n);sound(n>0?'bounce':2);r.notice={at:r.time,s,n,type}
  }
 }
 function jumpHeight(){return Math.sin(pi*clamp((r.time-r.leap)/.54,0,1))}
 // Tie pace to the current score so a penalty never triggers a timer-based slowdown.
 function naturalRate(score){
  if(score<=500)return 50;
  if(score<600)return 3.92+46.08*((600-score)/100)**1.5;
  const ease=(start,end,fast,slow)=>{
   const u=clamp((score-start)/(end-start),0,1);
   return fast+(slow-fast)*u*u*(3-2*u)
  };
  if(score<616)return ease(600,606,3.92,.96);
  if(score<636)return ease(616,624,.96,.50);
  if(score<656)return ease(636,644,.50,.28);
  return ease(656,664,.28,.13)
 }
 function run(dt){
  r.time+=dt;r.meters+=speed(r.time)*dt;
  r.x+=clamp(r.goal-r.x,-dt*9.8,dt*9.8);
  duckPose=clamp(Math.min((r.time-r.slide)*12,(.55-r.time+r.slide)*13),0,1);
  if(!r.lock)change(Math.min(naturalRate(r.score)*dt,690-r.score));
  generate();
  for(const row of r.rows)if(!row.done&&row.pos<=r.meters){row.done=true;collide(row)}
  r.rows=r.rows.filter(row=>row.pos>r.meters-3);
  if(r.score>=750)state='finish';
  status()
 }
 function result(){
  state='result';syncAudio();let score=Math.floor(r.score),idx=rank(score);
  let previous=Number(read('examBest','0')),best=Math.max(score,previous);
  save('examBest',best);
  $('reason').textContent=score===750?'满分交卷！':score>previous?'新纪录！':'考试结束';
  $('final').textContent=score+' 分';$('honor').textContent=ranks[idx][1];$('honor').style.background=ranks[idx][2];
  $('stats').innerHTML=[['历史最高',best+' 分'],['坚持时间',Math.floor(r.time/60)+' 分 '+Math.floor(r.time%60)+' 秒'],['金色校徽',r.plus+' 枚'],['霉运点',r.minus+' 枚']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
  $('review').textContent=score===750?'天选之子！':score>=700?'这一分，没白捡！':'再拿 '+(ranks[idx+1][0]-score)+' 分就是'+ranks[idx+1][1]+'！';
  menu('report')
 }
 function race(){
  const w=Math.min(sw,sh*.87),y0=sh*.337,y1=sh*.806,mid=sw*.5,unit=Math.min(sw*.155,sh*.081);
  const a=pi+.16+.18*r.x,tilt=.41;
  cam={a:pi,sa:sin(a),ca:cos(a),D:9.4,f:9.4*unit,st:sin(tilt),ct:cos(tilt)};
  art.campus(r.meters,clock,w,sh,y0,y1);
  if(state==='run'){
   for(let i=0;i<16;i++){
    const t=(r.meters*.054+rand(i+36))%1,s=i%2?1:-1;
    let x=mid+s*sw*(.36+.19*t),y=sh*(.1+.85*rand(i+3)),v=(.044+.09*rand(i+18))*t;
    line([[x,y],[x+(x-mid)*v,y+(y-y0)*v]],'rgba(255,255,245,'+(.6*sin(t*pi))+')',1.2+1.5*t)
   }
  }
  let ghost=false;
  for(let j=r.rows.length-1;j>=0;j--){
   let row=r.rows[j],z=row.pos-r.meters,f=14/(14+z),ground=y0+f*(y1-y0),k=w*f/440;
   for(let o of row.things){
    if(o.taken)continue;
    let x=mid+w*.31*f*o.x,air=o.kind==='air',road=o.kind==='road';
    if(z>0&&z<17&&Math.abs(o.x*f-r.x)<.28)ghost=true;
    c.save();c.globalAlpha=clamp((90-z)/27,0,1)*clamp(1+z/2,0,1);
    oval(x,ground,52*k,10*k,'#9d552a70');
    let scale=air?.93:road?.98:o.kind==='point'?.68:.89;
    let lift=air?unit*f*3.45:road?58*k:(76+7*sin(5*clock))*k;
    local(x,ground-lift,k*scale,()=>art.item(o.kind,o.person,clock+j*.34));
    c.restore()
   }
  }
  let x=mid+w*.31*r.x,leap=jumpHeight(),u=unit*4.8;
  oval(x,y1,unit*.94,unit*.29,'#9e512a50');
  model(clock*1.32,cam,clamp(Math.round(u*dpr/24)*24,288,480));
  lc.putImageData(out,0,0);
  c.save();c.translate(x,y1-unit*(1.91+1.88*leap));c.rotate(.11*(r.goal-r.x)+.14*Math.sin(25*r.finish));
  if(ghost)c.globalAlpha=.44;
  c.drawImage(layer,-u*.5,-u*.5+u*.27*duckPose,u,u*(1-.3*duckPose));c.restore();
  let flash=r.time-r.crash+r.finish;
  if(flash<.4)art.rect(0,0,sw,sh,'rgba(255,0,0,'+(.34*(1-flash/.4))+')');
  let n=r.notice,b=r.banner,sz=clamp(w*.063,18,34);
  if(n&&r.time-n.at<1.65){
   art.text(n.s+(n.n?' '+(n.n>0?'+':'')+n.n+'分':''),mid,sh*.24,sz,n.n>0?'#ffeb34':'#ff6347',6);
   if(n.type==='bad'){
    const first=n.s==='计算错了！'||n.s==='审题错了！';
    const msg=first?'基础题0失误也是核心竞争力！':'又是拉开差距的一天！';
    const fs=sz*.73,y=sh*.835;
    art.text(msg,mid,y,fs,'#fff',5);
    if(first)art.text('0',mid+(c.measureText('基础题').width-c.measureText('失误也是核心竞争力！').width)/2,y,fs,'#ff3025')
   }
  }else if(b&&r.time-b.at<2)art.text('★ '+b.title+' ★',mid,sh*.24,sz,'#ffeb39',6);
  if(r.time-r.pick<.63)art.text('+1',x,y1-u*.83-64*(r.time-r.pick),sz*1.2,'#ff4836',5,'#fff');
  if(state==='intro'){
   let p=(r.age-1.05)/.46;
   art.text(['3','2','1','出发！'][Math.floor(p)],mid,sh*.445,sz*(3.1-.6*(p%1)),'#ffdf23',9)
  }
 }
 function frame(dt){
  if(state==='lobby'){menuMusic();$('start').disabled=buried();return false}
  if(paused||state==='rules'||state==='result')return true;
  clock+=dt*(1+r.time*.003);
  if(state==='intro'){
   r.age+=dt;
   if(r.age<1.05){
    const t=(1-cos(pi*r.age/1.05))*.5;
    angle=r.from+Math.atan2(sin(pi-r.from),cos(pi-r.from))*t;
    zoom=mix(r.startZoom,.69,t);render()
   }else{
    generate();if(r.age>=2.89)state='run';race()
   }
   const glow=1-Math.abs(r.age-1.05)/.31;
   if(glow>0)art.rect(0,0,sw,sh,'rgba(255,255,245,'+glow+')')
  }else{
   if(state==='run')while(dt>0&&state==='run'){let step=Math.min(dt,1/90);run(step);dt-=step}
   race();
   if(state==='finish'&&(r.finish+=dt)>1.22)result()
  }
  return true
 }
 return {frame,ready,pause,pointer,key,syncAudio,get busy(){return state!=='lobby'}}
})();
