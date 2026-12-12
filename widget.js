(() => {
  const c=window.LangeRast,t=c.t;
  c.widget=({read,change,start,stop,edit,status,world=c.worldHour})=>{
    const el=document.createElement('div');
    el.className='lr-camp lr-widget';
    el.innerHTML=`<button class="lr-toggle" aria-label="${t('collapsed')}">⛺ ${t('name')} · <span></span></button>
      <aside>${c.controls()}
        <button data-sync>${t('sync')}</button>
        <div class="lr-world">${t('world')} <b></b></div>
        <progress max="1"></progress>
        <div class="lr-play"><select aria-label="${t('minutes')}">${[1,5,15].map(m=>`<option value="${m}">${m} ${t('minutes')}</option>`).join('')}</select>
        <button class="lr-save"></button></div>
        <small></small><button data-edit>${t('more')}</button>
      </aside>`;
    document.body.append(el);
    const $=q=>el.querySelector(q);
    let sending=false,detail='',sliding=false;
    const render=()=>{
      const s=read(),r=status();
      if(!s)return;
      if(!sliding)c.fill(el,s);
      $('.lr-toggle span').textContent=c.format(s.hour);
      $('b').textContent=c.format(world());
      $('progress').value=r.progress||0;
      $('progress').hidden=!r.active;
      $('.lr-play select').disabled=r.active;
      $('[name=hour]').disabled=$('[data-sync]').disabled=r.active;
      $('.lr-save').textContent=t(r.active?'stop':'start');
      $('.lr-save').disabled=sending||!!r.block;
      $('small').textContent=detail||r.block||t(r.active?'running':'warning');
    };
    async function run(fn){
      detail='';
      try{await fn()}catch(err){detail=err.message;console.error(err)}
      render();
    }
    $('.lr-toggle').onclick=()=>{$('aside').hidden=!$('aside').hidden};
    $('[data-edit]').onclick=edit;
    $('[data-sync]').onclick=()=>run(()=>change('hour',world()));
    el.oninput=({target:f})=>{
      if(!f.name)return;
      if(f.type==='range')sliding=true;
      const out=$('[data-value="'+f.name+'"]');
      if(out)out.textContent=f.name==='hour'?c.format(+f.value):Math.round(f.value*100)+'%';
    };
    el.onchange=({target:f})=>{
      sliding=false;
      if(f.name)run(()=>change(f.name,c.value(f)));
    };
    $('.lr-save').onclick=async()=>{
      if(sending)return;
      sending=true;
      const active=status().active;
      render();
      await run(()=>active?stop():start(+$('.lr-play select').value));
      sending=false;render();
    };
    render();
    const timer=setInterval(render,500);
    return ()=>{clearInterval(timer);el.remove()};
  };
  c.demo=s=>{
    const stage=document.createElement('div');
    stage.className='lr-stage';
    stage.innerHTML=`<img alt="" src="maps/${s.id}.png"><canvas width="1536" height="1024"></canvas><div class="lr-grid" ${s.grid?'':'hidden'}></div>`;
    stage.style.setProperty('--cw',s.size/1536*100+'%');
    stage.style.setProperty('--ch',s.size/1024*100+'%');
    document.body.append(stage);
    let minutes=0,base=s.hour,startTime;
    const progress=()=>minutes?Math.min(1,(Date.now()-startTime)/(60000*minutes)):0;
    const animate=c.animate(stage.querySelector('canvas'),()=>{
      if(minutes){s.hour=(base+8*progress())%24;if(progress()>=1)minutes=0}
      return s;
    });
    const dispose=c.widget({read:()=>s,change:(k,v)=>s[k]=v,
      start:m=>{base=s.hour;minutes=m;startTime=Date.now()},stop:()=>minutes=0,
      status:()=>({progress:progress(),active:!!minutes}),world:()=>s.hour,
      edit:()=>{animate();dispose();stage.remove();c.open({current:s})}});
  };
})();
