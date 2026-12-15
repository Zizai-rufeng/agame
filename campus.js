const art=(()=>{
 let c=ctx;const edge='#25213b',white='#fffdf3',gold='#ffdf32';
 const heads=['rider','crawler'].map(n=>{const im=new Image();im.src=portraitFiles[n+'.png'];return im});
 const badges=[];
 const crest=new Image();crest.src=portraitFiles['school.webp'];
 async function load(){
  await Promise.all([...heads,crest].map(im=>im.decode()));
  for(const bad of [false,true]){
   const panel=document.createElement('canvas');panel.width=panel.height=366;
   const g=panel.getContext('2d');
   g.drawImage(crest,347,474,366,366,0,0,366,366);
   const pixels=g.getImageData(0,0,366,366),p=pixels.data;
   for(let i=0;i<p.length;i+=4){
    const x=i/4%366,y=Math.floor(i/1464),v=p[i]/255,h=.5+.5*sin((.68*x+y)*.035);
    const dark=bad?[21,53+h*44,32]:[151+93*h,69+h*88,4+h*22];
    const bright=bad?[199,231,134]:[255,221+h*34,88+148*h];
    for(let j=0;j<3;j++)p[i+j]=mix(dark[j],bright[j],v);
    if(Math.hypot(x-183,y-183)>182)p[i+3]=0
   }
   g.putImageData(pixels,0,0);
   if(bad)for(let n=0;n<16;n++){
    let a=n*2.42,r=50+rand(n)*111;
    for(let i=0;i<18;i++){
     g.beginPath();g.arc(183+r*cos(a)+rand(i+n*23)*42-21,183+r*sin(a)+rand(i+n*91)*45-23,rand(i*41+n)*13,0,tau);
     g.fillStyle=['#182121bb','#708833ae','#a7cd49ba'][i%3];g.fill()
    }
   }
   badges.push(panel)
  }
 }
 function rect(x,y,w,h,color,r=0,border=null,l=2){
  c.beginPath();
  if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  fill(color);if(border)stroke(border,l)
 }
 function text(s,x,y,n,col=white,l=0,b=edge){
  c.textAlign='center';c.textBaseline='middle';c.font='900 '+n+'px system-ui,sans-serif';
  if(l){c.strokeStyle=b;c.lineWidth=l;c.strokeText(s,x,y)}
  c.fillStyle=col;c.fillText(s,x,y)
 }
 function star(x,y,r,col){
  let p=[];for(let i=0;i<8;i++){let a=i*pi/4,d=i%2?r*.26:r;p.push([x+cos(a)*d,y+sin(a)*d*1.2])}
  path(p,col)
 }
 function badge(bad,t){
  let color=bad?'#586d26':'#ffcf12';
  let glow=c.createRadialGradient(0,0,15,0,0,88);
  glow.addColorStop(0,bad?'#83ae1aff':'#fff731ff');glow.addColorStop(1,bad?'#7aba1400':'#ffd91500');
  oval(0,0,88,88,glow);c.rotate(.11*sin(4*t)-.08);c.scale(.89+.09*cos(4*t),1);
  oval(5,4,51,51,bad?'#193327':'#a74b02',edge,2);
  oval(0,0,51,51,color,bad?'#345018':'#aa5a09',2);
  c.drawImage(badges[+bad],-48,-48,96,96);
  if(!bad){
   for(let i=0;i<6;i++){let a=i*2.4+t*.6;star(cos(a)*54,sin(a)*54,9+6*sin(t*5+i),white)}
  }else{
   for(let i=-1;i<=1;i++){
    let x=i*21;c.beginPath();c.moveTo(x,-49);c.bezierCurveTo(x-16,-58,x+10*sin(4*t),-63,x,-72);stroke('#617923',5);
    rect(x,41,6,15+sin(i+5*t)*4,'#587520',3)
   }
  }
 }
 function obstacle(air,person,t){
  let blink=sin(13*t)>0?'#fff445':'#ff5032';
  c.rotate(.047*sin(t*5+person));
  if(air){
   rect(-5,-81,10,28,'#616475',3,edge,3);
   oval(0,-80,83,11,'#ffffff63','#fffdf2',2);
   oval(0,-80,18+56*Math.abs(cos(28*t)),6,'#ffd532',edge,3);
   oval(0,-80,10,7,gold,edge,3);
   oval(0,0,62,61,'#e53122',edge,4);
   oval(-4,-4,54,53,'#ff6139');
   oval(0,-5,45,44,'#731c31',edge,4);
   for(let s of [-1,1])rect(s*61-9,-11,18,26,blink,7,edge,3)
  }else{
   for(let x of [-39,39]){rect(x-5,22,10,39,'#a1989a',3,edge,3);rect(x-17,51,34,11,'#584f56',4,edge,3)}
   rect(-10,-78,20,26,blink,9,edge,3);rect(-17,-60,34,8,edge,3);
   rect(-60,-53,120,93,'#fe4234',11,edge,4);rect(-49,-44,98,75,'#832438',6,edge,2)
  }
  const face=heads[person],h=76+3*sin(5*t),w=h*face.width/face.height;
  local(sin(4*t)*4,-7+4*sin(6*t),1,()=>{c.rotate(.105*sin(5*t));c.drawImage(face,-w/2,-h/2,w,h)});
  let width=air?50:64;
  if(air)c.translate(0,8);
  rect(-width,22,2*width,19,gold,4,edge,3);
  for(let i=8-width;i<width-9;i+=20)path([[i,23],[i+10,23],[i+2,40],[i-8,40]],edge);
  if(air){
   for(let i of [0,1]){
    let y=67+i*17+sin(6*t)*4;
    line([[-17,y],[0,y+10],[17,y]],edge,11);line([[-17,y],[0,y+10],[17,y]],gold,6)
   }
  }
 }
 function item(type,person=0,t=0){
  if(type==='point'){c.rotate(-.09);text('+1',0,0,77,'#f33425',14,white)}
  else if(type==='good'||type==='bad')badge(type==='bad',t);
  else obstacle(type==='air',person,t)
 }
 function sprite(canvas,draw){
  let old=ctx;
  try{
   c=ctx=canvas.getContext('2d');
   c.lineJoin='round';c.lineCap='round';draw()
  }finally{c=ctx=old}
 }
 function sample(canvas,type,i){
  canvas.width=canvas.height=180;
  sprite(canvas,()=>local(90,90,.89,()=>item(type,i===4?1:0,.18)))
 }
 const cache=new Map();
 function stamp(key,x,y,k,w,h,dx,dy,draw){
  if(x-dx*k>sw||x+(w-dx)*k<0)return;
  if(!cache.has(key)){
   let sheet=document.createElement('canvas');sheet.width=w*2;sheet.height=h*2;
   sprite(sheet,()=>local(dx*2,dy*2,2,draw));cache.set(key,sheet)
  }
  c.drawImage(cache.get(key),x-dx*k,y-dy*k,w*k,h*k)
 }
 function sculpture(x,y,h){
  local(x,y,h/600,()=>{
   c.translate(-240,-661);
   const part=(d,color)=>{let shape=new Path2D(d);c.fillStyle=color;c.fill(shape);c.lineWidth=3;c.strokeStyle='#8f2635';c.stroke(shape)};
   part('M68 245 Q109 319 225 308 Q270 306 286 133 L327 67 Q286 193 319 309 Q342 374 432 265 Q392 400 244 463 L164 622 L55 575 Q181 539 248 420 L130 395 L89 325 Z','#bc3045');
   part('M68 245 Q108 315 227 308 Q183 345 85 320Z M286 133 L327 67 L305 180 L271 271Z','#ed5660');
   part('M246 422 Q133 477 170 395 Q246 271 377 258 Q498 245 372 380 Q458 262 381 279 Q238 317 180 423 Q182 454 246 422Z','#902439');
   part('M166 411 Q201 315 352 263 Q405 249 430 267 Q295 267 166 426Z','#f0666d');
   part('M302 306 Q344 415 238 657 L159 623 Q260 500 302 306Z','#e6414d');
   part('M234 478 L161 624 L231 659Z','#ac243d');
   oval(237,213,31,31,'#bb6a0d','#843f16',3);oval(234,206,27,24,'#ffcb31');oval(225,198,12,8,'#fff5b0');
   rect(121,649,222,22,'#d1aca0',4,'#895955',3);rect(113,667,238,10,'#fff0c7',3);
   for(let i=0;i<26;i++){let u=104+i*11,v=670+sin(i)*9;oval(u,v,15,10,'#409e51');oval(u,v-7,6,5,i%2?'#ff96a6':'#fff2aa')}
  })
 }
 // The long walls, eaves, rails and road markings use the same vanishing point.
 function wing(side,z,w,h,y0,y1){
  const H=Math.min(h*.63,w*1.24),Y=y1-y0;

  const poly=(col,...pts)=>{
   if(pts.every(p=>z+p[2]<-5))return;
   c.beginPath();
   for(let p of pts){const f=14/Math.max(1,14+z+p[2]);c.lineTo(sw/2+side*p[0]*w*f,y0+(Y-p[1]*H)*f)}
   c.closePath();fill(col)
  };
  const wall=(a,b,l,u,col,x=.754)=>poly(col,[x,l,a],[x,l,b],[x,u,b],[x,u,a]);
  const end=(a,b,l,u,col,d=0)=>poly(col,[a,l,d],[b,l,d],[b,u,d],[a,u,d]);
  const len=27,near=z<41;
  wall(0,len,0,.94,side<0?'#f0a16a':'#df8558');
  end(.754,1.44,0,.94,'#d17a50');
  for(let j=0;j<3;j++){
   const a=.011+.302*j;
   wall(0,len,a+.232,a+.30,'#ad573c');
   end(.754,1.44,a+.25,a+.30,'#a55c47');
   for(let b=0;b<7;b++){
    const t=b*len/7;
    if(z+t>55){
     wall(t+.34,t+3.52,a+.046,a+.23,'#668fab');
     wall(t,t+.34,a,a+.289,'#ffebc6',.717);continue
    }
    wall(t+.45,t+3.49,a+.026,a+.24,'#ffedc6');
    wall(t+.59,t+3.35,a+.04,a+.228,'#384f69');
    wall(t+.67,t+3.28,a+.046,a+.209,'#6da0bc');
    if(near){
     wall(t+.67,t+3.28,a+.118,a+.174,'#92d0e0');
     wall(t+.67,t+3.28,a+.168,a+.178,'#ffefcb');
     for(let v of [1.5,2.4])wall(t+v,t+v+.092,a+.04,a+.216,'#ffeaca');
     wall(t+.15,t+3.77,a+.048,a+.064,'#fdedd0',.715);
     for(let k=1;k<7;k++)wall(t+k*.53,t+k*.53+.05,a+.006,a+.05,'#eed0ad',.715)
    }
    wall(t,t+.29,a,a+.289,'#fff2d3',.717);
    poly('#d1986d',[.717,a,t],[.755,a,t],[.755,a+.28,t],[.717,a+.28,t]);
   }
   if(z<65)for(let b=0;b<4;b++){
    let x=.79+b*.16;
    end(x,x+.12,a+.068,a+.225,'#ffe9bc');
    end(x+.009,x+.111,a+.08,a+.21,'#486885');
    end(x+.013,x+.108,a+.086,a+.178,'#73adc6');
    end(x+.055,x+.062,a+.08,a+.212,'#ffecc4')
   }
   wall(0,len,a-.01,a+.023,'#fff1d5',.71);
   wall(0,len,a+.023,a+.031,'#ad643f',.71);
   end(.71,1.45,a-.01,a+.024,'#ffddb0');
   end(.73,.755,a+.02,a+.29,'#ffe5bf')
  }
  wall(-.27,len+.26,.9,.939,'#ffedc8',.693);
  end(.693,1.48,.90,.939,'#ffe1bb',-.27);
  poly('#d86343',[.677,.937,-.4],[.677,.937,len+.4],[1.085,1.11,len-1.7],[1.085,1.11,1.7]);
  poly('#b94f3d',[.677,.937,-.4],[1.49,.937,-.4],[1.085,1.11,1.7]);
  for(let i=0;i<5;i++){
   let u=i/5,x=.677+.408*u,b=.937+.173*u;
   poly('#ef8855',[x,b,-.4+u*2.1],[x,b,len+.4-u*2.1],[x+.012,b+.005,len+.4-u*2.1],[x+.012,b+.005,-.4+u*2.1])
  }
  wall(-.4,len+.4,.93,.944,'#9d442f',.677);
  end(.677,1.49,.93,.95,'#8d392e',-.4)
 }
 function student(x,y,k,t){
  local(x,y,k,()=>{
   for(let s of [-1,1]){
    let v=s*sin(7*t)*8;line([[s*4,-34],[s*5+v,-18],[s*6-v,-4]],'#304873',9);
    oval(s*6-v,-3,6,3,white,edge,1)
   }
   rect(-13,-57,26,29,white,7,'#394d6c',2);rect(-11,-54,22,20,'#5579be',6,edge,1.6);
   oval(0,-63,12,12,'#ffc58a');oval(0,-67,13,12,edge)
  })
 }
 function campus(d,t,w,h,y0,y1){
  cam.horizon=y0-h*.046;sky(t,false);
  const y=f=>y0+(y1-y0)*f;
  const sx=(x,f)=>sw/2+x*w*f;
  const strip=(a,b,start,end,col)=>path([[sx(a,start),y(start)],[sx(b,start),y(start)],[sx(b,end),y(end)],[sx(a,end),y(end)]],col);
  rect(0,y0,sw,h,'#a3dc57');
  strip(-.73,.73,0,2,'#ffd9ab');
  for(let s of [-1,1]){
   strip(.47*s,.54*s,0,2,'#8cc440');
   strip(.54*s,.551*s,0,2,'#fff2da');
   strip(.551*s,.705*s,0,2,'#ebcdb0')
  }strip(-.49,.49,0,2,'#fdf2ca');strip(-.47,.47,0,2,'#f6c478');
  const depth=z=>1/(1+z/14);
  for(let j=0;j<52;j++){
   let z=j*2.15-d%2.15-5,f=depth(z);
   for(let s of [-1,1])strip(.151*s,.161*s,depth(z+1.18),f,'#fff2cb');
   for(let i=0;i<3;i++)oval(sx((rand((j+Math.floor(d/2.15))*3+i)-.5)*.89,f),y(f),w*.008*f,w*.002*f,'#eeb66b')
  }
  for(let s of [-1,1]){
   const cycle=42;
   for(let i=2;i>=-1;i--){
    let z=i*cycle+9-d%cycle;
    if(z+27< -5||z>110)continue;
    wing(s,z,w,h,y0,y1)
   }
  }
  sculpture(sw/2,y0+10,Math.min(y0*.61,w*.39));
  const list=[];
  for(let s of [-1,1]){
   for(let i=-2;i<46;i++){
    const n=i+Math.floor(d/3),z=i*3-d%3,f=depth(z);
    if(f>1.48||f<.133)continue;
    let x=sx(s*.72,f),v=y(f),k=w*f/440;

    if(n%5===2)list.push([f+.04,()=>stamp('tree'+n%5,sx(s*.683,f),v,k*1.86,130,160,65,154,()=>tree(0,0,1,n))]);
    if((n+2)%7===0&&z>-3)for(let m=0;m<2;m++){
     let r=depth(z+sin(t*.94+n)+m*1.55);
     list.push([r+.03,()=>student(sx(s*(.59+.049*m),r),y(r),w*r/348,t+m+n)])
    }
    for(let j=0;j<4;j++){
     let r=depth(z+j*.75),u=sx(.505*s,r);
     list.push([r+.05,()=>{stamp('b'+(n+j)%5,u,y(r),w*r*.0015,90,70,45,55,()=>{bush(0,0,1,n+j);grass(0,0,2.4,n+j);
     for(let v=0;v<8;v++){let a=rand(v+n)*48-24,b=-rand(v+1+j)*21-7;oval(a,b,3.6,3.6,j%3?'#ff7e9e':'#fff7e6');oval(a,b,1.5,1.5,'#ffdf45')}})}])
    }
   }
  }
  list.sort((a,b)=>a[0]-b[0]);for(let [,paint] of list)paint()
 }
 return {load,rect,text,star,item,sample,campus}
})();
