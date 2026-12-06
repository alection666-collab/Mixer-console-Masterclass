/* EQ / Dynamics interactive learning module. Illustrative model, not Yamaha DSP emulation. */
(()=>{
 const root=document.getElementById('eqDynamicsRoot');if(!root)return;
 const bands=[
  {id:'low',label:'LOW',freq:100,gain:0,q:0.7,min:20,max:1000},
  {id:'lm',label:'LOW MID',freq:400,gain:0,q:1.0,min:20,max:20000},
  {id:'hm',label:'HIGH MID',freq:2500,gain:0,q:1.0,min:20,max:20000},
  {id:'high',label:'HIGH',freq:10000,gain:0,q:0.7,min:1000,max:20000}
 ];
 const state={tab:'eq',eqOn:true,hpfOn:false,hpf:80,bands:JSON.parse(JSON.stringify(bands)),comp:{on:true,threshold:-18,ratio:3,attack:15,release:120,makeup:2},gate:{on:true,threshold:-35,range:-30,attack:5,hold:40,release:100},input:-12};
 const fmt=n=>Number(n).toFixed(1), db=n=>(n>0?'+':'')+fmt(n)+' dB';
 function slider(id,label,min,max,step,value,unit=''){
  return '<label class="ed-control"><span>'+label+' <b data-value="'+id+'">'+fmt(value)+unit+'</b></span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><small><i>'+min+unit+'</i><i>'+max+unit+'</i></small></label>';
 }
 function render(){
  const tabs=[['eq','4-band EQ'],['comp','Dynamics 1 · Compressor'],['gate','Dynamics 1 · Gate']];
  root.innerHTML='<div class="ed-wrap"><div class="ed-heading"><div><span class="eyebrow">ВИРТУАЛЬНАЯ ЛАБОРАТОРИЯ</span><h2>EQ, компрессор и Gate</h2><p>Меняй параметры и наблюдай учебную визуализацию. Это не точная копия DSP Yamaha и не обработка реального звука.</p></div><span class="ed-badge">TRAINING MODE</span></div><div class="ed-tabs">'+tabs.map(t=>'<button data-tab="'+t[0]+'" class="'+(state.tab===t[0]?'active':'')+'">'+t[1]+'</button>').join('')+'</div><div id="ed-panel"></div></div>';
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;render()});
  if(state.tab==='eq')renderEQ();else if(state.tab==='comp')renderComp();else renderGate();
 }
 function bind(id,fn){const el=root.querySelector('#'+id);if(el)el.oninput=()=>{fn(+el.value);const out=root.querySelector('[data-value="'+id+'"]');if(out)out.textContent=fmt(+el.value)+(id.includes('freq')||id==='hpf'?' Hz':id.includes('gain')||id==='compThreshold'||id==='gateThreshold'||id==='gateRange'?' dB':'')}}
 function response(){
  const W=640,H=240,left=42,right=12,top=12,bottom=28;
  const x=f=>left+(Math.log10(f/20)/3)*(W-left-right);
  const y=g=>top+(20-g)/40*(H-top-bottom);
  let points=[];
  for(let f=20;f<=20000;f*=1.035){
   let g=0;
   if(state.hpfOn){const ratio=f/state.hpf;g+=-12*Math.max(0,Math.log2(1/ratio))}
   if(state.eqOn)state.bands.forEach((b,i)=>{const oct=Math.log2(f/b.freq);const width=Math.max(.35,1/(b.q||1));if(i===0||i===3){g+=b.gain/(1+Math.exp((i===0?oct:-oct)*3))}else g+=b.gain*Math.exp(-.5*Math.pow(oct/width,2))});
   g=Math.max(-20,Math.min(20,g));points.push((points.length?'L':'M')+x(f).toFixed(1)+' '+y(g).toFixed(1));
  }
  const ticks=[20,50,100,200,500,1000,2000,5000,10000,20000];
  return '<svg class="ed-graph" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Учебный график частотной характеристики"><defs><pattern id="edgrid" width="1" height="1"></pattern></defs>'+[-20,-10,0,10,20].map(v=>'<line x1="'+left+'" x2="'+(W-right)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#39434d" stroke-dasharray="3 4"/><text x="5" y="'+(y(v)+4)+'" fill="#87939e" font-size="10">'+v+'</text>').join('')+ticks.map(f=>'<line x1="'+x(f)+'" x2="'+x(f)+'" y1="'+top+'" y2="'+(H-bottom)+'" stroke="#303b45"/><text x="'+x(f)+'" y="'+(H-8)+'" text-anchor="middle" fill="#87939e" font-size="9">'+(f>=1000?(f/1000)+'k':f)+'</text>').join('')+'<path d="'+points.join(' ')+'" fill="none" stroke="#ff8187" stroke-width="3" stroke-linejoin="round"/><line x1="'+left+'" x2="'+(W-right)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="#aab5bf" stroke-width="1"/></svg>';
 }
 function renderEQ(){
  const bands=state.bands.map((b,i)=>'<div class="ed-band"><div class="ed-band-title"><b>'+b.label+'</b><span>'+fmt(b.freq)+' Hz · '+db(b.gain)+'</span></div>'+slider('freq'+i,'FREQUENCY',b.min,b.max,1,b.freq,' Hz')+slider('gain'+i,'GAIN',-18,18,.5,b.gain,' dB')+slider('q'+i,'Q',.1,10,.1,b.q,'')+'</div>').join('');
  root.querySelector('#ed-panel').innerHTML='<div class="ed-toolbar"><button id="eqToggle" class="ed-toggle '+(state.eqOn?'active':'')+'">EQ '+(state.eqOn?'ON':'OFF')+'</button><button id="hpfToggle" class="ed-toggle '+(state.hpfOn?'active':'')+'">HPF '+(state.hpfOn?'ON':'OFF')+'</button><button id="eqFlat" class="ed-flat">FLAT / RESET</button></div><div class="ed-graphbox"><div class="ed-graph-label"><b>EQ RESPONSE · учебная модель</b><span>±20 dB</span></div>'+response()+'</div><div class="ed-hpf">'+slider('hpf','HPF FREQUENCY',20,600,1,state.hpf,' Hz')+'<p>HPF — отдельный фильтр входного канала. Частота среза не является «магической» настройкой: выбирай её по источнику и задаче.</p></div><div class="ed-bands">'+bands+'</div><div class="ed-task"><b>Практическое задание</b><p>Измени частоту и усиление одной полосы. Сравни график при EQ ON и OFF. Затем включи HPF и посмотри, как меняется низкочастотная область.</p><button id="eqCheck" class="ed-check">Проверить понимание</button><div id="eqResult" class="ed-result">Проверка оценивает понимание органов управления, а не качество звука.</div></div>';
  root.querySelector('#eqToggle').onclick=()=>{state.eqOn=!state.eqOn;renderEQ()};
  root.querySelector('#hpfToggle').onclick=()=>{state.hpfOn=!state.hpfOn;renderEQ()};
  root.querySelector('#eqFlat').onclick=()=>{state.bands.forEach(b=>b.gain=0);state.hpfOn=false;state.hpf=80;renderEQ()};
  bind('hpf',v=>{state.hpf=v;root.querySelector('.ed-graphbox').innerHTML='<div class="ed-graph-label"><b>EQ RESPONSE · учебная модель</b><span>±20 dB</span></div>'+response()});
  state.bands.forEach((b,i)=>{['freq','gain','q'].forEach(k=>bind(k+i,v=>{b[k]=v;root.querySelector('.ed-graphbox').innerHTML='<div class="ed-graph-label"><b>EQ RESPONSE · учебная модель</b><span>±20 dB</span></div>'+response();const title=root.querySelectorAll('.ed-band-title')[i];title.querySelector('span').textContent=fmt(b.freq)+' Hz · '+db(b.gain)}))});
  root.querySelector('#eqCheck').onclick=()=>{const changed=state.bands.some(b=>b.gain!==0);root.querySelector('#eqResult').textContent=(state.eqOn?'EQ включён. ':'EQ сейчас выключен. ')+(changed?'Изменены полосы: смотри частоту, Gain и Q; сравнивай с исходным сигналом на слух. ':'Все полосы имеют Gain 0 dB. ')+(state.hpfOn?'HPF включён на '+fmt(state.hpf)+' Hz.':'HPF выключен.')+' На реальном CL5 проверяй результат на PA/мониторах и не принимай график за оценку тембра.'};
 }
 function renderComp(){
  const c=state.comp;
  root.querySelector('#ed-panel').innerHTML='<div class="ed-model"><div><span class="eyebrow">DYNAMICS 1 · COMPRESSOR</span><h3>Компрессор</h3><p>Условный входной сигнал используется только для демонстрации порога и gain reduction.</p></div><button id="compToggle" class="ed-toggle '+(c.on?'active':'')+'">COMP '+(c.on?'ON':'OFF')+'</button></div><div class="ed-meter"><div><span>INPUT LEVEL</span><b>'+fmt(state.input)+' dBFS</b></div><div class="ed-meter-track"><i style="width:'+Math.max(0,Math.min(100,(state.input+60)/60*100))+'%"></i></div><div><span>GAIN REDUCTION</span><b id="compGR">0.0 dB</b></div></div><div class="ed-controls">'+slider('compThreshold','THRESHOLD',-60,0,1,c.threshold,' dB')+slider('compRatio','RATIO',1,20,.5,c.ratio,':1')+slider('compAttack','ATTACK',0,120,1,c.attack,' ms')+slider('compRelease','RELEASE',10,1000,5,c.release,' ms')+slider('compMakeup','MAKEUP GAIN',0,18,.5,c.makeup,' dB')+slider('compInput','DEMO INPUT',-60,0,1,state.input,' dBFS')+'</div><div class="ed-transfer" id="compTransfer"></div><div class="ed-task"><b>Практическое задание</b><p>Поменяй Threshold и Ratio. Наблюдай, когда сигнал начинает превышать порог и как меняется расчётная компрессия. Затем сравни Attack и Release.</p><button id="compCheck" class="ed-check">Проверить расчёт</button><div id="compResult" class="ed-result">Это упрощённая статическая иллюстрация. Реальный gain reduction зависит от огибающей сигнала и алгоритма.</div></div>';
  root.querySelector('#compToggle').onclick=()=>{c.on=!c.on;renderComp()};
  ['compThreshold','compRatio','compAttack','compRelease','compMakeup','compInput'].forEach(id=>bind(id,v=>{const key={compThreshold:'threshold',compRatio:'ratio',compAttack:'attack',compRelease:'release',compMakeup:'makeup',compInput:'input'}[id];if(key==='input')state.input=v;else c[key]=v;updateComp()}));
  function updateComp(){const over=Math.max(0,state.input-c.threshold),gr=c.on?over*(1-1/c.ratio):0;root.querySelector('#compGR').textContent=fmt(gr)+' dB';root.querySelector('#compTransfer').innerHTML='<div class="ed-formula"><span>Упрощённое превышение порога</span><b>'+fmt(over)+' dB</b></div><div class="ed-formula"><span>Расчётное gain reduction</span><b>'+fmt(gr)+' dB</b></div><div class="ed-formula"><span>Условный выход с makeup</span><b>'+fmt(state.input-gr+c.makeup)+' dBFS</b></div>'}
  root.querySelector('#compCheck').onclick=()=>{const over=Math.max(0,state.input-c.threshold),gr=c.on?over*(1-1/c.ratio):0;root.querySelector('#compResult').textContent=over===0?'Входной уровень не превышает Threshold — в этой модели компрессия не срабатывает.': 'Сигнал выше Threshold на '+fmt(over)+' dB. При Ratio '+fmt(c.ratio)+':1 расчётное снижение составляет около '+fmt(gr)+' dB. Это учебная оценка, а не точная модель Yamaha.'};
  updateComp();
 }
 function renderGate(){
  const g=state.gate;
  root.querySelector('#ed-panel').innerHTML='<div class="ed-model"><div><span class="eyebrow">DYNAMICS 1 · GATE</span><h3>Noise Gate</h3><p>Смоделируй открытие и закрытие Gate по условному уровню сигнала.</p></div><button id="gateToggle" class="ed-toggle '+(g.on?'active':'')+'">GATE '+(g.on?'ON':'OFF')+'</button></div><div class="ed-gate-state" id="gateState"></div><div class="ed-controls">'+slider('gateThreshold','THRESHOLD',-80,0,1,g.threshold,' dBFS')+slider('gateRange','RANGE',-80,0,1,g.range,' dB')+slider('gateAttack','ATTACK',0,200,1,g.attack,' ms')+slider('gateHold','HOLD',0,500,5,g.hold,' ms')+slider('gateRelease','RELEASE',10,1000,5,g.release,' ms')+slider('gateInput','DEMO INPUT',-80,0,1,state.input,' dBFS')+'</div><div class="ed-task"><b>Практическое задание</b><p>Меняй Threshold и Demo Input. Посмотри, когда Gate открывается. Увеличь Range, чтобы понять, что он задаёт глубину ослабления, а не порог срабатывания.</p><button id="gateCheck" class="ed-check">Проверить состояние</button><div id="gateResult" class="ed-result">Настройка Gate на слух требует проверки утечки, атаки источника и естественности затухания.</div></div>';
  root.querySelector('#gateToggle').onclick=()=>{g.on=!g.on;renderGate()};
  ['gateThreshold','gateRange','gateAttack','gateHold','gateRelease','gateInput'].forEach(id=>bind(id,v=>{const key={gateThreshold:'threshold',gateRange:'range',gateAttack:'attack',gateHold:'hold',gateRelease:'release',gateInput:'input'}[id];if(key==='input')state.input=v;else g[key]=v;updateGate()}));
  function updateGate(){const open=!g.on||state.input>=g.threshold;root.querySelector('#gateState').innerHTML='<span class="ed-gate-lamp '+(open?'open':'closed')+'"></span><div><b>'+(g.on?(open?'GATE OPEN':'GATE CLOSED'):'GATE BYPASSED')+'</b><small>Вход: '+fmt(state.input)+' dBFS · Порог: '+fmt(g.threshold)+' dBFS</small></div><strong>'+(open?'0 dB':fmt(g.range)+' dB')+'</strong>'}
  root.querySelector('#gateCheck').onclick=()=>{const open=!g.on||state.input>=g.threshold;root.querySelector('#gateResult').textContent=open?'Сигнал выше порога или Gate выключен — канал открыт.':'Сигнал ниже порога — Gate закрыт и ослабляет сигнал на выбранную величину Range. Следи, чтобы не отрезать тихие окончания слов и нот.'};
  updateGate();
 }
 render();
})();