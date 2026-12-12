(() => {
  const c=window.LangeRast,t=c.t;
  c.widget=({read,change,start,stop,edit,status,world=c.worldHour})=>{
    const el=document.createElement('div');
    el.className='lr-camp lr-widget';
    const key='lange-rast.widget.'+(window.game?.user?.id||'preview');
    let prefs={};
    try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
    function persist(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
    el.innerHTML=`<div class="lr-bar" title="${t('drag')}"><button class="lr-toggle" aria-label="${t('collapsed')}">⛺ ${t('name')} · <span></span><i></i></button></div>
      <aside>${c.controls()}
        <button data-sync>${t('sync')}</button>
        <div class="lr-world">${t('world')} <b></b></div>
        <progress max="1"></progress>
        <div class="lr-play"><label><input class="lr-seconds" type="number" step="1" min="1" required value="30"> ${t('seconds')}</label>
        <button class="lr-save"></button></div>
        <small></small><button data-edit>${t('more')}</button>
      </aside>`;
    document.body.append(el);
    const $=q=>el.querySelector(q);
    const input=$('.lr-seconds'),bar=$('.lr-bar'),toggle=$('.lr-toggle');
    input.value=prefs.seconds||30;
    function place(x,y){
      const rect=el.getBoundingClientRect();
      el.style.left=Math.max(0,Math.min(x??rect.left,innerWidth-rect.width))+'px';
      el.style.top=Math.max(0,Math.min(y??rect.top,innerHeight-rect.height))+'px';
    }
    const resize=()=>place(prefs.x,prefs.y);
    function fold(){
      $('aside').hidden=!!prefs.folded;
      toggle.setAttribute('aria-expanded',String(!prefs.folded));
      resize();
    }
    fold();
    window.addEventListener('resize',resize);
    let drag=null,moved=false;
    bar.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      const rect=el.getBoundingClientRect();
      moved=false;
      drag={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};
      toggle.setPointerCapture(e.pointerId);
    };
    bar.onpointermove=e=>{
      if(!drag||!e.isPrimary)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(!moved&&Math.hypot(x,y)<4)return;
      moved=true;el.classList.add('lr-moving');
      place(drag.left+x,drag.top+y);
    };
    bar.onlostpointercapture=()=>{
      drag=null;el.classList.remove('lr-moving');
      if(moved){prefs.x=el.offsetLeft;prefs.y=el.offsetTop;persist()}
    };
    let sending=false,detail='',sliding=false;
    const render=()=>{
      const s=read(),r=status();
      if(!s)return;
      if(!sliding)c.fill(el,s);
      $('.lr-toggle span').textContent=c.format(s.hour);
      $('b').textContent=c.format(world());
      $('progress').value=r.progress||0;
      $('progress').hidden=!r.active;
      input.disabled=r.active;
      if(r.active)input.value=r.remaining;
      else if(input.dataset.active==='true')input.value=prefs.seconds||30;
      input.dataset.active=String(r.active);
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
    toggle.onclick=e=>{
      if(moved&&e.detail){moved=false;return}
      prefs.folded=!prefs.folded;fold();persist();
    };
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
      const active=status().active;
      if(!active){
        if(!input.reportValidity()||!Number.isSafeInteger(input.valueAsNumber))return;
        prefs.seconds=input.valueAsNumber;persist();
      }
      sending=true;
      render();
      await run(()=>active?stop():start(prefs.seconds));
      sending=false;render();
    };
    render();
    const timer=setInterval(render,500);
    return ()=>{clearInterval(timer);window.removeEventListener('resize',resize);el.remove()};
  };
  c.demo=s=>{
    const stage=document.createElement('div');
    stage.className='lr-stage';
    stage.innerHTML=`<img alt="" src="maps/${s.id}.png"><canvas width="1536" height="1024"></canvas><div class="lr-grid" ${s.grid?'':'hidden'}></div>`;
    stage.style.setProperty('--cw',s.size/1536*100+'%');
    stage.style.setProperty('--ch',s.size/1024*100+'%');
    document.body.style.backgroundColor=c.maps[s.id].color;
    document.body.append(stage);
    let seconds=0,base=s.hour,startTime;
    const progress=()=>seconds?Math.min(1,(Date.now()-startTime)/(1000*seconds)):0;
    const animate=c.animate(stage.querySelector('canvas'),()=>{
      if(seconds){s.hour=(base+8*progress())%24;if(progress()>=1)seconds=0}
      return {...s,resting:!!seconds};
    });
    const dispose=c.widget({read:()=>s,change:(k,v)=>s[k]=v,
      start:m=>{base=s.hour;seconds=m;startTime=Date.now()},stop:()=>seconds=0,
      status:()=>({progress:progress(),active:!!seconds,remaining:Math.ceil(seconds*(1-progress()))}),world:()=>s.hour,
      edit:()=>{animate();dispose();stage.remove();document.body.style.backgroundColor='#111c1a';c.open({current:s})}});
  };
})();
