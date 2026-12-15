// The tray uses independent PNG renders of these models. Only moving props use live buffers.
// +Y is up, +Z faces the camera before the turn around the road.
const props=(()=>{
 const color=(r,g,b)=>({r,g,b});
 function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});draw(g);
  return {w,h,map:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}
 }
 function shell(g){
  const shade=g.createLinearGradient(0,0,0,320);
  shade.addColorStop(0,'#fff3cd');shade.addColorStop(.42,'#ffdeb0');shade.addColorStop(1,'#e9ab74');
  g.fillStyle=shade;g.fillRect(0,0,640,320);
  for(let i=0;i<850;i++){
   g.beginPath();g.fillStyle=i%4?'#b665303e':'#fffde560';g.arc(rand(i)*640,rand(i+2000)*320,.4+rand(i+764)*1.45,0,tau);g.fill()
  }
  g.lineJoin='round';g.lineCap='round';
  for(let j=0;j<2;j++){
   g.save();g.translate(160+j*320,170+j*21);
   for(let i=0;i<8;i++){
    g.save();g.rotate(i*tau/8+.16);
    g.beginPath();g.moveTo(8,4);g.lineTo(48,5);g.lineTo(57,-4);g.lineTo(78,3);g.lineTo(91+rand(i)*28,-9);
    g.lineWidth=2.2;g.strokeStyle='#74381c';g.stroke();g.restore()
   }
   g.beginPath();
   for(let i=0;i<22;i++){
    const a=i*tau/22,r=(i%2?39:64)*(rand(i+11)*.38+.8);
    g.lineTo(cos(a)*r,sin(a)*r*.86)
   }
   g.fillStyle='#fff7cb';g.fill();g.strokeStyle='#83432c';g.lineWidth=5;g.stroke();
   g.beginPath();g.moveTo(-34,3);g.bezierCurveTo(-9,-48,34,-27,35,-1);
   g.bezierCurveTo(39,36,6,25,9,57);g.bezierCurveTo(22,111,-19,110,-11,62);
   g.bezierCurveTo(-2,26,-50,40,-34,3);g.fillStyle='#ffb305';g.fill();g.strokeStyle='#d67007';g.stroke();
   g.beginPath();g.ellipse(-9,-11,13,6,-.6,0,tau);g.fillStyle='#fff893';g.fill();
   g.restore()
  }
 }
 function exam(g,i){
  g.fillStyle=['#fffffa','#f3f9ff','#fff9ed'][i%3];g.fillRect(0,0,288,372);
  g.lineCap='round';g.lineJoin='round';g.fillStyle='#21395b';
  g.font='bold 27px sans-serif';g.textAlign='center';g.fillText('测 验 卷',141,42);
  g.fillStyle='#6683a6';g.fillRect(19,60,250,3);
  g.setLineDash([5,6]);g.beginPath();g.moveTo(14,12);g.lineTo(14,356);g.strokeStyle='#69839f';g.lineWidth=1;g.stroke();g.setLineDash([]);
  for(let j=0;j<6;j++){
   let y=82+45*j;
   g.fillStyle='#264168';g.fillRect(28,y,8,8);
   g.fillStyle='#7791b3';g.fillRect(47,y,105+rand(j+5*i)*98,6);
   for(let k=0;k<3;k++){g.fillRect(47+k*64,y+17,8,6);g.fillRect(61+k*64,y+17,31,4)}
  }
  g.save();g.translate(180,147);g.rotate(-.32);
  g.strokeStyle='#ef2634';g.lineWidth=10;g.beginPath();
  if(i%3===1){g.moveTo(-48,-32);g.lineTo(35,42);g.moveTo(-39,39);g.lineTo(37,-44)}
  else if(i%3===2){g.moveTo(-50,0);g.lineTo(-17,34);g.quadraticCurveTo(16,-22,63,-48)}
  else{g.ellipse(0,0,32,45,.12,0,tau);g.moveTo(-52,53);g.lineTo(58,48)}
  g.stroke();g.restore();
  g.strokeStyle='#ed4450';g.lineWidth=6;
  g.beginPath();g.moveTo(155,284);g.lineTo(171,304);g.lineTo(231,252);g.stroke();
  g.fillStyle='#b3cdf0';g.beginPath();g.moveTo(244,0);g.lineTo(244,45);g.lineTo(288,45);g.fill()
 }
 const egg=texture(640,320,shell),pages=[0,1,2].map(i=>texture(288,372,g=>exam(g,i)));
 // Store normals and texture coordinates with the reusable indexed surfaces.
 function surface(cols,rows,point,mat,gloss=0,reverse=false,two=false){
  const data=[],faces=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,p=point(u,v),e=.0007;
   const tangent=sub(point(u+e,v),point(u-e,v)),rise=sub(point(u,v+e),point(u,v-e));
   let n=cross(tangent,rise),len=Math.hypot(...n);
   n=len>1e-10?mul(n,(reverse?-1:1)/len):[0,v>.5?1:-1,0];
   data.push(p[0],p[1],p[2],...n,u,1-v,p[3]??1);
   if(i&&j){
    const k=j*(cols+1)+i;
    faces.push(k-cols-2,k-cols-1,k-1,k-1,k-cols-1,k)
   }
  }
  return {data:new Float32Array(data),faces:new Uint16Array(faces),mat,gloss,two,reverse}
 }
 const tomatoBody=(u,v)=>{
  const a=u*tau,b=(v-.5)*pi,r=.5*cos(b)*(1+.04*sin(a*6+.25)*(.4+.6*Math.abs(sin(b)))+.014*sin(3*a));
  const y=.426*sin(b)-.036-.094*Math.exp(-r*r*47)*(v>.5?1:-.43);
  return [r*sin(a),y,r*cos(a),1-.16*Math.max(0,sin(b))**8]
 };
 function tomato(fine){
  const list=[surface(fine?38:22,fine?22:13,tomatoBody,color(253,49,29),.96)];
  for(let i=0;i<6;i++){
   const a=i*tau/6+.4;
   list.push(surface(4,7,(u,v)=>{
    const d=v*(.265+.065*sin(i*2)),w=(u-.5)*(.035*(1-v)+.135*sin(pi*v)**2);
    const y=.361+.047*sin(pi*v)-.072*v**3+.024*(1-2*Math.abs(u-.5))+.039*sin(i*14)*v;
    return [sin(a)*d+cos(a)*w,y,cos(a)*d-sin(a)*w,.86+.18*sin(u*pi)]
   },i%2?color(96,167,24):color(71,145,17),.12,true,true))
  }
  list.push(surface(9,6,(u,v)=>[.031*sin(tau*u)*(1-v*.38)+.069*v*v,.366+.17*v,.032*cos(tau*u)*(1-v*.38)+.029*v],color(84,139,24),.08));
  return list
 }
 function eggModel(fine){
  return [surface(fine?32:18,fine?22:13,(u,v)=>{
   const a=(u-.25)*tau,b=(v-.5)*pi,r=.382*(1-.16*sin(b))*cos(b);
   return [r*sin(a),.519*sin(b),r*cos(a)]
  },egg,.29)]
 }
 function paper(i){
  let bow=[.085,-.09,.11][i];
  function curve(u,v,side){
   let x=(u-.5)*.77,y=v-.5,lift=Math.max(0,u+v-1.76);
   return [x-lift*lift*1.18,y-lift*lift*1.14,bow*(4*x*x-.43)+.07*sin(6*y+i)*x+.16*x*y+2.03*lift*lift+side*.012,1]
  }
  let pieces=[surface(10,12,(u,v)=>curve(u,v,1),pages[i]),surface(10,12,(u,v)=>curve(1-u,v,-1),pages[(i+1)%3])];
  for(let j=0;j<4;j++){
   pieces.push(surface(10,1,(u,v)=>curve(j===0?0:j===1?1:u,j===2?0:j===3?1:u,2*v-1),color(109,135,165),0,false,true))
  }
  return pieces
 }
 // A single closed, sculpted surface with overlapping, offset spiral folds.
 const profile=[
  [0,.001,0,0,.55],[.002,.365,0,0,.59],[.028,.439,0,0,.78],
  [.095,.492,0,0,.95],[.167,.489,0,.003,1],[.235,.438,-.01,.017,1],
  [.272,.359,-.015,.024,.80],[.275,.333,-.016,.024,.53],
  [.293,.367,-.011,.027,.73],[.337,.402,-.008,.029,.94],
  [.41,.395,-.004,.028,1],[.465,.353,.008,.027,1],
  [.51,.274,.017,.023,.83],[.523,.224,.021,.024,.55],
  [.54,.266,.019,.024,.73],[.58,.30,.01,.025,.97],
  [.645,.294,.009,.029,1],[.713,.229,.02,.026,1],
  [.757,.151,.037,.014,.92],[.77,.126,.049,.012,.75],
  [.805,.136,.058,.011,1],[.856,.117,.052,.01,1],
  [.924,.075,.006,.009,1],[.977,.026,-.071,.003,1],[1,0,-.127,0,1]
 ];
 function swirl(u,v){
  const p=clamp(v,0,1)*(profile.length-1),i=Math.min(profile.length-2,Math.floor(p)),q=p-i;
  function sample(k){
   let a=profile[Math.max(0,i-1)][k],b=profile[i][k],c=profile[i+1][k],d=profile[Math.min(i+2,profile.length-1)][k];
   return b+.5*q*((c-a)+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a)))
  }
  let a=tau*u,h=sample(0),r=sample(1)*(1+.029*cos(3*a+9*h)+.013*sin(2*a-5*h));
  return [sample(2)+r*sin(a),h-.5+sample(3)*sin(a+h*6.3),r*cos(a)+.047*sin(9*h)+h**8*.074,sample(4)]
 }
 const mound=fine=>[surface(fine?82:34,fine?96:48,swirl,color(172,84,37),.51)];
 const big=[tomato(true),eggModel(true),paper(0),mound(true)];
 const small=[tomato(false),eggModel(false),big[2],mound(false)];
 const versions=[big[2],paper(1),paper(2)];
 const makeBuffer=()=>{
  let canvas=document.createElement('canvas'),g=canvas.getContext('2d');
  let width=0,height=0,image,pixels,zbuf,ids,focus,tilt,angle,center,sc;
  const temp=new Float32Array(9000*7);
  function start(w,h,unit,base,yaw,pitch){
   if(width!==w||height!==h){
    width=canvas.width=w;height=canvas.height=h;
    image=g.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);
    zbuf=new Float32Array(w*h);ids=new Uint8Array(w*h)
   }
   pixels.fill(0);zbuf.fill(-30);ids.fill(0);
   sc=unit;center=base;focus=11;angle=yaw;tilt=pitch;
  }
  function triangle(i,j,k,material,id,two,reverse,tint){
   const ax=temp[i],ay=temp[i+1],ux=temp[j]-ax,uy=temp[j+1]-ay,vx=temp[k]-ax,vy=temp[k+1]-ay,det=ux*vy-uy*vx;
   if(Math.abs(det)<.00001||(!two&&(reverse?det<0:det>0)))return;
   const x0=Math.max(0,Math.ceil(ax+Math.min(0,ux,vx))),x1=Math.min(width-1,Math.floor(ax+Math.max(0,ux,vx))),
     y0=Math.max(0,Math.ceil(ay+Math.min(0,uy,vy))),y1=Math.min(height-1,Math.floor(ay+Math.max(0,uy,vy)));
   if(x1<x0||y1<y0)return;
   const ds=vy/det,es=-vx/det,dt=-uy/det,et=ux/det;
   const z=temp[i+2],za=temp[j+2]-z,zb=temp[k+2]-z;
   const l=temp[i+3],la=temp[j+3]-l,lb=temp[k+3]-l;
   const spec=temp[i+4],sa=temp[j+4]-spec,sb=temp[k+4]-spec;
   const u=temp[i+5],ua=temp[j+5]-u,ub=temp[k+5]-u,v=temp[i+6],va=temp[j+6]-v,vb=temp[k+6]-v;
   const texture=material.map,ww=material.w,hh=material.h;
   let r=material.r||0,green=material.g||0,b=material.b||0;
   for(let y=y0;y<=y1;y++){
    let s=(x0-ax)*ds+(y-ay)*es,t=(x0-ax)*dt+(y-ay)*et,idx=y*width+x0;
    for(let x=x0;x<=x1;x++,s+=ds,t+=dt,idx++){
     if(s<-.00003||t<-.00003||s+t>1.00003)continue;
     const d=z+za*s+zb*t;if(d<=zbuf[idx])continue;
     if(texture){
      let a=((u+ua*s+ub*t)*(ww-1)+.5)|0,bv=((v+va*s+vb*t)*(hh-1)+.5)|0;
      const rgb=texture[bv*ww+a];r=rgb&255;green=(rgb>>>8)&255;b=(rgb>>>16)&255
     }
     const light=(l+la*s+lb*t)*tint,shine=spec+sa*s+sb*t;
     const R=Math.min(255,r*light+shine),G=Math.min(255,green*light+shine*.91),B=Math.min(255,b*light+shine*.77+Math.max(0,1-light)*21);
     pixels[idx]=0xff000000|(B<<16)|(G<<8)|R;zbuf[idx]=d;ids[idx]=id
    }
   }
  }
  function draw(model,id,x,y,z,size,ry,rx,rz,tint=1,wide=1,high=1){
   const a=cos(ry-angle),b=sin(ry-angle),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz),
    pitch=cos(tilt),steep=sin(tilt),tx=x*cos(angle)-z*sin(angle),tz=z*cos(angle)+x*sin(angle);
   // World yaw, local pitch, local roll. Light comes from above the left shoulder.
   const m00=a*e+b*d*f,m01=b*d*e-a*f,m02=b*c,m10=c*f,m11=c*e,m12=-d,
    m20=a*d*f-b*e,m21=a*d*e+b*f,m22=a*c;
   const kx=size*wide,ky=size*high;
   for(const piece of model){
    const {data,faces,mat,gloss,two,reverse}=piece;
    for(let i=0,j=0;i<data.length;i+=9,j+=7){
     const X=data[i],Y=data[i+1],Z=data[i+2];
     const px=tx+kx*(m00*X+m01*Y+m02*Z),py=y+ky*(m10*X+m11*Y+m12*Z),pz=tz+kx*(m20*X+m21*Y+m22*Z);
     const dist=pz*pitch+py*steep,mag=sc*focus/(focus-dist);
     temp[j]=width*.5+px*mag;temp[j+1]=center-(py*pitch-pz*steep)*mag;temp[j+2]=dist;
     const nx=data[i+3],ny=data[i+4],nz=data[i+5];
     let h=m00*nx+m01*ny+m02*nz,q=m10*nx+m11*ny+m12*nz,o=m20*nx+m21*ny+m22*nz;
     if(two&&q*steep+o*pitch<0){h=-h;q=-q;o=-o}
     const lambert=-.49*h+.76*q+.42*o,specular=Math.max(0,-.296*h+.516*q+.803*o);
     const edge=Math.max(0,1-Math.abs(o*pitch+q*steep));
     temp[j+3]=(.59+.42*Math.max(-.46,lambert)+.081*q+.079*edge*edge)*data[i+8];
     temp[j+4]=gloss*(137*specular**46+33*specular**9+34*Math.max(0,.76*h+.58*q-.29*o)**6);
     temp[j+5]=data[i+6];temp[j+6]=data[i+7]
    }
    for(let k=0;k<faces.length;k+=3)triangle(faces[k]*7,faces[k+1]*7,faces[k+2]*7,mat,id,two,reverse,tint)
   }
  }
  function finish(inkSize,soft,unitDepth,mask=null){
   // Composite the moving pile against the same depth field used to pick each body part.
   const sx=mask?sw*W/(width*view.w):0,sy=mask?sh*H/(height*view.h):0;
   const ox=mask?(mask.dx-view.x)*W/view.w:0,oy0=mask?-view.y*H/view.h:0;
   const r=Math.max(1,Math.round(inkSize)),rY=r*width,o=Math.max(3,Math.round(soft)),oy=o*width;
   for(let y=1;y<height-1;y++)for(let x=1,i=y*width+1;x<width-1;x++,i++){
    const id=ids[i];if(!id)continue;
    let z=zbuf[i],p=pixels[i],shade=1;
    if(mask){
     let u=Math.floor(x*sx+ox),v=Math.floor(y*sy+oy0);
     if(u>=0&&u<W&&v>=0&&v<H&&depth[v*W+u]-9-mask.sink>z){pixels[i]=0;continue}
    }
    let edge=ids[i-r]!==id||ids[i+r]!==id||ids[i-rY]!==id||ids[i+rY]!==id;
    if(edge){
     let low=Math.min(zbuf[i-r],zbuf[i+r],zbuf[i-rY],zbuf[i+rY]);
     if(low<-20){pixels[i]=0xff342422;continue}
     if(low<z-.018)shade=.54
    }
    if(soft){
     let a=0;
     if(zbuf[i-o]>z+unitDepth)a++;if(zbuf[i+o]>z+unitDepth)a++;
     if(zbuf[i-oy]>z+unitDepth)a+=1.35;if(zbuf[i+oy]>z+unitDepth)a+=.6;
     if(zbuf[i-(oy+o)]>z+unitDepth)a+=1;
     shade*=1-.075*a;
    }
    if(shade<1)pixels[i]=0xff000000|((p&255)*shade)|(((p>>8&255)*shade)<<8)|(((p>>16&255)*shade)<<16)
   }
   g.putImageData(image,0,0);return canvas
  }
  return {start,draw,finish}
 };
 const flightBuffers=[],stage=makeBuffer();
 function preview(type,spin){
  // Keep the source pixels of simultaneous throws of different types independent.
  const tiny=flightBuffers[type]??(flightBuffers[type]=makeBuffer());
  const n=132;
  tiny.start(n,n,n*.68,n*.5,0,.18);
  const q=spin*tau;
  let yaw=type===2?-.26:type===1?.12:.43;
  let tilt=type===2?-.32:type===0?.35:-.08;
  tiny.draw(big[type],1,0,0,0,1,yaw+q*.91,tilt+q*.52,(type===2?-.20:type===1?-.32:.06)+q*.81);
  return tiny.finish(2.2,0,.18)
 }
 function throwOne(type,p,x,y,r){
  const img=preview(type,p);
  let width=r*(type===2?1.99:1.86);
  ctx.drawImage(img,x-width/2,y-width/2,width,width)
 }
 // Nested rings close the core and stagger the upper rows between adjacent fruits.
 function build(item){
  const list=[],isPaper=item===2;
  function ring(row,radius,count,y,size,phase,outer){
   for(let j=0;j<count;j++){
    const i=list.length+1,seed=i+item*697;
    let heading=j*tau/count+phase+(rand(seed+86)-.5)*.11;
    let dist=radius+(rand(seed+28)-.5)*.118;
    const s=size*(.938+.124*rand(seed+31));
    let yaw=rand(seed+42)*tau,pitch=(rand(seed+58)-.5)*1.74,roll=(rand(seed+183)-.5)*1.95;
    if(item===0&&i%3!==0){
     yaw=heading+(rand(seed+1)-.5)*1.6;
     pitch=.25+rand(seed+59)*.99;roll=(rand(seed+18)-.5)*1.16
    }
    if(item===1){
     yaw=heading+rand(seed+8)*.88-.44;
     pitch=rand(seed+140)*.95-.21;roll=(rand(seed+12)-.5)*1.38
    }
    if(isPaper){
     yaw=heading+rand(seed+67)*.67-.335;pitch=outer?(-.45-rand(seed+23)*.68):(-1.4+rand(seed+59)*.35);
     roll=(rand(seed+15)-.5)*.78
    }
    let by=y+(rand(seed+94)-.5)*(row===0?.033:.17);
    if(!row&&item===1)by=s*(.51-.093*(sin(pitch)**2+sin(roll)**2));
    if(!row&&item===0)by=s*.438;
    if(!row&&isPaper)by=Math.max(.13,s*(.465*cos(pitch)+.286*Math.abs(sin(roll))+.036));
    list.push({i,heading,dist,y:by-1.65,size:s,yaw,pitch,roll,
     delay:row*(isPaper?.084:.129)+rand(seed+176)*.102,seed,
     tint:(outer?1:.91)*(.94+.116*rand(seed+365)),
     model:isPaper?versions[i%3]:small[item]})
   }
  }
  if(!isPaper){
   const egg=item===1;
   const tiers=egg?[[1.43,13,.39],[1.31,12,1.035],[1.04,10,1.69],[.76,7,2.34],[.39,4,2.95],[0,1,3.44]]:
    [[1.45,12,.36],[1.29,11,.972],[1.04,9,1.59],[.83,7,2.20],[.475,4,2.78],[0,1,3.32]];
   tiers.forEach(([r,n,y],j)=>{
    let size=egg?.946:.839;
    ring(j,r,n,y,size,j*.325,true);
    if(r>1)ring(j,r-.68,Math.max(3,n-6),y+.084,size,j*.28+.19,false);
    if(r>.64)ring(j,0,1,y+.09,size,0,false)
   })
  }else{
   for(let j=0;j<9;j++){
    let r=1.50-1.28*(j/8)**1.7;
    ring(j,r,Math.max(3,Math.ceil(8.95*r)),.34+.37*j,1.11,j*.79,true);
    if(j%2===0||j>5)ring(j,Math.max(0,r-.73),r>.8?6:1,.53+.37*j,1.14,j*.63,false)
   }
  }
  return list
 }
 const piles=[build(0),build(1),build(2)];
 let cached=null,cacheKey='';
 function shadow(x,y,s,alpha){
  ctx.save();ctx.globalAlpha=alpha;
  local(x,y,1,()=>{
   ctx.scale(1,.184);
   let g=ctx.createRadialGradient(0,0,s*.7,0,0,s*2.36);
   g.addColorStop(0,'#5e2f20bb');g.addColorStop(.58,'#73371885');g.addColorStop(1,'#80431b00');
   oval(0,0,2.4*s,2.4*s,g)
  });
  ctx.restore()
 }
 function stink(x,y,s,t,alpha){
  for(let side of [-1,1])for(let j=0;j<2;j++){
   let f=(t*.69+.49*j+.12*side+1)%1;
   ctx.save();ctx.globalAlpha=sin(pi*f)*alpha;
   const pts=[];
   for(let i=0;i<22;i++)pts.push([x+s*side*(1.22+j*.36+.055*sin(i*.36+t*4)),y-s*(1.93+f*.68+i*.03)]);
   line(pts,'#4e6229',s*.062);line(pts,'#bdde4d',s*.034);
   ctx.restore()
  }
 }
 function heap(kind,time,x,s,release){
  // A shallow downwards view reveals the far rim and each layer of the heap.
  const single=kind===3,dt=time-dropTime,fall=clamp(time/dropTime,0,1);
  const rest=single?dt>.66&&release===0:time>1.43&&release===0;
  const fade=1-clamp((release-.39)/.61,0,1);
  if(!fade)return;
  const foot=sh*.5+1.65*s,angle=cam.a;
  const detailed=rest&&!fingers.size&&!resetting;
  const ratio=Math.min(detailed?Math.max(1.5,dpr):Math.max(.84,dpr*.75),Math.sqrt((detailed?2350000:750000)/(sw*sh)));
  const w=Math.ceil(sw*ratio),h=Math.ceil(sh*ratio);
  const key=[kind,angle,s,w,h].join('/');
  const spring=dt<0?0:Math.exp(-dt*6.2)*sin(dt*22);
  if(single){
   shadow(x,foot,s*(.36+.64*fall+.25*spring),fade*(.18+.82*fall*fall));
   if(dt<0){
    const base=mix(-.39*s,foot,fall*(.18+.82*fall));
    for(let j=0;j<10;j++){
     const dir=j%2?1:-1,ox=x+dir*s*(1.98+.13*(j%5));
     const oy=base-s*(.24+((fall*4+rand(j)*2)%1)*2.12);
     line([[ox,oy],[ox,oy-s*(.24+.5*rand(j+23))]],'#fffdf1cd',s*(.014+.022*rand(j+13)));
    }
   }
  }else shadow(x,foot,s,fade*clamp((time-.15)*4,0,1));
  if(!rest||cacheKey!==key){
   stage.start(w,h,s*ratio,h*.5,angle,.198);
   if(single){
    const sx=(1+.19*spring)*(1+.18*release),sy=(1-.31*spring)*(1-.987*(1-(1-release)**3));
    const bottom=-1.65+(sh*.5/s+2.38)*(1-fall*(.18+.82*fall));
    stage.draw(big[3],1,0,bottom+sy*1.926,0,3.85,.24+(1-fall)*1.47,0,0,1,sx,sy)
   }else{
    for(const ob of piles[kind]){
     const {i,heading,dist,size,y,yaw,pitch,roll,delay,model,tint,seed}=ob;
     const duration=.36+rand(seed+4)*.066,elapsed=time-delay;
     if(elapsed<0)continue;
     let v=clamp(elapsed/duration,0,1),remain=1-v,flight=(1-v*v);
     const post=Math.max(0,elapsed-duration);
     const bounce=post<.287?.145*Math.abs(sin(post*22))*Math.exp(-post*8.2):0;
     const burst=release*(.81+rand(seed+565)*.41),r=dist+burst*(2.23+rand(seed)*2.8)+(rand(seed+91)-.5)*1.38*remain-.29*bounce;
     const py=mix(sh*.5/s+1.1,y,1-flight)+bounce+burst*(1.76+rand(seed+56)*2.2)-burst*burst*7.8;
     const flutter=kind===2?.69*sin(v*10+seed)*remain:0;
     stage.draw(model,i,sin(heading)*r,py,cos(heading)*r,size,
      yaw+remain*(2.74+rand(seed)*3)+burst*4,
      pitch+remain*3.66+flutter+burst*5.8+bounce*1.21,
      roll+(rand(seed+15)-.5)*(remain*8+burst*7)+flutter,tint)
    }
   }
   const mask=!single&&(time<1.12||release>0)?{
    dx:x-sw*.5,sink:release?3*clamp(1-release*5,0,1):3*clamp((time-.78)/.32,0,1)
   }:null;
   cached=stage.finish(s*ratio*(single?.025:.012),s*ratio*.044,single?.19:.083,mask);
   cacheKey=rest?key:''
  }
  ctx.save();ctx.globalAlpha=fade;
  ctx.imageSmoothingQuality="high";ctx.drawImage(cached,x-sw*.5,0,sw,sh);ctx.restore();
  if(single&&dt>=0&&dt<.45){
   const u=dt/.45;
   ctx.save();ctx.globalAlpha=1-u*u;
   for(let j=0;j<16;j++){
    let dir=j%2?1:-1,r=s*(.065+.105*rand(j+6))*(1-u);
    let dx=dir*s*(1.62+(1.1+rand(j))*u),dy=s*(.10-(.6+rand(j))*4*u*(1-u));
    oval(x+dx,foot+dy,r*1.34,r,'#fff3c4','#c08d49',r*.14)
   }
   ctx.restore()
  }
  if(single||kind===1)stink(x,foot,s,time,fade*clamp(dt*4,0,1));
 }
 return {throwOne,heap}
})();
