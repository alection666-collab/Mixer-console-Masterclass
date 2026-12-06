/* Yamaha CL5 Masterclass — practical simulator module.
   Educational control-flow simulation only; it does not emulate CL5 DSP/audio. */
(()=>{
  const root=document.getElementById('simulatorRoot');
  if(!root)return;
  const channels=[
    {id:1,name:'LEAD VOCAL',target:-5,level:-60,on:false},
    {id:2,name:'KEYBOARD',target:-12,level:-60,on:false},
    {id:3,name:'KICK',target:-18,level:-60,on:false},
    {id:4,name:'GUITAR',target:-24,level:-60,on:false}
  ];
  let bus=0,sof=false,checked=false;
  const db=v=>v<=-60?'-∞':(v>0?'+':'')+v+' dB';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(){
    const ready=bus===1&&sof;
    root.innerHTML=`
      <div class="sim-brief">
        <div><span class="eyebrow">ЗАДАНИЕ 01 · МОНИТОРИНГ</span><h2>Собери микс для вокалиста</h2>
        <p>Нужно отправить четыре источника в MIX 1 и выставить уровни посылов по заданию. Это учебные значения, а не универсальный пресет.</p></div>
        <div class="sim-status ${ready?'is-ready':''}">${ready?'РЕЖИМ ГОТОВ':'НАСТРОЙ ПУЛЬТ'}</div>
      </div>
      <div class="sim-console">
        <div class="sim-screen">
          <div class="sim-screen-top"><span>YAMAHA CL5 · SENDS ON FADER</span><span>SCENE 001 · TRAINING</span></div>
          <div class="sim-screen-main"><div class="sim-big">${String(bus).padStart(2,'0')}</div><div><b>${bus?'MIX '+bus:'MIX НЕ ВЫБРАН'}</b><small>${sof?'SENDS ON FADER: ON':'SENDS ON FADER: OFF'}</small></div></div>
          <div class="sim-meter-row"><span>OUTPUT</span><div class="sim-meter"><i style="width:${ready?68:12}%"></i></div><span>${ready?'SIGNAL ROUTING':'STANDBY'}</span></div>
        </div>
        <div class="sim-toolbar">
          <div class="sim-control"><label>1. ВЫБОР ШИНЫ</label><div class="sim-bus-buttons">${[1,2,3,4].map(n=>`<button data-bus="${n}" class="${bus===n?'selected':''}">MIX ${n}</button>`).join('')}</div></div>
          <div class="sim-control"><label>2. SENDS ON FADER</label><button class="sim-toggle ${sof?'enabled':''}" data-sof="toggle">${sof?'ВКЛЮЧЕНО ✓':'ВЫКЛЮЧЕНО'}</button></div>
        </div>
        <div class="sim-channel-head"><span>INPUT CHANNEL</span><span>SEND LEVEL → MIX ${bus||'—'}</span><span>SEND ON</span></div>
        <div class="sim-channels">${channels.map(c=>`
          <div class="sim-channel">
            <div class="sim-channel-name"><span class="sim-ch-number">CH ${String(c.id).padStart(2,'0')}</span><b>${c.name}</b></div>
            <div class="sim-fader-area"><input aria-label="${esc(c.name)} send level" type="range" min="-60" max="0" step="1" value="${c.level}" data-level="${c.id}" ${!ready?'disabled':''}><output>${db(c.level)}</output><div class="sim-scale"><span>-60</span><span>-30</span><span>-∞</span><span>0 dB</span></div></div>
            <button class="sim-send ${c.on?'on':''}" data-send="${c.id}" ${!ready?'disabled':''}>${c.on?'ON':'OFF'}</button>
          </div>`).join('')}</div>
      </div>
      <div class="sim-task">
        <div class="eyebrow">ЦЕЛЕВЫЕ УРОВНИ ПОСЫЛОВ</div>
        <div class="sim-targets">${channels.map(c=>`<div><span>${c.name}</span><b>${db(c.target)}</b></div>`).join('')}</div>
        <div class="sim-instructions"><b>Порядок выполнения</b><ol><li>Выбери MIX 1.</li><li>Включи SENDS ON FADER.</li><li>Включи отправку (SEND ON) для каждого канала.</li><li>Выставь уровни посылов согласно таблице.</li><li>Нажми «Проверить микс».</li></ol></div>
        <div class="sim-actions"><button class="primary-btn" data-check>Проверить микс →</button><button class="sim-reset" data-reset>Сбросить задание</button></div>
        <div class="sim-feedback" id="simFeedback" aria-live="polite">${checked?'Проверка завершена. Можно изменить уровни и проверить снова.':'После настройки нажми «Проверить микс».'}</div>
      </div>
      <div class="sim-note"><b>Важно:</b> это интерактивная учебная модель. Реальный CL5 имеет отдельные настройки PRE/POST, send point, bus patch и выходной уровень. Здесь они намеренно упрощены. Не используй учебные значения как готовую настройку концертного монитора.</div>
    `;
    root.querySelectorAll('[data-bus]').forEach(b=>b.onclick=()=>{bus=+b.dataset.bus;checked=false;render()});
    root.querySelector('[data-sof]').onclick=()=>{sof=!sof;checked=false;render()};
    root.querySelectorAll('[data-level]').forEach(input=>input.oninput=()=>{const c=channels.find(x=>x.id===+input.dataset.level);c.level=+input.value;input.nextElementSibling.textContent=db(c.level);checked=false});
    root.querySelectorAll('[data-send]').forEach(b=>b.onclick=()=>{const c=channels.find(x=>x.id===+b.dataset.send);c.on=!c.on;b.classList.toggle('on',c.on);b.textContent=c.on?'ON':'OFF';checked=false});
    root.querySelector('[data-check]').onclick=check;
    root.querySelector('[data-reset]').onclick=()=>{bus=0;sof=false;checked=false;channels.forEach(c=>{c.level=-60;c.on=false});render()};
  }
  function check(){
    const issues=[];
    if(bus!==1)issues.push('Выбери MIX 1 — именно в эту шину собирается мониторный микс.');
    if(!sof)issues.push('Включи SENDS ON FADER.');
    channels.forEach(c=>{if(!c.on)issues.push(c.name+': включи SEND ON.');else if(Math.abs(c.level-c.target)>2)issues.push(c.name+': нужен уровень около '+db(c.target)+', сейчас '+db(c.level)+'.')});
    const box=document.getElementById('simFeedback');
    if(!issues.length){box.className='sim-feedback success';box.innerHTML='<b>Отлично! Задание выполнено.</b><br>Выбрана MIX 1, режим Sends on Fader включён, все четыре посыла активны и находятся в пределах ±2 dB от учебной цели. На настоящем пульте дополнительно проверь PRE/POST, send point и физический PATCH MIX 1.'}
    else{box.className='sim-feedback error';box.innerHTML='<b>Пока не готово. Исправь:</b><ul>'+issues.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}
    checked=true;
  }
  render();
})();