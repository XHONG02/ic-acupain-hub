const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const state={page:0,demo:false,search:'',filters:['','','','',''],limit:10,chart:0,chart2:0,zone:0,time:0,metric:0,band:5,showRegion:true,zoom:false,selected:'',noise:false,mapped:true,profiles:{},profile:'SIM-01'};
const colors=['#1d749d','#23886d','#c36936','#7255af'],nav=['数据总览','功能图谱','质量评价','证据整合','数据与方法'];
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 brain:'M12 6C12 1 5 1 5 6Q1 8 3 12Q0 18 6 19Q9 24 12 20V6C12 1 19 1 19 6Q23 8 21 12Q24 18 18 19Q15 24 12 20M5 6Q5 10 8 10M19 6Q19 10 16 10M6 19Q6 15 9 15M18 19Q18 15 15 15',
 score:'M5 4h3m8 0h3v17H5V4M8 2h8v5H8zM8 14l3 3 5-6',
 dots:'M5 5l7 13 7-13H5M8 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M15 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5M12 7v.5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 db:'M3 6a9 3 0 1 1 18 0 9 3 0 1 1-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 flask:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 transfer:'M3 7h17l-4-4M21 17H4l4 4',
 arrow:'M9 5l7 7-7 7',down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 close:'M5 5l14 14M19 5 5 19',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 shield:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'
};
const icon=(id,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const b=(act,label,cls='',title='')=>`<button type="button" data-act="${act}" class="${cls}" ${title?'title="'+title+'" aria-label="'+title+'"':''}>${label}</button>`;
const seg=(k,arr,val)=>`<div class="seg">${arr.map((a,i)=>b(k+':'+i,a,+val===i?'on':'')).join('')}</div>`;
const chip=(label,i=0)=>`<span class="chip tone${i}">${label}</span>`;
const dot=c=>`<i class="dot" style="background:${c}"></i>`;
const svg=(w,h,content,label,cls='')=>`<svg class="plot ${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-label="${label}">${content}</svg>`;
const txt=(x,y,t,a='middle',c='#50637a',s=13,bold=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="${s}" font-weight="${bold}">${t}</text>`;
const line=(x,y,x1,y1,col='#dce7ef',w=1,more='')=>`<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${w}" ${more}/>`;
const range=n=>Array.from({length:n},(_,i)=>i);
const pct=x=>(100*x).toFixed(1)+'%';
const list=()=>records.concat(state.demo?demos:[]);
const find=id=>[...records,...demos].find(x=>x.id===id);
const modeTag=()=>state.demo?chip('模拟数据',2):chip('公开文献',1);
const head=(title,tools='',desc='')=>`<div class="head"><div><h2>${title}</h2>${desc?'<small>'+desc+'</small>':''}</div>${tools}</div>`;
function header(){
 $('header').innerHTML=`<div class="bar"><div class="identity"><button data-act="page:0" class="brand"><svg viewBox="0 0 44 44" width="39" height="39"><rect width="44" height="44" rx="12" fill="#125672"/><path d="M5 23h7l4-10 6 19 5-24 4 15h8" stroke="white" stroke-width="2.5" fill="none" stroke-linejoin="round"/><circle cx="34" cy="12" r="3" fill="#5de0bb"/></svg>IC-AcuPain<span>Hub</span></button><span class="prototype">v0.1 · 试验原型（非正式版）</span></div><nav>${nav.map((n,i)=>b('page:'+i,icon(['grid','brain','score','dots','info'][i])+n,state.page===i?'active':'')).join('')}</nav><div class="tools">${b('search',icon('search',18)+'检索文献','outline','检索文献 (Ctrl+K)')}</div></div>`;
}
function title(i){
 const labels=['针刺镇痛研究数据库','岛叶跨物种功能图谱','研究质量评价','跨物种证据整合','数据与方法'];
 const sub=['临床研究、基础研究与神经调控文献','人岛叶功能分区与鼠候选区域的对应关系','五维评分与报告完整性','个体特征对齐与证据缺口分析','文献来源、评价规则与统计方法'];
 return `<div class="pageTitle"><div><h1>${labels[i]}</h1><small>${sub[i]}</small></div>${i===4?'':`<div class="row">${seg('mode',[dot('#229c78')+'公开文献','包含模拟数据'],+state.demo)}</div>`}</div>`;
}
function render(){
 header();
 const i=state.page;
 $('main').innerHTML=`<section id="panel${i}">${title(i)}${i&&i!==4&&state.selected?`<div class="context row">${chip('研究路径')} ${state.selected}　${find(state.selected).name}<div class="push row">${['图谱','赋分','证据'].map((t,j)=>b('page:'+(j+1),t,i===j+1?'link':'')).join('')}${b('clear',icon('close'),'','解除关联')}</div></div>`:''}${[overview,atlas,quality,evidence,about][i]()}</section>`;
 if(i===1)mountViews();
}
function wave(color,i){
 const curves=range(22).map(j=>{
  const pts=range(88).map(x=>{
   const u=x/87,t=j/21;
   let y=43+Math.sin(u*6.6+1.5+i*.45+t*1.65)*(7+18*u)+10*Math.sin(u*11+t*2+i*.6)+t*19;
   return (x?'L':'M')+(u*160).toFixed(1)+' '+y.toFixed(1);
  }).join('');
  return `<path d="${pts}" stroke="${color}" fill="none" opacity="${.18+(j%3)*.11}" stroke-width=".9"/>`;
 }).join('');
 return svg(160,85,curves,'','wave');
}
function overview(){
 let data=list();
 return `<div class="kpis">${['数据资源总量','临床子库','基础子库','转化子库'].map((n,i)=>{
 let rows=data.filter(r=>!i||r.lib===i-1),published=rows.filter(r=>r.demo==null).length;
 return b('lib:'+i,`<div class="row"><span class="kicon">${icon(['db','pulse','flask','transfer'][i],19)}</span>${n}</div><strong>${rows.length}</strong> 条<div class="detail">${state.demo?'公开文献 <b>'+published+'</b>　模拟 <b>'+(rows.length-published)+'</b>':['收录文献资源','人体影像与电生理','动物模型与机制','无创神经调控'][i]}</div>${wave(['#4166b5',...colors][i],i)}`,'kpi card k'+i,'筛选'+n);
 }).join('')}</div>
 <div class="two charts"><article class="card">${head('踝针 fMRI 研究 · 入组构成',chip('公开文献'))}${donut()}<div class="source">Xiang 等 · Front Neurosci 2021 ${b('open:CL-001','查看来源 '+icon('arrow',13),'link')}</div></article>
 <article class="card">${head('公开文献资源分布',seg('chart2',['按年份','按子库'],state.chart2))}${publicationChart()}<div class="source">合列综述按首篇发表年份归类。${b('page:4','参考文献','link')}</div></article></div>
 <article class="card library" id="library">${head('研究资源检索 <small id="total">'+filtered().length+' 条</small>',`<div class="row search">${icon('search')}<input type="search" aria-label="检索研究" placeholder="检索名称、编号、技术或来源" value="${esc(state.search)}" id="query"></div>`)}
 <div class="filters">${[['全部子库',...libs.map(l=>l+'子库')],['数据粒度','文献级 A',...(state.demo?['个体级 B']:[])],['IC 亚区',...romans.map(n=>'IC '+n+' 区')],['质量等级','A','B','C','D','待评'],...(state.demo?[['全部来源','公开文献','模拟数据']]:[])].map((arr,i)=>select('filter'+i,arr,state.filters[i])).join('')}${b('reset',icon('reset',15)+'重置','link')}<small class="push">${state.demo?'SIM 编号为模拟数据':'按研究名称或编号查阅来源'}</small></div>
 <div id="results">${results()}</div></article>`;
}
function select(id,arr,index){
 return `<select id="${id}" aria-label="${arr[0]}">${arr.map((t,i)=>`<option value="${i}" ${+index===i?'selected':''}>${t}</option>`).join('')}</select>`;
}
function donut(){
 let rows=[['慢性腰痛患者',27,colors[0]],['健康对照',25,colors[1]]];
 let offset=0;
 return `<div class="donut chartbody">${svg(200,188,rows.map(([label,v,c])=>{
 let n=v/52*452.39;
 let part=`<circle transform="rotate(-90 100 94)" cx="100" cy="94" r="72" fill="none" stroke="${c}" stroke-width="27" stroke-dasharray="${n-2.3} 453" stroke-dashoffset="${-offset}"><title>${label} · ${v} 例</title></circle>`;
 offset+=n;return part;
 }).join('')+txt(100,94,'52','middle','#183551',32,700)+txt(100,117,'入组人数',undefined,undefined,13),'52 名受试者')}
 <div class="legend">${rows.map(([l,v,c])=>`<div>${dot(c)}${l}<span>${v} 例</span><b>${pct(v/52)}</b></div>`).join('')}</div></div>`;
}
function publicationChart(){
 const byLib=state.chart2, keys=byLib?libs:[2019,2021,2024,2025,2026],width=510/keys.length;
 return `<div class="chartbody">${svg(560,185,line(18,152,543,152)+keys.map((k,i)=>{
  let n=records.filter(r=>byLib?r.lib===i:Number(r.ref.match(/20[0-9]{2}/)[0])===k).length;
  let x=25+(i+.5)*width,top=152-n*40,c=colors[byLib?i:0];
  return `<rect x="${x-25}" y="${top}" width="50" height="${n*40}" rx="5" fill="${c}"/>`+txt(x,top-9,n+' 条','middle',c,15,650)+txt(x,174,k,'middle','#35536a',14);
 }).join(''),'公开文献条目数')}</div>`;
}
function values(d){return state.profiles[d.id]|| (d.data_type==='demo_sample'?presets[d.lib]:Array(16).fill(null))}
function grade(d){let r=score(values(d));return r.grade==='暂缓'?'待评':r.grade}
function filtered(){
 const [a,ch,z,g,kind]=state.filters.map(Number);
 return list().filter(d=>(!kind||!state.demo||(kind===2)===(d.demo!=null))&&(!a||d.lib===a-1)&&(!ch||d.ch===['','A','B'][ch])&&(!z||d.areas.includes(z-1))&&(!g||grade(d)===['','A','B','C','D','待评'][g])&&[d.name,d.kind,d.ref,d.note,d.id].join(' ').toLowerCase().includes(state.search.trim().toLowerCase()));
}
const channel=d=>d.ch==='B'?'B · 个体级':d.ch==='A'?'A · 文献级':d.ch;
const region=d=>d.areas.length?d.areas.map(z=>romans[z]).join(' / ')+(d.id==='CL-001'||d.id==='CL-002'?' 候选':''):'未定位';
function results(){
 let rows=filtered();
 return `<div class="scroll"><table><thead><tr>${['资源编号','研究名称','子库','数据粒度','IC 亚区','技术 / 样本','质量',''].map(l=>'<th>'+l+'</th>').join('')}</tr></thead><tbody>${rows.slice(0,state.limit).map(d=>`<tr data-act="open:${d.id}"><td>${d.id}</td><td>${b('open:'+d.id,d.name,'record')} ${d.demo!=null?chip('模拟数据',2):''}</td><td>${chip(libs[d.lib],d.lib)}</td><td>${channel(d)}</td><td>${region(d)}</td><td>${d.kind}</td><td>${grade(d)}</td><td>${icon('arrow',15)}</td></tr>`).join('')}</tbody></table></div>${!rows.length?'<p class="empty">没有匹配的资源，请调整条件或重置筛选。</p>':''}${rows.length>state.limit?b('more','显示更多资源（剩余 '+(rows.length-state.limit)+' 条）','more'):''}`;
}
