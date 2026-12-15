const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,
 clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],unit=a=>mul(a,1/Math.hypot(...a)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 between=(a,b,t)=>add(a,mul(sub(b,a),t));
const ink=0xff33211d, cream='#fffbec',navy='#29344e',red='#ff4836',blue='#2074f9',skin='#ffbf8a',gold='#ffca21';
const palette={};
function paint(hex){
 if(palette[hex])return palette[hex];
 const val=parseInt(hex.slice(1),16),r=val>>16,g=val>>8&255,b=val&255;
 const p=new Uint32Array(256);
 for(let i=0;i<256;i++){
 let f=i/255;let s=f<.345?.65+f*.21:f<.52?.80+f*.13:.924+f*.093;
 let h=f>.92?22:0;
 p[i]=(255<<24)|(Math.min(255,b*s+32*(1-s)+h)<<16)|(Math.min(255,g*s+1+h)<<8)|Math.min(255,r*s+h);
 }
 return palette[hex]=p
}
async function loadHeads(){
 await Promise.all(templates.map(async t=>{
 let im=new Image();im.src=portraitFiles[t.name+'.png'];await im.decode();
 let c=document.createElement('canvas');c.width=t.w;c.height=t.h;let ctx=c.getContext('2d');
 ctx.drawImage(im,0,0);t.pixels=new Uint32Array(ctx.getImageData(0,0,t.w,t.h).data.buffer);
 }))
}
// Project each vertex into a local depth buffer for the articulated figures.
const layer=document.createElement('canvas'),lc=layer.getContext('2d');
let W,H,pix,depth,out,project,scale,parts,section=0;
const bones=[];
function part(id,origin,tip=origin){
 section=id;
 bones[id]={origin,tip};
}
function footPosition(v,angle){
 let c=cos(angle),s=sin(angle);
 return [v[0],c*v[1]-s*v[2],c*v[2]+s*v[1]]
}
function initModel(n){
 n=2*Math.ceil(n/2);
 if(n===W)return;
 W=H=layer.width=layer.height=n;out=lc.createImageData(W,H);pix=new Uint32Array(out.data.buffer);depth=new Float32Array(W*H);parts=new Uint8Array(W*H);
}
function tri(a,b,c,mat,tex,cull){
 let ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),
 y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
 if(x0>x1||y0>y1)return
 let ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx;
 if(cull?det*cull<.000001:Math.abs(det)<.000001)return
 let ds=vy/det, dt=-uy/det, es=-vx/det,et=ux/det;
 let z=a[2],dz=b[2]-z,ez=c[2]-z;
 let l=a[3],dl=b[3]-l,el=c[3]-l;
 for(let y=y0;y<=y1;y++){
  let s=(x0-ax)*ds+(y-ay)*es,t=(x0-ax)*dt+(y-ay)*et,k=y*W+x0;
  for(let x=x0;x<=x1;x++,s+=ds,t+=dt,k++){
   if(s<-.00004||t<-.00004||s+t>1.00004)continue;
   let d=z+s*dz+t*ez;if(d<=depth[k])continue;
   if(tex){
    let u=Math.round(l+s*dl+t*el),v=Math.round(a[4]+s*(b[4]-a[4])+t*(c[4]-a[4])),j=v*tex.w+u;
    pix[k]=tex.pixels[j]||tex.pixels[j+1]||tex.pixels[j-1]||tex.pixels[j+tex.w]||ink;
   }else pix[k]=mat[(l+s*dl+t*el)|0];
   depth[k]=d;parts[k]=section;
  }
 }
}
function join(a,b,color,tex,cull=0){
 let m=tex?null:paint(color);
 for(let i=1;i<a.length;i++){
 tri(a[i-1],b[i-1],a[i],m,tex,cull);tri(a[i],b[i-1],b[i],m,tex,cull)
 }
}
function vertex(point,n){
 let v=project(...point);
 v[3]=clamp(120+(-.43*n[0]+.81*n[1]+.4*n[2])*120,0,255);
 return v
}
function ball(p,rx,ry=rx,rz=rx,col=navy,n=14,angle=0){
 let last;
 for(let j=0;j<=n/2;j++){
 let a=pi*(2*j/n-.5),r=cos(a),h=sin(a),row=[];
 for(let i=0;i<=n;i++){
 let x=r*cos(i*tau/n),z=r*sin(i*tau/n);
 if(angle)row.push(vertex(add(p,footPosition([x*rx,h*ry,z*rz],angle)),footPosition([x,h,z],angle)))
 else row.push(vertex([p[0]+x*rx,p[1]+h*ry,p[2]+z*rz],[x,h,z]))
 }
 if(last)join(last,row,col,null,-1);last=row;
 }
}
function tube(a,b,r1,r2,col,end=true,n=12){
 let d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[0])<.92?[1,0,0]:[0,1,0])),v=cross(d,u),ra=[],rb=[];
 for(let i=0;i<=n;i++){
 let k=tau*i/n,w=add(mul(u,cos(k)),mul(v,sin(k)));
 ra.push(vertex(add(a,mul(w,r1)),w));rb.push(vertex(add(b,mul(w,r2)),w))
 }
 join(ra,rb,col,null,1);
 if(end){ball(a,r1,r1,r1,col,10);ball(b,r2,r2,r2,col,10)}
}
function stripe(a,b,offsetA,offsetB,w,col=cream){
 tube(add(a,offsetA),add(b,offsetB),w,w,col,false,8);
}
function face(center,h,id){
 let t=templates[id],s=h/(t.h-1),front,back;
 for(let [y,l,r] of t.rows){
 let f=y/(t.h-1),w=(r-l)*.5*s,mid=((l+r)*.5-t.w/2)*s;
 let row=[],rear=[];
 for(let i=0;i<=26;i++){
 let a=pi*(i/26-.5),x=sin(a),z=cos(a);
 let q=project(center[0]+mid+x*w,center[1]+(.5-f)*h,center[2]+w*.395*z);
 q[3]=mix(l,r,.5+.5*x);q[4]=y;row.push(q);
 rear.push(vertex([center[0]+mid+w*x,center[1]+(.5-f)*h,center[2]-w*.92*z],[x,.9-1.8*f,-z]));
 }
 if(front){join(front,row,null,t);join(back,rear,f<.78?(id?'#191822':'#222635'):'#d99168')}
 front=row;back=rear;
 }
}
function shoe(p,col,pitch=0){
 // Local +Z always points to the toe. In a crawl the ankle rolls over the toes.
 const at=(y,z)=>add(p,footPosition([0,y,z],pitch));
 ball(at(0,-.022),.126,.137,.15,col,14,pitch);
 ball(at(-.042,.115),.143,.109,.232,col,14,pitch);
 ball(at(-.103,.09),.149,.059,.264,cream,16,pitch);
 for(let i=0;i<2;i++){
 let a=add(at(.076-i*.014,.121+i*.065),[-.079,0,0]);
 tube(a,add(a,[.158,0,0]),.014,.014,cream,false,8)
 }
}
function hand(p,s){
 ball(p,.117,.085,.143,skin);
 ball(add(p,[-s*.085,.009,.045]),.056,.054,.086,skin,10);
 for(let i=-1;i<=1;i++)ball(add(p,[i*.055,-.014,.091]),.056,.055,.088-Math.abs(i)*.013,skin,10)
}
function step(phase){
 let f=phase-Math.floor(phase);
 if(f<.59)return [.32-.64*f/.59,0];
 f=(f-.59)/.41;return [- .32*cos(f*pi),sin(f*pi)**2];
}
function pose(time){
 let t=time*.94,ang=tau*t,bob=.038*sin(2*ang-.4),sway=.055*cos(ang),
 hip=[sway,.91+.035*sin(ang*2+1),-.65],shoulder=[-sway,1.03+bob,.55];
 let seat=[sway*.52,1.38+bob*.75,-.31],top=[sway*.75,2.17+bob*1.38,-.105+.032*cos(ang*2)];
 let neck=[-sway,1.34+bob,.91],baseHead=add(neck,[0,.12+.025*sin(ang*2),.28]);
 let riderHead=add(top,[0,.739+.022*sin(ang*2-1),.144]);
 if(duckPose){top=between(top,[seat[0],1.68,.36],duckPose);riderHead=between(riderHead,[seat[0],1.85,1.02],duckPose)}
 const pat=patMotion(time);
 if(pat.move){
  const delta=[pat.side*.094*pat.move,-.062*pat.move,-.207*pat.move];
  top=add(top,delta);riderHead=add(riderHead,delta)
 }
 let shadows=[];
 if(!project)return;
 // Crawling figure, alternating hands and opposite knees.
 part(1,hip,shoulder);
 tube(hip,between(hip,shoulder,.27),.303,.291,navy);
 ball(hip,.396,.304,.359,navy);
 let waist=between(hip,shoulder,.23);
 tube(waist,shoulder,.296,.326,blue);
 ball(between(waist,shoulder,.56),.41,.325,.695,blue,20);
 ball(shoulder,.438,.324,.314,blue,18);
 tube(shoulder,neck,.212,.177,blue);
 tube(neck,add(baseHead,[0,0,-.15]),.143,.104,skin);
 for(let s of [-1,1]){
 let offset=s>0?0:.5,[stride,lift]=step(t+offset),[leg,kick]=step(t+offset+.5);
 let palm=[s*.45,.083+lift*.224,.716+stride],wrist=add(palm,[0,.094,-.066]);
 let arm=add(shoulder,[s*.352,-.015,0]);
 let elbow=add(between(arm,wrist,.49),[s*(.095+.11*lift),-.006,-.17-.136*lift+.13*Math.abs(stride)]);
 const side=s<0?0:1;
 part(3+side,arm,elbow);
 tube(arm,elbow,.172,.14,blue);part(5+side,elbow,palm);tube(elbow,wrist,.144,.101,blue);
 part(3+side,arm,elbow);
 stripe(arm,elbow,[s*.157,.055,0],[s*.133,0,0],.025);
 part(5+side,elbow,palm);
 stripe(elbow,wrist,[s*.133,0,0],[s*.093,0,0],.023);
 tube(between(elbow,wrist,.83),wrist,.117,.111,'#1942a3',false);
 hand(palm,s);
 let h=add(hip,[s*.211,0,0]),knee=[s*.26,.159+kick*.174,-.694+leg],pitch=1.24+.23*kick+.17*leg;
 let contact=.103*cos(pitch)+.09*sin(pitch)+Math.hypot(.059*cos(pitch),.264*sin(pitch));
 let ankle=[s*.27,contact+.205*kick,knee[2]-.713];
 part(7+side,h,knee);
 tube(h,knee,.211,.165,navy);part(9+side,knee,ankle);tube(knee,ankle,.155,.1,navy);
 part(7+side,h,knee);
 stripe(h,knee,[s*.202,0,0],[s*.158,0,0],.021,blue);
 part(9+side,knee,ankle);
 stripe(knee,ankle,[s*.146,0,0],[s*.09,0,0],.023,blue);
 part(11+side,ankle);shoe(ankle,gold,pitch);
 shadows.push([palm[0],palm[2],.19,.25,lift],[knee[0],knee[2],.22,.26,kick],[ankle[0],ankle[2]+.016,.166,.157,kick])
 }
 // Bent hips on either side of the back. The torso follows the saddle motion.
 part(16,seat,top);
 ball(seat,.37,.232,.322,navy);
 let belt=between(seat,top,.19);
 tube(belt,top,.302,.346,red);
 ball(between(seat,top,.58),.387,.507,.316,red,20);
 ball(top,.441,.246,.30,red,18);
 tube(add(top,[0,.068,0]),add(top,[0,.41,-.047]),.158,.126,skin);
 tube(add(top,[0,.155,0]),add(top,[0,.238,-.03]),.243,.194,'#c3242b',false);
 stripe(belt,top,[0,0,.322],[0,0,.344],.018,cream);
 for(let s of [-1,1]){
 let h=add(seat,[s*.244,0,0]),knee=[s*.58,1.032+bob,.206+.04*sin(ang)*s],heel=[s*.617,.49+bob*1.1,-.073+.079*sin(ang-.3)*s];
 const side=s<0?0:1;
 part(18+side,h,knee);
 tube(h,knee,.19,.158,navy);part(20+side,knee,heel);tube(knee,heel,.157,.106,navy);
 part(18+side,h,knee);
 stripe(h,knee,[s*.153,.097,0],[s*.147,.042,0],.027,cream);
 part(20+side,knee,heel);
 stripe(knee,heel,[s*.148,.042,0],[s*.103,0,0],.025,cream);
 part(22+side,heel);shoe(heel,red);
 let a=add(top,[s*.368,0,-.013]),p=add(shoulder,[s*.309,.274,.043]);
 let elbow=add(between(a,p,.45),[s*.186,.025,-.166]);
 if(pat.move&&s===pat.side){
  let touch=add(hip,[s*.275,.217,-.119]);
  patPoint=touch;
  let end=add(touch,[s*.10*(1-pat.strike),.52*(1-pat.strike),-.17*(1-pat.strike)]);
  let path=sin(pat.move*pi);
  p=add(between(p,end,pat.move),[s*.45*path,.40*path,0]);
  elbow=add(between(a,p,.51),[s*(.19+.09*path),.05,-.19-.10*pat.move])
 }
 let wrist=add(p,[s*.039,.091,-.055]);
 part(24+side,a,elbow);
 tube(a,elbow,.157,.137,red);part(26+side,elbow,p);tube(elbow,wrist,.14,.105,red);
 part(24+side,a,elbow);
 stripe(a,elbow,[s*.127,.08,0],[s*.133,.027,0],.028);
 part(26+side,elbow,p);
 stripe(elbow,wrist,[s*.133,.027,0],[s*.098,0,0],.025);
 tube(between(elbow,wrist,.81),wrist,.123,.116,'#bd2528',false);
 hand(p,s);
 }
 part(2,baseHead);face(baseHead,1.066,1);part(17,riderHead);face(riderHead,1.04,0);
 return shadows;
}
function model(t,camera,size){
 initModel(size);
 scale=W/4.8;
 project=(x,y,z)=>{
 let dx=x*camera.ca-z*camera.sa,d=x*camera.sa+z*camera.ca,dy=y-1.66;
 let depth=d*camera.ct+dy*camera.st, k=scale*camera.D/(camera.D-depth);
 return [W/2+dx*k,H/2-(dy*camera.ct-d*camera.st)*k,depth+9,0,0]
 };
 depth.fill(0);pix.fill(0);parts.fill(0);
 let shadows=pose(t);
 // Darken occlusion edges and silhouette at a consistent scale.
 const r=Math.max(1,Math.round(W*.0052)),w=r*W;
 for(let y=5;y<H-5;y++){
 let k=y*W+5;
 for(let x=5;x<W-5;x++,k++){
 let z=depth[k];if(!z)continue;
 if(depth[k-r]>z+.112||depth[k+r]>z+.112||depth[k-w]>z+.112||depth[k+w]>z+.112||
 depth[k-r]===0||depth[k+r]===0||depth[k-w]===0||depth[k+w]===0)pix[k]=ink
 }}
 return shadows;
}
