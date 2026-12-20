// CPU Z-buffer, interpolated lighting. Vertices are expressed in normalized AP, DV, ML axes.
const views=[{yaw:-.27,tilt:.14,scale:1},{yaw:-.28,tilt:.21,scale:1}];
const painted=[[255,182,53],[46,222,200],[241,123,90],[195,155,255]];
const modelCache=new Map();
function decodeMesh(enc){
 if(modelCache.has(enc))return modelCache.get(enc);
 const unpack=(s,ArrayType)=>new ArrayType(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const v=Float32Array.from(unpack(enc[0],Int16Array),x=>x/24000),f=unpack(enc[1],Uint16Array),norm=new Float32Array(v.length);
 for(let i=0;i<f.length;i+=3){
  const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
  let u=v[b]-v[a],w=v[b+1]-v[a+1],t=v[b+2]-v[a+2],x=v[c]-v[a],y=v[c+1]-v[a+1],z=v[c+2]-v[a+2];
  let nx=w*z-t*y,ny=t*x-u*z,nz=u*y-w*x;
  for(const j of [a,b,c]){norm[j]+=nx;norm[j+1]+=ny;norm[j+2]+=nz}
 }
 for(let j=0;j<v.length;j+=3){let d=Math.hypot(norm[j],norm[j+1],norm[j+2])||1;norm[j]/=d;norm[j+1]/=d;norm[j+2]/=d}
 let result={v,f,norm,P:new Float32Array(v.length/3*4)};
 modelCache.set(enc,result);return result;
}
function drawModel(canvas,idx,drag=false){
 let w=drag?400:Math.max(620,Math.min(1350,Math.round(canvas.clientWidth*2))),h=Math.round(w*.58);
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),pix=ctx.createImageData(w,h),rgba=pix.data;
 const {yaw,tilt,scale}=views[idx],cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 const ratio=h*scale*(idx?.72:.68);
 const geo=idx?scans.mouse:scans.human;
 let db=new Float32Array(w*h).fill(-8);
 function layer(k,overlay){
  const {v,f,norm,P}=decodeMesh(geo.mesh[k]);
  for(let a=0,b=0;a<v.length;a+=3,b+=4){
   let x=v[a],y=v[a+1]-(idx?0:.125),z=v[a+2],u=z*cs-x*sn;
   P[b]=w*.5+ratio*(x*cs+z*sn);P[b+1]=h*.5+ratio*(y*ct-u*st);P[b+2]=u*ct+y*st;
   let X=norm[a]*cs+norm[a+2]*sn,U=norm[a+2]*cs-norm[a]*sn,Y=norm[a+1]*ct-U*st,Z=U*ct+norm[a+1]*st;
   let diff=(Z<0?-1:1)*(-.32*X-.56*Y+.76*Z);
   P[b+3]=.45+.48*diff+.07*Math.abs(Z);
  }
  for(let f0=0;f0<f.length;f0+=3){
   if(overlay && Math.abs(cs)>.35 && v[f[f0]*3+2]*cs<0)continue;
   let a=4*f[f0],b=4*f[f0+1],c=4*f[f0+2],x=P[a],y=P[a+1],dx=P[b]-x,dy=P[b+1]-y,ex=P[c]-x,ey=P[c+1]-y,det=dx*ey-dy*ex;
   if(Math.abs(det)<.001)continue;
   let l=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),r=Math.min(w-1,Math.floor(x+Math.max(0,dx,ex)));
   let top=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),bottom=Math.min(h-1,Math.floor(y+Math.max(0,dy,ey)));
   for(let j=top;j<=bottom;j++)for(let i=l;i<=r;i++){
    let s=((i-x)*ey-(j-y)*ex)/det,t=((j-y)*dx-(i-x)*dy)/det,o=1-s-t;
    if(s<-.0001||t<-.0001||o<-.0001)continue;
    let dep=P[a+2]*o+P[b+2]*s+P[c+2]*t,at=j*w+i;
    if(dep<db[at])continue;
    db[at]=dep;
    let val=Math.max(.08,P[a+3]*o+P[b+3]*s+P[c+3]*t),p=4*at;
    if(overlay){
     let factor=.72+val*.36;
     rgba[p]=overlay[0]*factor;rgba[p+1]=overlay[1]*factor;rgba[p+2]=overlay[2]*factor;
    }else{
     let lum=(.84+dep*.24)*val;
     rgba[p]=17+lum*211;rgba[p+1]=34+lum*206;rgba[p+2]=49+lum*200;
    }
    rgba[p+3]=255;
   }
  }
 }
 layer(0,null);
 if(!drag){
  let jump=Math.ceil(h*.017);
  for(let j=jump;j<h-jump;j++)for(let i=jump;i<w-jump;i++){
   let p=j*w+i;if(db[p]===-8)continue;
   let dark=0;for(let q of [p-jump,p+jump,p-jump*w,p+jump*w])dark+=Math.max(0,Math.min(.12,db[q]-db[p]-.04));
   let m=1-dark;rgba[p*4]*=m;rgba[p*4+1]*=m;rgba[p*4+2]*=m;
  }
 }
 // Depth reset deliberately projects the internal label over the exterior. Never imply surface exposure.
 db.fill(-8);
 let z=state.zone;
 if(state.showRegion){
  if(!idx)layer(z+1,painted[z]);
  else if(z<2)layer(1,painted[0]);
  else if(z===2){layer(2,painted[1]);layer(3,painted[2])}
 }
 ctx.putImageData(pix,0,0);
}
function mountViews(){
 $$('.brainCanvas').forEach((c,i)=>{
  let last=null,raf;
  const paint=drag=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>drawModel(c,i,drag))};
  drawModel(c,i);
  c.onpointerdown=e=>{last=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{
   if(!last)return;
   views[i].yaw+=(e.clientX-last[0])*.012;
   views[i].tilt=Math.max(-1.56,Math.min(1.56,views[i].tilt-(e.clientY-last[1])*.012));
   last=[e.clientX,e.clientY];paint(true);
  };
  c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>{last=null;paint(false)};
  c.onkeydown=e=>{
   let k=e.key;if(!k.startsWith('Arrow'))return;e.preventDefault();
   views[i].yaw+=k==='ArrowRight'?.15:k==='ArrowLeft'?-.15:0;
   views[i].tilt+=k==='ArrowUp'?.15:k==='ArrowDown'?-.15:0;paint(false);
  };
 });
}
function adjustView(i,what){
 const v=views[i];
 if(what==='reset')Object.assign(v,{yaw:-.27,tilt:.14,scale:1});
 else if(what==='turn')v.yaw+=Math.PI/4;
 else v.scale=Math.max(.6,Math.min(2.25,v.scale*(what==='more'?1.2:1/1.2)));
 drawModel($$('.brainCanvas')[i],i);
}

