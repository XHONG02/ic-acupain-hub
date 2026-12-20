function about(){
 return `<article class="card about"><h2>IC-AcuPain Hub　v0.1</h2><p>试验原型（非正式版）。用于研究方法试算，不提供诊疗建议。</p>
 <p>本库按临床、基础与转化研究整理针刺镇痛及相关神经科学文献。检索和评分在本地浏览器中完成。</p>
 <h3>研究路径</h3><p>从临床观测出发，考察动物因果机制和调控复刻的证据。人脑分区来自已发表的解剖与功能研究。跨物种对应关系为研究假设，仍需验证。</p>
 <h3>资源标准与边界</h3><p>通道 A 为文献汇总，通道 B 使用合成的个体特征。仅保存摘要，不含个体文件。按本地标识、版本、来源、亚区、频段、时间窗和指标组织，参考 FAIR、STRICTA、CONSORT 与 ARRIVE 2.0。未提供四分区配准的研究仅作候选线索。</p>
 <h3>试行赋分</h3><p>每维有效条目均分除以 3，换算至百分制。Sᵢ = Σ wₖsᵢₖ，权重按顺序为 15%、20%、20%、20%、25%。A ≥ 85，B ≥ 70，C ≥ 55，其余 D。NR 不计分但降低完整率，NA 从适用条目中排除。未完成评阅、有效条目不足适用项的 70% 或任一维无有效分时暂缓。ωᵢ = Sᵢ / Σ Sⱼ，文献与模拟数据、A 与 B 通道分别归一化，总分为零时权重未定义。刷新页面重置试算。</p>
 <h3>模拟数据与对齐算法</h3><p>对固定种子生成的单一候选同源层二维数据对齐，线性 MMD² 为均值差平方和。CORAL 以 Cholesky 分解白化并重新着色。逐折重新估计变换，使用最近类中心进行目标域留一验证。强异质输入反转源域标签。性能下降或 MMD² 上升即回退。未拟合完整 IC 同源约束模型。</p>
 <h3>证据判定与合并</h3><p>逐格核对配准、频段、时间窗与指标。仅计 A 或 B 级研究，需要明确的动物因果干预与调控复刻标签。临床合格而缺动物因果为机制空白，动物因果明确而缺临床为转化空白，两者齐备而缺调控复刻为调控空白。IV 区单列。研究条目评分不代表正式 GRADE 证据等级。</p>
 <p>只合并 A 通道内同一结局的临床直接效应，按研究编号去重。采用 REML 随机效应模型和正态近似 95% 置信区间。Q、I²、τ² 仅供探索。B 通道的模拟分类结果不作为效应量。未实施正式贝叶斯合并、专家复核或临床验证。</p>
 <h3>数据字典</h3><dl class="dictionary">${[
 ['id / source','研究编号和原始出处。SIM 为合成记录。TR-002 合列两篇综述，按一条资源计数。'],
 ['ch / role','A 文献汇总，B 个体特征。分别标记临床、动物因果、动物观察与神经调控复刻。'],
 ['z / registered','人岛叶 I–IV 区及配准状态。文献候选标签只支持检索。鼠侧采用 Allen 原生脑区。'],
 ['f / t / m','电生理 δ 至 γ，BOLD slow-4/5。按即时、短时、长时与功率、PLV、功能连接、BOLD 振幅分层。'],
 ['NR / NA','未报告者计入完整率分母，不适用者排除。未评阅条目单列，未完成不评级。'],
 ['y / se','标准化均数差及其标准误。模拟合并的结局为疼痛变化。'],
 ['revision / seed','v0.1 · 1731。每次刷新恢复初始试算。']
 ].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
 <h3>图谱与组织学来源</h3>
 <p>人脑参考 <a href="https://github.com/templateflow/tpl-MNI152NLin2009cAsym" target="_blank" rel="noopener">MNI ICBM 152 2009c 非对称模板</a>，按 T1 信号、灰质概率及脑掩膜提取近似脑表面。人岛叶轮廓据 <a href="https://github.com/LBCN-Stanford/Nature2026" target="_blank" rel="noopener">Quabs 等（2026）分区数据</a>计算。公开图形为降采样网格及选定断面，不含原始体文件。</p>
 <p>Image credit: Allen Institute. <a href="https://brain-map.org/support/tutorials/intro-to-the-adult-mouse-atlas" target="_blank" rel="noopener">Allen Mouse Brain Atlas</a>，CCFv3 25 μm 模板与 2017 分区标注，<a href="https://doi.org/10.1016/j.cell.2020.04.007" target="_blank" rel="noopener">Wang 等，Cell 2020</a>。本页显示衍生表面和群体均值冠状重切面，供非商业科研参考。小鼠 AId、AIv、AIp 依次为无颗粒岛叶背、腹、后部。两物种独立空间，不能由颜色推定同源或用于立体定位。</p>
 <p>小鼠组织荧光原图取自 <a href="https://doi.org/10.7554/eLife.55585" target="_blank" rel="noopener">Gehrlach 等，eLife 2020，图 1 补图 1</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 展示，未改变图像内容。</p>
 <details><summary>模板版权与许可</summary><p class="license">SPDX-License-Identifier: LicenseRef-HPND-MNI Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. Permission to use, copy, modify, and distribute this software and its documentation for any purpose and without fee is hereby granted, provided that the above copyright notice appear in all copies. The authors and McGill University make no representations about the suitability of this software for any purpose. It is provided "as is" without express or implied warranty. The authors are not responsible for any data loss, equipment damage, property loss, or injury to subjects or patients resulting from the use or misuse of this software package.</p></details>
 <h3>资料与参考文献</h3>${records.map(r=>b('open:'+r.id,r.id+'　'+r.ref,'ref')).join('')}</article>`;
}
function openRecord(id){
 let d=find(id),dlg=$('#drawer');dlg.className='';
 dlg.innerHTML=`<div class="head">${chip(libs[d.lib]+'子库',d.lib)}${b('close',icon('close',21),'square','关闭')}</div>
 <h2>${d.name}</h2>${d.demo!=null?chip('模拟数据',2):chip('公开文献',1)}
 <p>${d.note}</p><hr/>${[['资源标识',d.id],['数据粒度',channel(d)],['类型',d.kind],['IC 亚区',region(d)],['频段',d.freq.map(f=>bands[f]).join(' / ')||'未指定'],['质量试算',grade(d)],['来源',d.ref],['分区状态',d.demo!=null?'合成标签':d.id==='CL-006'?'人体分区依据':'未核实四区配准'],['证据用途',d.demo!=null?d.kind:'文献线索，不进入效应合并']].map(([k,v])=>`<div class="field"><small>${k}</small><div>${v}</div></div>`).join('')}
 ${d.url?`<a href="${d.url}" target="_blank" rel="noopener noreferrer">查看原文 ↗</a>`:''}<hr/>
 ${['A','B'].includes(d.ch)?`<h3>继续分析</h3><div class="row wrap">${['功能图谱','质量评价','证据整合'].map((l,i)=>b('go:'+d.id+':'+(i+1),l+icon('arrow',14),i===0?'primary':'outline')).join('')}</div><p><small>未定位资源仅关联研究编号，保留当前浏览的亚区。试算不改变文献原始结论。</small></p>`:''}`;
 dlg.showModal();
}
function setMode(on){
 state.demo=on;state.filters[4]=0;if(!on&&+state.filters[1]===2)state.filters[1]=0;
 if(!on){if(state.selected.startsWith('SIM'))state.selected='';if(state.profile.startsWith('SIM'))state.profile='CL-001'}
 else if(!state.selected)state.profile='SIM-01';
}
function goTo(i){
 state.page=+i;window.scrollTo(0,0);
}
function focusRecord(id){
 let d=find(id);
 state.selected=id;state.profile=id;
 if(d.demo!=null){
  let row=synthetic.find(r=>r.d.id===id); if(!row)return;state.zone=row.z;state.band=row.f;state.metric=row.m;state.time=row.t;

 }else{
  if(d.areas.length)state.zone=d.areas[0];
  if(d.freq.length){state.band=d.freq[0];state.metric=state.band?0:3;}
  if(id==='CL-001'||id==='CL-002'){state.metric=3;state.band=0;state.time=0}
 }
}
function refreshTable(){
 $('#total').textContent=filtered().length+' 条';$('#results').innerHTML=results();
}
function scrollLib(){
 $('#library').scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-act]');
 if(!el)return;
 let [key,a,j]=el.dataset.act.split(':'),v=+a;
 switch(key){
 case 'page':goTo(v);break;
 case 'search':goTo(0);render();scrollLib();$('#query').focus();return;
 case 'open':openRecord(a);return;
 case 'close':$('#drawer').close();return;
 case 'go':$('#drawer').close();focusRecord(a);if(+j===3)setMode(a.startsWith('SIM'));goTo(j);break;
 case 'clear':state.selected='';break;
 case 'mode':setMode(!!v);break;
 case 'lib':case 'reset':state.filters=[v||0,0,0,0,0];state.limit=10;state.search='';render();scrollLib();return;
 case 'more':state.limit+=10;refreshTable();return;
 case 'examples':setMode(true);state.selected='';state.profile='SIM-01';break;
 case 'restore':delete state.profiles[state.profile];break;
 case 'rate':{
 let d=find(state.profile),answers=[...values(d)];answers[v]=isNaN(+j)?j:+j;
 state.profiles[d.id]=answers;
  el.parentNode.querySelectorAll('button').forEach(btn=>btn.classList.toggle('chosen',btn===el));
  $('#scores').innerHTML=summaryScore();return;
 }
 case 'toD':focusRecord(state.profile);setMode(state.profile.startsWith('SIM'));goTo(3);break;
 case 'cell':state.zone=Math.floor(v/6);state.band=v%6;break;
 case 'noise':case 'zoom':state[key]=!state[key];break;
 case 'view':adjustView(v,j);return;
 case 'slice':openAnatomy(a);return;
 case 'tissue':openAnatomy('tissue');return;
 case 'overlay':state.showRegion=!state.showRegion;break;
 case 'metric':setMetric(v);break;
 case 'band':setBand(v);break;
 case 'mapped':state[key]=!!v;break;
 default:state[key]=v;
 }
 render();
});
document.addEventListener('change',e=>{
 let t=e.target;
 if(t.id.startsWith('filter')){state.filters[+t.id.slice(-1)]=+t.value;state.limit=10;refreshTable()}
 if(t.id==='profile'){focusRecord(t.value);render()}
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){state.search=e.target.value;state.limit=10;refreshTable()}
});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#drawer').close();$('[data-act="search"]').click()}
});
$('#drawer').addEventListener('click',e=>{if(e.clientX<e.currentTarget.getBoundingClientRect().left)e.currentTarget.close()});
setMode(false);render();
