const world=document.querySelector('#world');let ctx=world.getContext('2d',{alpha:false});
let sw,sh,dpr,cam;
const rand=i=>{let v=sin(i*45.938+1.123)*43758.543;return v-Math.floor(v)};
function fill(c){ctx.fillStyle=c;ctx.fill()}
function stroke(c,w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function oval(x,y,rx,ry,c,b,w){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);fill(c);if(b)stroke(b,w);
}
function path(pts,c,b,w,close=true){
 ctx.beginPath();
 for(let p of pts)ctx.lineTo(...p);
 if(close)ctx.closePath();if(c)fill(c);if(b)stroke(b,w)
}
function line(p,c,w){path(p,null,c,w,false)}
function local(x,y,s,draw){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);draw();ctx.restore()
}
function blob(x,y,w,h,c,b,sw=2){
 ctx.beginPath();ctx.moveTo(x-w*.88,y);
 ctx.bezierCurveTo(x-w*1.1,y-h*.07,x-w*.96,y-h*.54,x-w*.61,y-h*.53);
 ctx.bezierCurveTo(x-w*.6,y-h*1.1,x+w*.09,y-h*1.18,x+w*.21,y-h*.73);
 ctx.bezierCurveTo(x+w*.48,y-h*.98,x+w*.75,y-h*.66,x+w*.69,y-h*.43);
 ctx.bezierCurveTo(x+w*1.07,y-h*.46,x+w*1.06,y,x+w*.86,y);
 ctx.closePath();fill(c);if(b)stroke(b,sw)
}
function drone(x,t,s){
 local(x,t,s,()=>{
  blob(0,0,111,72,'#e0f7ff','#f3fdff',3);blob(-6,-10,102,64,'#fffef6');
  oval(-108,0,25,4,'#fffef6');oval(72,6,54,3,'#e0f7ff');oval(142,-7,12,3,'#fffef6')
 })
}
function mill(x,y,s,t){
 local(x,y,s,()=>{
 const col='#425771';
 path([[-27,0],[-16,-91],[16,-91],[27,0]],'#fff8d2',col,3);
 path([[10,-85],[15,-85],[24,0],[13,0]],'#e8c18d');
 path([[-26,-86],[0,-116],[26,-86]],'#ff7750',col,3);
 oval(0,-31,6,10,col);ctx.translate(0,-83);ctx.rotate(t*.42+.3);
 for(let i=0;i<4;i++){
  ctx.rotate(pi/2);path([[0,0],[0,-79],[14,-79],[10,-24],[1,-24]],'#fffdeb',col,2.5);
  line([[1,-37],[9,-37]],'#dfb37e',2);line([[1,-60],[11,-60]],'#dfb37e',2)
 }
 oval(0,0,7,7,'#fc7147',col,2.5)
 })
}
function sky(t,rural=true){
 const u=Math.min(sh,sw*1.14),h=cam.horizon;
 let g=ctx.createLinearGradient(0,0,0,h+u*.07);g.addColorStop(0,'#63c8ff');g.addColorStop(.85,'#c4f3ff');g.addColorStop(1,'#fffde4');
 ctx.fillStyle=g;ctx.fillRect(0,0,sw,sh);
 let x0=cam.a*1.5*u;
 function repeat(period,dx,fn){
 let i0=Math.floor((-sw/2-dx)/period);
 for(let i=i0-1;i<i0+sw/period+3;i++)fn(sw/2+dx+i*period,i)
 }
 repeat(u*.66,x0+t*u*.009,(x,i)=>{
 drone(x-u*.16,h-u*(.148+rand(i)*.11),u*(.00112+.0006*rand(i+32)));
 drone(x+u*.16,h-u*(.097+rand(i+22)*.098),u*.00067)
 });
 repeat(u*.95,x0,(x,i)=>{
 for(let n=0;n<3;n++){
 local(x+u*(.098+.033*n),h-u*(.22+rand(n+30)*.063),u*.00084,()=>{
 ctx.beginPath();ctx.moveTo(-10,-4);ctx.quadraticCurveTo(-2,-4,0,2);ctx.quadraticCurveTo(3,-4,10,-4);stroke('#417096',2.55)
 })
 }
 });
 // Several depths of rolling hills translate at different speeds.
 for(let k=0;k<3;k++){
 let period=u*[.62,.47,.33][k],dx=x0+t*u*[.008,.02,.025][k];
 let pts=[[0,sh]],heightAt=x=>h+u*(.014+k*.044-(.089-.012*k)*(.59+.41*cos((x-dx)*tau/period+k*3))-.03*sin((x-dx)*4/period));
 for(let x=-20;x<sw+25;x+=10)pts.push([x,heightAt(x)]);
 pts.push([sw,sh]);
 path(pts,['#98dfcd','#6ecc9c','#a9df60'][k],['#78cacc','#51b993','#80c854'][k],2)
 if(k===1&&rural){
 repeat(u*1.19,dx,(x,i)=>{
 let mx=x+u*.069;mill(mx,heightAt(mx)+u*.034,u*.00087,t)
 })
 }
 if(k===2){
 repeat(u*.092,dx,(x,i)=>{let y=heightAt(x),s=u*(.027+.041*rand(i));blob(x,y+u*.011,s,s*.8,'#6ec867','#54b877',1.3)})
 }
 }
 let grad=ctx.createLinearGradient(0,h,0,sh);
 grad.addColorStop(0,'#b0e768');grad.addColorStop(.53,'#92d84d');grad.addColorStop(1,'#b2e647');
 ctx.fillStyle=grad;ctx.fillRect(0,h+u*.105,sw,sh)
}
function proj(x,z,y=0){
 let d=cam.sa*x+cam.ca*z,dy=y-1.66,depth=cam.ct*d+cam.st*dy;
 let k=cam.f/Math.max(.07,cam.D-depth);
 return [sw/2+(x*cam.ca-z*cam.sa)*k,sh/2-(dy*cam.ct-d*cam.st)*k,k]
}
function pt(x,z,y=0){let p=proj(x,z,y);return [p[0],p[1]]}
function spot(x,z,w,l,shade){
 if(w<.15){
  const p=proj(x,z);
  oval(p[0],p[1],p[2]*w,p[2]*l*.4,shade);
  return;
 }
 let points=[];
 let segments=w>.45?42:10;for(let j=0;j<segments;j++){let a=tau*j/segments;points.push(pt(x+w*cos(a),z+l*sin(a)))}
 path(points,shade);
}
function tree(x,y,s,i){
 local(x,y,s,()=>{
 let b='#315758',leaf=rand(i)>.45?'#79cd43':'#5ec957';
 path([[-7,1],[-6,-42],[-24,-63],[-19,-65],[-4,-53],[-5,-89],[5,-89],[4,-46],[19,-60],[23,-56],[5,-34],[9,0]],'#ad6840',b,2.3)
 line([[-3,-3],[-2,-30]],'#e89750',3)
 oval(-22,-75,32,33,'#3aac59',b,2.4);
 oval(26,-75,30,32,'#3aac59',b,2.4);
 oval(2,-103,41,45,'#39a858',b,2.4);
 oval(-21,-82,31,26,leaf);oval(25,-84,29,25,leaf);oval(0,-108,39,37,leaf)
 oval(-11,-118,27,24,'#a3e34a');oval(-33,-87,15,13,'#a3e34a');
 oval(17,-123,7,9,'#a3e34a');oval(-24,-124,5,7,'#d6f769');
 for(let j=0;j<7;j++)oval(rand(i*17+j)*65-32,-rand(j+2)*40-66,2.5,4,'#439943')
 })
}
function grass(x,y,s,i){
 local(x,y,s,()=>{
 line([[-6,-4],[-2,0],[0,-7]],'#3c963b',1.7);line([[3,-1],[7,-5]],'#3c963b',1.7);
 if(rand(i)>.66){
 line([[1,-1],[3,-10]],'#499744',1.4);
 for(let n=0;n<5;n++)oval(3+cos(n*tau/5)*3,-11+sin(n*tau/5)*3,2.2,2.2,'#fffdee');
 oval(3,-11,2.35,2.35,'#ffba19')
 }
 })
}
function bush(x,y,s,i){
 local(x,y,s,()=>{
 blob(0,0,35,33,'#3aaf56','#31734d',1.7);blob(-2,-6,30,27,'#81d640');
 oval(-8,-26,8,4,'#bbeb52');oval(14,-12,3,4,'#4dbc53');oval(-16,-10,2,3,'#4dbc53');
 for(let j=0;j<4;j++)oval(rand(i*7+j)*39-19,-4-rand(j*23+i)*14,2.5,2.5,j%2?'#ffe934':'#fffde2')
 })
}
function track(t){
 const advance=t*.94*.64/.59;
 // Ground strips are clipped to the visible half-space before projection.
 function road(width,c){
 let poly=[[-width,-78],[width,-78],[width,78],[-width,78]],res=[];
 let dist=p=>cam.D-.3-(cam.sa*p[0]+cam.ca*p[1]);
 poly.forEach((p,i)=>{
 let q=poly[(i+1)%4],a=dist(p),b=dist(q);
 if(a>=0)res.push(pt(...p));if(a*b<0)res.push(pt(mix(p[0],q[0],a/(a-b)),mix(p[1],q[1],a/(a-b))))
 });
 path(res,c);
 }
 road(2.36,'#74ba43');road(2.28,'#e6af61');road(2.22,'#ffda8c');road(2.13,'#f7c77c');
 let list=[];
 let seen=(a,m=0)=>a[2]<sh*2&&a[0]>-m&&a[0]<sw+m&&a[1]<sh+m;
 for(let j=-36;j<=36;j++){
 let i=j+Math.floor(advance),z=i-advance;
 for(let k=0;k<8;k++){
 let n=i*13+k, x=(rand(n)-.5)*4.37,zz=z+rand(n+44),p=proj(x,zz);
 if(seen(p,35)&&p[2]>10){
 let r=.019+.043*rand(n*2);spot(x,zz,r*(k%3===0?2.2:1),r*.81,['#e9ae62','#ffe4a0','#edb871','#ffda8b'][k%4]);
 if(k===1||k===6)spot(x+.09,zz+.052,r*.59,r*.55,'#d99e58')
 }
 }
 for(let s of [-1,1]){
 let x=s*(2.21+rand(i*24+s)*.07),p=proj(x,z);
 if(seen(p,100)){spot(x,z,.107,.152,'#9adb4c');spot(x-s*.07,z+.27,.049,.082,'#92d648')}
 for(let k=0;k<8;k++){
 let n=i*10+k+21*s,gx=s*(2.35+rand(n)**2*6.3),gz=z+rand(n+6),g=proj(gx,gz);
 if(seen(g,28)&&g[2]>cam.f*.043){
 spot(gx,gz,.093,.075,'#80c543');
 list.push([g,grass,n,.0023+rand(n+3)*.0021])
 }
 }
 if((i+(s===1?2:0))%4===0){
 let xx=s*(4.3+rand(i+s)*3),a=proj(xx,z);
 if(seen(a,a[2]*1.7)&&cam.sa*xx+cam.ca*z<1.56){
 spot(xx,z,.92,.57,'#6dbb4d');
 list.push([a,tree,i+s,.013+rand(i*3+s)*.009])
 }
 }
 if(rand(i*s+11)>.47){
 let xx=s*(3.26+rand(i+4*s)*.76),a=proj(xx,z);
 if(seen(a,a[2])&&cam.sa*xx+cam.ca*z<3.64)list.push([a,bush,i+s,.009+rand(i+3)*.01])
 }
 }
 }
 for(let s of [-1,1]){
 let x=3.06*s;
 for(let j=-22;j<23;j++){
 let i=j+Math.floor(advance/1.6),z=i*1.6-advance,p=proj(x,z);
 if(p[2]>sh*.53||p[1]>sh*1.15)continue;
 
 let q=proj(x,z+1.6);
 if(q[2]>sh*.55)continue;
 if((p[0]<-40&&q[0]<-40)||(p[0]>sw+40&&q[0]>sw+40))continue;
 list.push([[0,0,(p[2]+q[2])*.501],()=>{
 let w=clamp(p[2]*.013,1,3);
 for(let h of [.28,.55]){
 path([pt(x,z,h),pt(x,z+1.6,h),pt(x,z+1.6,h+.104),pt(x,z,h+.104)],'#cf8846','#784f37',w);
 line([pt(x,z,h+.08),pt(x,z+1.6,h+.08)],'#ffc36a',w*1.22)
 }
 },i,1]);
 list.push([[...p.slice(0,2),p[2]*1.03],()=>{
 let y=proj(x,z,.79)[1],a=p[0],r=7*.011*p[2],w=clamp(p[2]*.014,1,3);
 let b=proj(x,z,.79)[0];
 path([[a-r,p[1]],[b-r,y],[b,y-r*.54],[b+r,y],[a+r,p[1]]],'#dc9552','#724e36',w);
 line([[b-r*.45,y+r*.34],[a-r*.45,p[1]-r*.4]],'#ffcc79',Math.max(1,r*.4));
 for(let h of [.32,.59])oval(...pt(x,z,h),r*.21,r*.21,'#775038')
 },i,1])
 }
 }
 list.sort((a,b)=>a[0][2]-b[0][2]);
 for(let [p,draw,i,r] of list)draw(p[0],p[1],p[2]*r,i)
}
function effects(t,shadows){
 spot(0,-.07,.727,1.66,'#a9572842');spot(0,.05,.51,1.19,'#ae61283d');
 for(let [x,z,w,l,h] of shadows)spot(x,z,w,l,'rgba(121,65,39,'+(.33-h*.19)+')');
 for(let i=0;i<9;i++){
 let f=(t*1.36+i*.32)%1;
 let x=(i%2?1:-1)*(.24+rand(i+1)*.26),z=-1.62-f*(.63+rand(i)),y=.08+f*(.16+.52*rand(i+5)),p=proj(x,z,y);
 let r=p[2]*(.037+rand(i+57)*.091)*sin(pi*f)**.62;
 ctx.globalAlpha=.97-.75*f;
 oval(p[0],p[1],r*1.22,r,'#fff3c4','#d39950',r*.146)
 }
 ctx.globalAlpha=1;
}
