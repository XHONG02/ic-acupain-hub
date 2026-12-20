const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length;
function score(v){
 let k=0,n=0,m=0;
 const parts=questions.map(items=>{
  let sub=v.slice(k,k+=items.length),valid=sub.filter(Number.isFinite);
  n+=valid.length;m+=sub.filter(x=>x!=='NA').length;
  return valid.length?mean(valid)*100/3:null;
 });
 const coverage=m?n/m:0,ok=!v.includes(null) && coverage>=.7 && !parts.includes(null);
 const total=ok?+sum(parts.map((x,i)=>weights[i]*x/100)).toFixed(6):null;
 return {parts,coverage,total,grade:!ok?'暂缓':total>=85?'A':total>=70?'B':total>=55?'C':'D'};
}
// 单截距随机效应模型，最小化限制似然负对数
function meta(rows){
 if(rows.length<2)return null;
 function fit(t){
  let w=rows.map(r=>1/(r.se**2+t)),sw=sum(w),y=sum(rows.map((r,i)=>r.y*w[i]))/sw;
  const loss=Math.log(sw)+sum(rows.map((r,i)=>w[i]*(r.y-y)**2-Math.log(w[i])));
  return {loss,y,se:1/Math.sqrt(sw),tau:t};
 }
 let a=0,b=1;
 for(let j=0;j<60;j++){
  let l=(2*a+b)/3,r=(a+2*b)/3;
  if(fit(l).loss<fit(r).loss)b=r;else a=l;
 }
 return fit((a+b)/2);
}
function alignment(noisy){
 let seed=1731;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const normal=()=>Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng());
 function sample(n,animal){
  return Array.from({length:n},(_,i)=>{
   let c=i%2,noise=normal(),x=(c-.5)*1.8+noise*.91,y=normal()*.85+.28*noise+(.5-c)*.85;
   return animal?{x:1.28*x+3.8,y:.82*y+.5*x+1.85,c:noisy?1-c:c}:{x,y,c};
  });
 }
 let target=sample(38,false),source=sample(76,true);
 // 协方差的 Cholesky 分解，先白化源域再按目标域协方差着色
 function stats(arr){
  let x=mean(arr.map(p=>p.x)),y=mean(arr.map(p=>p.y));
  let a=Math.sqrt(mean(arr.map(p=>(p.x-x)**2))+1e-8);
  let b=mean(arr.map(p=>(p.x-x)*(p.y-y)))/a;
  let d=Math.sqrt(mean(arr.map(p=>(p.y-y)**2))-b*b+1e-8);
  return {x,y,a,b,d};
 }
 let from=stats(source);
 function mapTo(t){
  let to=stats(t);
  return source.map(p=>{
   let x=(p.x-from.x)/from.a,y=(p.y-from.y-from.b*x)/from.d;
   return {x:to.x+to.a*x,y:to.y+to.b*x+to.d*y,c:p.c};
  });
 }
 let mapped=mapTo(target);
 function mmd(a,b){
  let p=stats(a),q=stats(b);
  return (p.x-q.x)**2+(p.y-q.y)**2;
 }
 function accuracy(transfer){
  return mean(target.map((p,i)=>{
   let train=target.filter((_,j)=>i!==j);
   if(transfer)train=train.concat(mapTo(train));
   const dist=[0,1].map(c=>{
    let center=stats(train.filter(q=>q.c===c));
    return (p.x-center.x)**2+(p.y-center.y)**2;
   });
   return Number(+(dist[1]<dist[0])===p.c);
  }));
 }
 let before=mmd(source,target),after=mmd(mapped,target),base=accuracy(false),test=accuracy(true);
 return {target,source,mapped,before,after,base,test,fail:test<base||after>before};
}
const sim=[alignment(false),alignment(true)];
