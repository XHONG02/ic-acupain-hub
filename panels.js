const profiles=()=>list().filter(d=>d.ch==='A'||d.ch==='B');
function radar(parts){
 const point=(j,r)=>[200+r*Math.sin(j*Math.PI*.4),139-r*Math.cos(j*Math.PI*.4)];
 const poly=(vals,c='#dbe6ee',w=1,extra='')=>`<polygon points="${vals.map((v,j)=>point(j,v||0).join(',')).join(' ')}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="${w}" ${extra}/>`;
 return svg(400,273,[20,40,60,80,100].map(r=>poly(Array(5).fill(r))).join('')+
 dims.map((v,j)=>line(200,139,...point(j,100))+txt(...point(j,125),v,'middle','#415772',14,600)+txt(...point(j,125).map((a,i)=>a+i*17),parts[j]===null?'—':Math.round(parts[j]),'middle','#157493',14,700)).join('')+
 poly(Array(5).fill(85),'#bb8c36',1.6,'stroke-dasharray="5 4"')+
 (!parts.includes(null)?poly(parts,'#197fa2',2.7,'style="fill-opacity:.2"'):'')+
 parts.map((v,j)=>v==null?'':`<circle cx="${point(j,v)[0]}" cy="${point(j,v)[1]}" r="4" fill="#17799d" stroke="white"/>`).join(''),'五维质量雷达图');
}
function quality(){
 let d=find(state.profile),k=0,v=values(d);
 return `<div class="split quality"><article class="card">${head('研究条目评价',b('restore',icon('reset',15)+'还原','link'))}
 <select id="profile" aria-label="评分对象">${profiles().sort((a,b)=>(b.demo!=null)-(a.demo!=null)).map(p=>`<option value="${p.id}" ${p.id===d.id?'selected':''}>${p.id} · ${p.name}${p.demo!=null?'（模拟数据）':''}</option>`).join('')}</select>
 <div class="scorelegend">3 充分　2 部分　1 薄弱　0 缺失　NR 未报告　NA 不适用</div>
 ${questions.map((qs,i)=>`<div class="dim"><b>0${i+1}　${dims[i]}</b><span>${weights[i]}%</span></div>${qs.map(label=>{
 const idx=k++;
 return `<div class="question ${label.startsWith('★')?'star':''}"><span>${label}</span><div class="rating">${[3,2,1,0,'NR','NA'].map(s=>b('rate:'+idx+':'+s,s,v[idx]===s?'chosen':'',label+' '+s)).join('')}</div></div>`;
 }).join('')}`).join('')}</article><div id="scores">${summaryScore()}</div></div>`;
}
function summaryScore(){
 let d=find(state.profile),v=values(d),r=score(v);
 let pool=profiles().filter(p=>(d.demo!=null)===(p.demo!=null)&&p.ch===d.ch),base=sum(pool.map(p=>score(values(p)).total||0));
 let pending=v.filter(x=>x===null).length,missing=v.filter(x=>x==='NR').length;
 return `<article class="card">${head('实时质量评价',d.demo!=null?chip('模拟数据',2):chip('本地试算'))}
 <div class="metricrow"><div>加权总分<strong>${r.total==null?'—':r.total.toFixed(1)} ${chip(r.grade,1)}</strong></div><div>报告完整率<strong>${pct(r.coverage)}</strong></div><div title="同一来源及粒度下当前得分除以已评级研究的得分之和">可信度 ωᵢ<strong>${r.total!=null&&base?(r.total/base).toFixed(3):'—'}</strong></div></div>
 ${radar(r.parts)}<div class="key">${dot(colors[0])}当前研究　${dot('#bb8c36')}参照线 85 分</div>
 <div class="note">${pending?'尚未评阅 '+pending+' 项。':''}${missing?'未报告 '+missing+' 项，单列为报告透明度缺口。':'未报告 0 项。'}${r.total==null?'须完成评阅、每维有分且完整率至少 70% 方可评级。':'NA 与 NR 不参与维度均分。'}<br>试行权重 · AHP 判断矩阵待专家提供，CR 待检验（目标 &lt; 0.10）。</div>
 ${!state.demo?b('examples','使用模拟数据试算 '+icon('arrow',15),'link'):''}</article>
 <article class="card deductions">${head('扣分与未报告记录',b('toD','查看证据 '+icon('arrow',14),'link'))}<div class="logs">${v.map((s,j)=>s===null||s===3||s==='NA'?'':`<div>${questions.flat()[j]}${chip(s==='NR'?'NR · 未报告':'条目扣 '+(3-s)+' 分',s==='NR'?2:0)}</div>`).join('')||'暂无扣分或未报告记录。'}</div></article>`;
}
function scatter(){
 let a=sim[+state.noise],src=state.mapped?a.mapped:a.source;
 return svg(540,187,range(6).map(i=>line(35+96*i,7,35+96*i,163)+txt(35+96*i,181,+(i*2.4-3.2).toFixed(1))).join('')+range(5).map(i=>line(35,9+38*i,515,9+38*i)+txt(22,14+38*i,5-2*i)).join('')+[src,a.target].map((points,i)=>points.map(p=>`<circle cx="${35+(p.x+3.2)*40}" cy="${9+(5-p.y)*19}" r="${i?4:3.5}" fill="${colors[1-i]}" fill-opacity=".7" stroke="white" stroke-width=".6"/>`).join('')).join(''),'合成二维特征投影');
}
const gapnames=['证据不足','机制空白','转化空白','调控空白','已有复刻','待评价','单列','不适用'];
function assess(z,f){
 const rows=inCell(z,f);
 const eligible=rows.filter(e=>['A','B'].includes(grade(e.d)));
 const has=role=>eligible.some(e=>e.d.role===role);
 const c=has('clinical'),a=has('causal'),v=has('replication');
 const gap=z===3?6:!optionsByMetric[state.metric].includes(f)?7:c&&a?(v?4:3):c?1:a?2:rows.length?5:0;
 const strength=sum(eligible.filter(e=>e.d.role==='clinical'||e.d.role==='causal').map(e=>score(values(e.d)).total));
 return {gap,strength,rows,z,f,flags:[c,a,v]};
}
function summaryMeta(rows){
 const group=rows.filter(e=>e.d.role==='clinical'&&e.d.ch==='A'&&e.endpoint==='疼痛变化 SMD'&&e.se>0&&Number.isFinite(e.y)&&['A','B'].includes(grade(e.d)));
 const ids=new Set(),data=group.filter(e=>!ids.has(e.d.id)&&ids.add(e.d.id));
 const fit=meta(data);
 if(!fit)return {data};
 const w=data.map(e=>1/e.se**2),y=sum(data.map((e,i)=>w[i]*e.y))/sum(w);
 const Q=sum(data.map((e,i)=>w[i]*(e.y-y)**2)),I2=Q>0?Math.max(0,(Q-data.length+1)/Q):0;
 return {data,fit,Q,I2};
}
function forest(rows){
 const {data,fit,Q,I2}=summaryMeta(rows);
 if(!data.length)return '<p>暂无同结局的 A 通道临床效应量可供合并。</p>';
 const all=fit?[...data,fit]:data;
 const x=v=>100+(v+1.25)*150;
 const bottom=all.length*31+18;
 return svg(445,bottom+26,line(x(0),2,x(0),bottom,'#a8b6c5',1,'stroke-dasharray="4 4"')+[-1,-.5,0,.5].map(n=>txt(x(n),bottom+15,n)).join('')+all.map((r,i)=>{
 const y=i*31+18,c=r.d?colors[0]:colors[1],xx=x(r.y),a=x(r.y-1.96*r.se),b=x(r.y+1.96*r.se);
 return txt(0,y+4,r.d?r.d.id:'REML','start',c,13,600)+
 (r.d?line(a,y,b,y,c,2)+`<rect x="${xx-4}" y="${y-4}" width="8" height="8" fill="${c}"/>`:`<polygon points="${a},${y} ${xx},${y-7} ${b},${y} ${xx},${y+7}" fill="${c}"/>`)+txt(443,y+4,r.y.toFixed(2),'end',c);
 }).join(''),'同结局模拟标准化效应量森林图')+`<small>${fit?'SMD '+fit.y.toFixed(2)+'，95% CI ['+(fit.y-1.96*fit.se).toFixed(2)+', '+(fit.y+1.96*fit.se).toFixed(2)+']':'仅一条效应，不合并'}</small>`+
 (fit?`<div class="hetero">Q = ${Q.toFixed(2)}　 I² = ${pct(I2)}　 τ² = ${fit.tau.toFixed(3)}</div><small>仅 ${data.length} 项，异质性估计不稳定，不作发表偏倚检验。</small>`:'');
}
function evidence(){
 const {demo,zone:z,band:f,noise,mapped}=state,a=sim[+noise],idx=z*6+f;
 const matrix=range(24).map(n=>assess(Math.floor(n/6),n%6)),e=matrix[idx],entries=e.rows;
 const ranked=matrix.filter(r=>[1,2,3].includes(r.gap)).sort((x,y)=>y.strength-x.strength);
 const picks=ranked.filter(r=>r.gap===3);
 const related=records.filter(r=>r.areas.includes(z)&&r.freq.includes(f));
 return `<div class="two analysis"><article class="card">${head('通道 B · 特征分布',demo?seg('mapped',['对齐前','对齐后'],+mapped):chip('文献汇总'))}
 ${demo?scatter()+'<div class="key">'+dot(colors[0])+'人 · 38　'+dot(colors[1])+'鼠 · 76　合成特征 1 × 2</div>':'<div class="note">公开文献没有可用于对齐的个体特征。可用两组合成数据比较分布与预测性能。</div>'+b('mode:1','运行模拟分析','primary')}</article>
 <article class="card">${head('负迁移监测',demo?chip(a.fail?'已回退至单域模型':'未触发回退',a.fail?4:1):chip('未运行'))}
 ${demo?`<div class="metricrow"><div>单域准确率<strong>${pct(a.base)}</strong></div><div>迁移准确率<strong>${pct(a.test)}</strong></div><div>线性 MMD²<strong>${a.before.toFixed(1)} → ${a.after.toFixed(1)}</strong></div></div><div class="note ${a.fail?'danger':'safe'}">${icon('shield')} ${a.fail?'留一准确率下降。已停用迁移模型，禁用代理结果。':'域间差异下降，留一准确率持平，未证实性能提高。'} 当前采用 ${pct(a.fail?a.base:a.test)}。</div>${b('noise',icon('pulse')+(noise?'恢复常规输入':'模拟强异质输入'),'outline')} <small> 模拟数据 · 种子 1731</small>`:'<p>若目标域留一准确率下降或域间差异升高，回退到单域模型。迁移结果不进入直接效应合并。</p><small>当前没有可验证迁移性能的配对特征。</small>'}</article></div>
 <div class="split matrix"><article class="card">${head('IC 亚区 × 振荡频段',demo?chip('模拟数据',2):chip('公开文献'))}
 <div class="matrixFilters">${seg('time',times,state.time)}${seg('metric',metrics,state.metric)}</div>
 <div class="heat"><span>亚区</span>${bands.map(s=>'<b>'+s+'</b>').join('')}${range(4).map(j=>'<b>'+romans[j]+' 区</b>'+range(6).map(k=>{
 const n=j*6+k,r=matrix[n];
 const label=['—','机制','转化','调控','复刻','待评','单列','不适用'][r.gap];
 const contents=label+(r.gap>=6?'':`<span>${r.flags.map((has,l)=>dot(has?colors[l]:'#cad6dc')).join('')}</span>`);
 return r.gap===7?'<span class="naCell">不适用</span>':b('cell:'+n,contents,'g'+r.gap+(idx===n?' selected':''),romans[j]+'区 '+bands[k]+' '+gapnames[r.gap]);
 }).join('')).join('')}</div>
 <div class="key wrap">${[1,2,3,4].map(i=>'<span class="g'+i+'">'+gapnames[i]+'</span>').join('')}</div>
 <small>圆点依次为临床、动物因果、调控复刻。空格表示无符合条件的证据。IV 区不做同源推断。</small></article>
 <article class="card forest">${head('IC '+romans[z]+' 区 · '+bands[f],chip(gapnames[e.gap],e.gap===3?2:0))}
 <small>${times[state.time]}　${metrics[state.metric]}　${demo?'模拟数据':'公开文献'}</small>
 ${z===3?'<div class="note">IV 区仅标记认知调控功能。未指定鼠侧同源区，不判定机制、转化或调控空白。</div>':entries.length?`<h3>A 通道 · 疼痛变化 SMD 与 95% CI</h3>${forest(entries)}<div class="row wrap refs">${entries.map(o=>b('open:'+o.d.id,o.d.id+' · '+o.d.ch,'link')).join('')}</div><small>${a.fail?'代理结果已禁用。':'B 通道仅用于单独的特征分析。'}动物与调控研究不并入临床效应。</small>`:`<p>当前组合没有可合并的配准效应量。</p>${related.map(r=>b('open:'+r.id,'候选线索 · '+r.id,'link')).join('')}<div class="note">缺少分区配准、匹配时间窗或可比结局时，不将缺失解释为研究空白。</div>`}</article></div>
 <article class="card targets">${head('研究空白清单',demo?chip('模拟分析',2):chip('公开文献'))}
 ${ranked.length?[3,1,2].map(g=>`<div class="row wrap"><strong>${gapnames[g]}</strong>${ranked.filter(r=>r.gap===g).map(r=>b('cell:'+(r.z*6+r.f),'IC '+romans[r.z]+' · '+bands[r.f],'outline')).join('')||'—'}</div>`).join(''):'当前没有满足规则的可排序证据。'}
 <p>${picks.length?'优先复核 IC '+romans[picks[0].z]+' 区 · '+bands[picks[0].f]+'。按合格临床与因果研究试算分数之和排序。':''}此处不构成调控处方或正式 GRADE 评级。</p></article>`;
}
