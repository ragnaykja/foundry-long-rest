(() => {
  const c=window.LangeRast,t=c.t;
  c.defaults=id=>({id,hour:c.worldHour(),brightness:0,weather:c.maps[id].weather,power:.55,
    fire:true,fx:c.maps[id].fx,grid:false,size:80,fogWar:false,global:true});
  const check=k=>`<label><input type="checkbox" name="${k}"> ${t(k)}</label>`;
  const select=(k,keys)=>`<label>${t(k)}<select name="${k}">${keys.map(v=>`<option value="${v}">${t(v)}</option>`).join('')}</select></label>`;
  const range=(k,min,max,step)=>`<label>${t(k)} <output data-value="${k}"></output><input name="${k}" type="range" min="${min}" max="${max}" step="${step}"></label>`;
  c.controls=()=>range('hour',0,23.99,.01)+range('brightness',-.7,.45,.01)+
    select('weather',['clear','rain','storm','snow','fog'])+range('power',0,1,.05)+
    select('fx',['none','lights','leaf','petal','ash'])+check('fire');
  c.value=f=>f.type==='checkbox'?f.checked:f.type==='range'?Number(f.value):f.value;
  c.fill=(el,s)=>{
    for(const f of el.querySelectorAll('[name]')){
      if(!(f.name in s))continue;
      if(f.type==='checkbox')f.checked=s[f.name];else f.value=s[f.name];
    }
    el.querySelector('[name=power]').disabled=s.weather==='clear';
    for(const out of el.querySelectorAll('[data-value]')){
      const k=out.dataset.value;
      out.textContent=k==='hour'?c.format(s.hour):Math.round(s[k]*100)+'%';
    }
  };
  c.open=({root='',current,save,portrait,locked=false}={})=>{
    if(document.querySelector('dialog.lr-camp'))return;
    const d=document.createElement('dialog');
    d.className='lr-camp';
    d.innerHTML=`
      <header><span>${t('name')}</span><button class="lr-close" aria-label="${t('close')}">×</button></header>
      <main>
        <section>
          <div class="lr-preview"><img class="lr-map" alt=""><canvas width="1536" height="1024"></canvas>
            <div class="lr-grid"></div><div class="lr-token" title="${t('token')}"><svg viewBox="0 0 40 40"><path fill="#fbe6b1" d="M4 35Q5 26 12 23L9 19Q11 4 20 3Q29 4 31 19L28 23Q35 26 36 35Z"/><path fill="#163331" d="M12 18Q20 4 28 18L25 25L20 30L15 25Z"/><path fill="#fbe6b1" d="M14 18L19 20L16 21ZM26 18L21 20L24 21Z"/></svg></div>
          </div>
          <div class="lr-size"></div>
          <div class="lr-scale"><label>${t('scale')} <input type="range" name="size" min="50" max="160" step="1"></label>${check('grid')}${check('token')}</div>
          <div class="lr-list">${Object.keys(c.maps).map(id=>`<button data-map="${id}"><img alt="" src="${root}thumbs/${id}.jpg"><span>${c.title(id)}</span></button>`).join('')}</div>
          <div class="lr-question"><b>${t('prompt')}</b> <span></span></div>
        </section>
        <aside>
          <div class="lr-nav"><button data-step="-1" aria-label="${t('prev')}">‹</button><strong></strong><button data-step="1" aria-label="${t('next')}">›</button></div>
          <div class="lr-hours">${['night','dawn','day','evening'].map((k,i)=>`<button data-hour="${i*6}">${t(k)}</button>`).join('')}</div>
          ${c.controls()}
          <div class="lr-vision">${check('global')}${check('fogWar')}</div>
          ${save?check('activate'):''}
          <small></small>
          <button class="lr-save"></button>
          <button class="lr-reset">${t('reset')}</button>
        </aside>
      </main>`;
    document.body.append(d);
    const $=q=>d.querySelector(q);
    let s;
    $('[name=token]').checked=true;
    if(portrait){
      const img=new Image();
      img.onload=()=>$('.lr-token').replaceChildren(img);
      img.src=portrait;
    }
    function render(){
      const {id,size}=s,edit=current?.id===id;
      $('strong').textContent=c.title(id);
      $('.lr-question span').textContent=c.question(id);
      c.fill(d,s);
      $('.lr-grid').hidden=!s.grid;
      $('.lr-token').hidden=!$('[name=token]').checked;
      const p=$('.lr-preview').style;
      p.setProperty('--cw',size/1536*100+'%');p.setProperty('--ch',size/1024*100+'%');
      const map=c.maps[id];
      $('.lr-token').style.left=Math.floor((map.x-140)/size)*size/1536*100+'%';
      $('.lr-token').style.top=Math.floor((map.y+100)/size)*size/1024*100+'%';
      const n=v=>Number((v/size).toFixed(1));
      $('.lr-size').textContent=`1536 × 1024 px  ·  ${n(1536)} × ${n(1024)} ${c.de()?'Felder':'cells'}  ·  ${size} px / 5 ft  ·  ${n(7680)} × ${n(5120)} ft`;
      $('[name=hour]').disabled=edit&&locked;
      for(const b of d.querySelectorAll('[data-hour]'))b.disabled=edit&&locked;
      $('small').textContent=!s.global?t('need'):edit&&locked?t('running'):save?'':t('local');
      $('.lr-save').textContent=save?t(edit?'save':'create'):t('demo');
    }
    function choose(id){
      const keep=s&&{grid:s.grid,size:s.size,global:s.global,fogWar:s.fogWar};
      s=current?.id===id?{...current}:{...c.defaults(id),...keep};
      $('.lr-map').src=root+'maps/'+id+'.png';
      for(const b of d.querySelectorAll('[data-map]'))b.setAttribute('aria-pressed',String(b.dataset.map===id));
      render();
    }
    choose(current?.id||'Wald');
    d.oninput=({target:f})=>{
      if(!f.name)return;
      if(f.name in s)s[f.name]=c.value(f);
      if(f.name==='fogWar'&&s.fogWar)s.global=false;
      if(f.name==='global'&&s.global)s.fogWar=false;
      render();
    };
    d.onclick=async e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.dataset.step){
        const ids=Object.keys(c.maps);
        choose(ids[(ids.indexOf(s.id)+Number(b.dataset.step)+ids.length)%ids.length]);
        $('[aria-pressed=true]').scrollIntoView({block:'nearest'});
      }
      if(b.dataset.map)choose(b.dataset.map);
      if(b.dataset.hour){s.hour=Number(b.dataset.hour);render()}
      if(b.matches('.lr-reset')){s=c.defaults(s.id);render()}
      if(b.matches('.lr-close'))d.close();
      if(b.matches('.lr-save')){
        b.disabled=true;
        try{
          if(save)await save({...s},$('[name=activate]').checked);
          else c.demo({...s});
          d.close();
        }catch(error){console.error(error);$('small').textContent=error.message;b.disabled=false}
      }
    };
    const stop=c.animate($('canvas'),()=>s);
    d.onclose=()=>{stop();d.remove()};
    d.showModal();
    $('[aria-pressed=true]').scrollIntoView({block:'nearest'});
  };
})();
