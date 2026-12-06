/* Practical CL5 learning checklists. No DSP, audio emulation or hardware control. */
(()=>{
 const host=document.getElementById('simulatorRoot'); if(!host)return;
 const root=document.createElement('section');root.className='scenario-pack';host.after(root);
 const data=[
 {id:'gain',tag:'02 · ВХОД',title:'Настрой входной уровень',desc:'Отработай безопасную последовательность проверки входа и HA Gain.',hint:'Нет универсального значения HA Gain. Ориентируйся на источник, реальный уровень и запас до CLIP. Не путай HA Gain с DIGITAL GAIN.',steps:['Выбери входной канал кнопкой [SEL].','Проверь INPUT PATCH: выбран правильный физический вход или источник.','Проверь необходимость +48V. Не включай фантомное питание автоматически.','Попроси подать реальный сигнал и наблюдай входной meter.','Настрой HA Gain так, чтобы был достаточный запас до CLIP.']},
 {id:'route',tag:'03 · МАРШРУТИЗАЦИЯ',title:'Проведи канал в Main L/R',desc:'Проверь каждый участок маршрута от входного канала до физических выходов.',hint:'Маршрут состоит из независимых этапов: канал → шина STEREO → выходной PATCH → физический порт. Индикатор на шине не подтверждает наличие сигнала на разъёме.',steps:['Убедись, что входной канал включён: [ON] не выключен и канал не заглушен.','Проверь назначение TO STEREO / ST L-R на входном канале.','Проверь фейдер входного канала и панораму.','Проверь мастер STEREO и отсутствие MUTE.','Проверь OUTPUT PATCH: STEREO L/R назначены на нужные физические выходы.']},
 {id:'groups',tag:'04 · ГРУППОВОЕ УПРАВЛЕНИЕ',title:'Раздели DCA и Mute Group',desc:'Выбери правильный инструмент для совместного управления уровнями и заглушением.',hint:'DCA управляет уровнями назначенных каналов, но не суммирует аудио в отдельную шину. Mute Group предназначена для совместного заглушения.',steps:['Для совместного изменения громкости вокальных микрофонов выбери DCA.','Назначь нужные каналы в выбранную DCA-группу.','Проверь, что движение DCA меняет уровни назначенных каналов.','Для одновременного заглушения выбранной группы создай Mute Group.','Проверь назначение и поведение Mute Group до использования на шоу.']}
 ];
 let active='gain';
 let state={};
 try{state=JSON.parse(localStorage.getItem('cl5-scenarios')||'{}')||{}}catch(_){state={}}
 const persist=()=>{try{localStorage.setItem('cl5-scenarios',JSON.stringify(state))}catch(_){}};
 function render(){
  const s=data.find(x=>x.id===active),done=state[active]||[];
  let tabs=data.map(x=>'<button data-scenario="'+x.id+'" class="'+(active===x.id?'active':'')+'"><small>'+x.tag+'</small><b>'+x.title+'</b><span>'+(state[x.id]||[]).length+'/'+x.steps.length+' ✓</span></button>').join('');
  let steps=s.steps.map((x,i)=>'<label class="scenario-step '+(done.includes(i)?'done':'')+'"><input type="checkbox" data-step="'+i+'" '+(done.includes(i)?'checked':'')+'><span class="scenario-number">'+(i+1)+'</span><span>'+x+'</span></label>').join('');
  root.innerHTML='<div class="scenario-head"><span class="eyebrow">ПРАКТИЧЕСКИЕ СЦЕНАРИИ 02–04</span><h2>Отработка рабочих задач CL5</h2><p>Выбери задачу и отмечай пункты после того, как понял, где проверять их на реальном пульте.</p></div><div class="scenario-tabs">'+tabs+'</div><article class="scenario-card"><div class="scenario-card-top"><span class="eyebrow">'+s.tag+'</span><span class="scenario-count">'+done.length+' / '+s.steps.length+'</span></div><h3>'+s.title+'</h3><p>'+s.desc+'</p><div class="scenario-progress"><i style="width:'+(done.length/s.steps.length*100)+'%"></i></div><div class="scenario-steps">'+steps+'</div><div class="scenario-hint"><b>Важно:</b> '+s.hint+'</div><div class="scenario-bottom"><span>'+(done.length===s.steps.length?'Задание отмечено как выполненное.':'Выполни пункты и отметь их.')+'</span><button data-clear>Сбросить</button></div></article><div class="scenario-disclaimer">Это учебные чек-листы. Приложение не считывает состояние реального CL5, не проверяет физическое подключение и не управляет аппаратурой.</div>';
  root.querySelectorAll('[data-scenario]').forEach(b=>b.onclick=()=>{active=b.dataset.scenario;render()});
  root.querySelectorAll('[data-step]').forEach(b=>b.onchange=()=>{let a=state[active]||(state[active]=[]),n=+b.dataset.step;if(b.checked){if(!a.includes(n))a.push(n)}else state[active]=a.filter(v=>v!==n);persist();render()});
  root.querySelector('[data-clear]').onclick=()=>{state[active]=[];persist();render()};
 }
 render();
})();