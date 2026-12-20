const times=['0–30 min','24 h–7 d','≥4 周'],metrics=['功率','PLV','功能连接','BOLD 振幅'];
function filterUI(){
 return `<div class="semantics">${seg('time',times,state.time)}${seg('metric',metrics,state.metric)}${seg('band',bands,state.band)}</div>`;
}
function trace(animal){
 const {zone:z,time:t,metric:m,band:f}=state;
 const phase=z*1.2+t+m*.65+f*.72;
 let pts=range(151).map(i=>{
 let x=i/150,v=.26+.38*Math.sin(x*(6+z)+phase)**2+.23*Math.cos(x*19+t+animal*4)**2+.095*Math.sin(x*47+m);
 return (i?'L':'M')+(29+2.62*i)+' '+(71-v*65).toFixed(2);
 }).join('');
 return svg(440,92,range(3).map(i=>line(28,6+i*32.5,425,6+i*32.5)+txt(22,11+i*32,1-i*.5,'end')).join('')+`<path d="${pts}L422 71H29Z" fill="${colors[animal]}" opacity=".09"/><path d="${pts}" fill="none" stroke="${colors[animal]}" stroke-width="2.3"/>`+txt(28,88,'0','start')+txt(225,88,'归一化时间')+txt(425,88,'1','end'),'合成时序');
}
function fieldIndex(z,rat){return rat?(z===3?3:z):z}
function mouseLegend(z){return z===3?'无指定同源区':z<2?'AIp · 后部无颗粒岛叶':'AId / AIv · 背侧与腹侧无颗粒岛叶'}
function modelPane(i,z){
 let a=(i?scans.mouse:scans.human).frames[fieldIndex(z,i)],blank=i&&z===3;
 let name=i?'小鼠 · Allen CCFv3':'人 · MNI152 T1';
 return `<div class="modelPane"><div class="row"><b>${name}</b><div class="row push">${b('view:'+i+':turn','↻','','水平旋转 45°') || ''}${b('view:'+i+':less','−','','缩小') || ''}${b('view:'+i+':more','+','','放大') || ''}${b('view:'+i+':reset',icon('reset',14),'','复位')}</div></div>
 <canvas tabindex="0" class="brainCanvas" aria-label="${name}，拖动或用方向键旋转"></canvas>
 <div class="cut">${blank?'<div class="noMap">IV 区单列认知调控<br/>小鼠侧不指定解剖对应</div>':`<button data-act="slice:${i}" title="打开原比例断面"><img alt="${name} 冠状面" src="${a.src}"/></button><span>${i?'AP 索引 '+a.coord:'Y = '+a.coord+' mm'}</span>`}</div>
 <div class="cap">${blank?'':dot(i?'#ffb635':['#ffb635','#2edec8','#f17b5a','#c39bff'][z])} ${i?mouseLegend(z):'IC '+romans[z]+' · '+zones[z][0]+'（双侧）'}</div></div>`;
}
function atlas(){
 let {zone:z,time:t,metric:m,demo,band:f}=state,info=zones[z];
 return `<div class="split atlas ${state.zoom?'zoom':''}"><article class="card brainCard">${head('岛叶解剖定位',`<div class="row">${b('overlay',state.showRegion?'隐藏投影':'显示投影','link')}${b('zoom',icon('expand',15)+(state.zoom?'还原':'放大'),'outline')}</div>`)}
 <div class="zonebar">${romans.map((r,i)=>b('zone:'+i,r+' · '+zones[i][0],i===z?'on':'')).join('')}</div>
 <div class="brainpair">${modelPane(0,z)}${modelPane(1,z)}</div>
 <small class="explain">拖动旋转模型，点击冠状面放大。三维色块是深部区域的透视投影，侧视时只显示近侧。人脑按神经学方向显示，鼠脑为 25 μm 群体模板重切面。</small>
 <div class="source">MNI / Quabs 等　·　Image credit: Allen Institute.${b('tissue','小鼠组织实拍','link')}${b('page:4','图谱来源','link')}</div></article>
 <article class="card compare">${head('IC '+romans[z]+' 区 · '+info[0],chip(z===3?'认知调控':'候选映射',z))}
 <h3>人体功能</h3><p>${info[1]}。${info[3]}</p>
 <div class="note">${z===3?'本区不指定鼠侧同源区，不参与跨物种缺口推断和靶点排序。':'<b>小鼠候选范围 · '+info[2]+'</b><br>'+(z<2?'I、II 区切面均标示 AIp。图谱未划出与人 I、II 区等同的边界，也未覆盖全部颗粒区。':'切面展示无颗粒岛叶的图谱分区。中前部对应关系仍需独立验证。')}</div>
 ${head('振荡特征',demo?chip('模拟数据',2):chip('公开文献'))}${filterUI()}
 ${demo?[0,1].slice(0,z===3?1:2).map(i=>`<div class="tracelabel">${dot(colors[i])}${['人体','小鼠'][i]} · ${f===0?'fMRI':i?'LFP':'EEG'}　${metrics[m]} · ${bands[f]}</div>${trace(i)}`).join('')+'<small>合成曲线仅供试算，与上方解剖图谱无实测关联。</small>':`<p class="fine">${!t&&m===3&&f===0&&[0,2].includes(z)?'CL-001 报告岛叶频段效应，未配准至本亚区。':'当前组合没有配准后的实测序列。'}</p>${b('mode:1','查看合成曲线','link')}`}
 <div class="source">${b('page:3','查看对应证据','link')}${b('page:2','进入质量评价','link')}</div></article></div>
 <article class="card related">${head('相关资源',chip('按亚区检索'))}${list().filter(d=>d.areas.includes(z)).map(d=>b('open:'+d.id,d.id+'　'+d.name+(d.demo!=null?' · 模拟':''),'outline')).join('')}</article>`;
}
function openAnatomy(which){
 const dlg=$('#drawer'),z=state.zone,src=which==='tissue'?'slice.jpg':(which==='1'?scans.mouse:scans.human).frames[z].src;
 const desc=which==='tissue'?'Gehrlach 等，eLife 2020，图 1 补图 1。A、B 为小鼠岛叶组织荧光图。用于观察组织形态，不作为跨物种配准证据。':which==='1'?'Allen CCFv3 冠状重切面 · '+mouseLegend(z)+'。索引从 0 开始，不是前囟坐标。':'MNI152 非对称 2009c 模板 · 人 IC '+romans[z]+' 区。左侧为受试者左侧。';
 dlg.className='anatomyModal';dlg.innerHTML=`<div class="head"><b>${desc}</b>${b('close',icon('close'),'square','关闭')}</div><img src="${src}" alt="解剖学资料">${which==='tissue'?'<a target="_blank" rel="noopener" href="https://elifesciences.org/articles/55585/figures#fig1s1">Gehrlach et al. · CC BY 4.0 · 原图</a>':''}`;dlg.showModal();
}

