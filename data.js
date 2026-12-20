// 仅含资料条目及汇总统计。原始个体文件没有进入本工程。
const libs=['临床','基础','转化'], romans=['I','II','III','IV'], bands=['slow-4/5','δ','θ','α','β','γ'];
const zones=[
 ['背侧后部','躯体定位、伤害性及温度感觉','背侧后部颗粒 / 无颗粒区','考察躯体感觉在不同刺激条件下的编码。'],
 ['腹侧后部','跨身体部位的躯体感觉整合','腹侧后部岛叶','比较不同身体部位的感觉输入与整合。'],
 ['中前部','内脏感觉与焦虑状态','中前部无颗粒区','考察内感受与疼痛情绪成分的关系。'],
 ['前极部','显著性检测与行动模式转换','认知调控单列','直接刺激多无主观反应。关注与 PFC、ACC 的联系及认知调控假说。']
];
const ref1='https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2021.786490/full',ref2='https://www.dovepress.com/article/download/44378';
const records=[
 ['CL-001',0,'踝针镇痛与慢性腰痛患者的频段特异性脑活动','A','静息态 fMRI','Xiang A 等 · Front Neurosci 2021, 15:786490','27 例慢性腰痛患者与 25 名健康对照。右岛叶 zALFF 在 slow-5 以外的多个频段下降。原文未按岛叶四区配准。',[0,2],[0],ref1],
 ['CL-002',0,'踝针即时镇痛与岛叶低频振荡','A','静息态 fMRI','Xiang A 等 · J Pain Res 2019, 12:841–850','左岛叶 ALFF 与 fALFF 变化。常规低频不能直接标为 slow-4 或 slow-5。原文没有四分区定位，候选标签仅供检索。',[0,2],[],ref2],
 ['CL-006',0,'人岛叶皮层的四分功能架构','A','颅内电生理','Quabs J 等 · Nature 2026','87 名受试者的刺激、记录和连接研究。提供人体分区依据，未验证人鼠一一对应。',[0,1,2,3],[],'https://www.nature.com/articles/s41586-026-11175-2'],
 ['BS-004',1,'啮齿类伤害性刺激诱发的 γ 振荡机制','A','电生理','Yue L 等 · Neuron 2025, 113:769–784.e6','用于理解 PV 中间神经元与 γ 振荡。未归为岛叶分区直接证据。',[],[5]],
 ['BS-005',1,'神经病理性疼痛动物模型非诱发痛测评','A','系统评价','Huerta MÁ 等 · Neurosci Biobehav Rev 2024, 163:105761','非诱发痛评估方法学参考。',[],[]],
 ['TR-001',2,'α 频段经颅交流电刺激与疼痛预期','A','tACS','Li X 等 · Pain 2025, 166:1157–1166','情境依赖的疼痛预期与感知调控，未标为岛叶靶点复刻。',[],[3]],
 ['TR-002',2,'无创电刺激镇痛的综述证据','A','tACS · tDCS','Fathi Y 等 · Brain Sci 2026, 16:152  /  Tungushpayev M 等 · Korean J Pain 2025, 38:449–471','两篇综述合列一个资源条目。',[],[]],
].map(([id,lib,name,ch,kind,ref,note,areas,freq,url])=>({id,lib,name,ch,kind,ref,note,areas,freq,url,data_type:'published'}));
const dims=['科学问题','研究对象','研究设计','针灸方案','评价方法'],weights=[15,20,20,20,25];
const questions=[['理论与机制依据','假说逻辑'],['抽样与样本量','动物模型可靠性','★ 自发痛评价'],['随机化','盲法','对照设置','统计效能'],['选穴依据','刺激参数','假针刺对照','★ 清醒与非束缚控制'],['★ IC 亚区配准','★ 频段定义','效应量与结局']];
const presets=[
 [3,3,3,'NA',2,3,2,3,2,3,3,3,'NA',2,3,3],
 [3,2,2,3,3,3,'NR',3,2,2,3,1,3,3,3,2],
 [3,2,2,'NA',2,3,2,2,'NR',2,3,1,'NA',2,3,3]
];

// 研究类型、来源及结局均为显式字段。样例不指向真实受试者。
const demoSpec=[
 ['人体节律观察',0,'A','clinical','临床试验'],
 ['动物因果干预',1,'B','causal','动物因果实验'],
 ['无创调控复刻',2,'A','replication','调控验证'],
 ['人体影像对照',0,'A','clinical','临床对照'],
 ['动物振荡干预',1,'A','causal','动物因果实验'],
 ['人体电生理观察',0,'A','clinical','临床试验'],
 ['动物行为验证',1,'B','observed','动物观察'],
 ['无创调控验证',2,'B','replication','调控验证']
];
const demos=demoSpec.map(([name,lib,ch,role,kind],i)=>({
 id:'SIM-0'+(i+1),name,lib,kind,ch,role,ref:'IC-AcuPain 合成数据 · 1731',note:'仅用于测试分级、证据空白规则与森林图。所有效应均为模拟。',areas:[],freq:[],data_type:'demo_sample',demo:i
}));
const optionsByMetric=[[1,2,3,4,5],[1,2,3,4,5],[0,1,2,3,4,5],[0]];
function setMetric(m){
 state.metric=m;
 if(!optionsByMetric[m].includes(state.band))state.band=m===3?0:5;
}
function setBand(f){
 state.band=f;
 if(!optionsByMetric[state.metric].includes(f))state.metric=f===0?3:0;
}
const synthetic=[];
function fixture(z,f,t,m,ids){
 for(let id of ids){
  const d=demos[id-1],y=-.17-((z*7+f*5+id*3+2*m+t)%18)*.036,se=.09+((id*4+f+z)%7)*.017;
  // 人体试验预置相同疼痛变化结局；动物及调控结果只计证据类型
  synthetic.push({d,z,f,t,m,y,se,endpoint:d.role==='clinical'?'疼痛变化 SMD':'独立结局',registered:true});
  if(!d.areas.includes(z))d.areas.push(z);
  if(!d.freq.includes(f))d.freq.push(f);
 }
}
[[1,2,0,4,3],[2,0,1,3,4],[1,3,4,2,3]].forEach((row,z)=>row.forEach((k,b)=>{
 const f=b+1;
 const ids=[[],[1,6,7],[2,5],[1,2,5,6],[1,2,3,5,6,8]][k];
 if(ids.length)fixture(z,f,0,0,ids);
}));
fixture(0,0,0,3,[4]);fixture(1,0,1,3,[4,8]);fixture(2,0,2,3,[4]);
fixture(0,5,1,1,[1,2,6]);fixture(2,3,0,1,[2,6,8]);fixture(2,3,2,2,[1,2,6]);
fixture(2,0,0,2,[4,5]);fixture(1,2,1,2,[2,7]);fixture(1,5,1,0,[1,5,6]);
// 已发表条目只保留文献所述粒度。未取得四区配准的结果不自动分箱。
const publishedEffects=records.flatMap(d=>(d.effects||[]).map(e=>({...e,d})));
function inCell(z,f){
 if(z===3 || !optionsByMetric[state.metric].includes(f))return [];
 return (state.demo?synthetic:publishedEffects).filter(e=>e.registered&&e.z===z&&e.f===f&&e.t===state.time&&e.m===state.metric);
}
