(() => {
  const id='lange-rast',c=window.LangeRast,t=c.t;
  const root='modules/'+id+'/';
  const flag='flags.'+id+'.camp';
  const documentClass=name=>foundry.utils.getDocumentClass(name);
  function read(scene){
    const s=scene?.getFlag(id,'camp');
    if(!s||!Object.hasOwn(c.maps,s.id))return null;
    const state={...c.defaults(s.id),...s,minutes:0};
    const r=c.status(scene);
    if(r.active)state.hour=r.hour;
    return state;
  }
  const mapColor=key=>Number.parseInt(c.maps[key].color.slice(1),16);
  async function upgradeBackground(scene){
    if(!game.user.isActiveGM)return;
    const key=scene.getFlag(id,'camp')?.id;
    const level=scene.initialLevel;
    if(!level||level.background?.src!==root+'maps/'+key+'.png')return;
    const field=level.schema?.fields?.background?.fields?.color;
    const initial=field?.getInitialValue?.(level.toObject());
    const color=value=>typeof value==='string'?Number(value.replace('#','0x')):Number(value);
    const current=level.background.color;
    if(current!=null && (initial==null||color(current)!==color(initial)))return;
    if(color(current)!==mapColor(key))await level.update({'background.color':mapColor(key)});
  }
  function config(s){
    const mode=CONST.FOG_EXPLORATION_MODES;
    return {
      tokenVision:!s.global,
      fog:{mode:s.fogWar?mode.INDIVIDUAL:mode.DISABLED},
      environment:{globalLight:{enabled:s.global}},
      grid:{type:s.grid?CONST.GRID_TYPES.SQUARE:CONST.GRID_TYPES.GRIDLESS,size:s.size,distance:5,units:'ft'},
      flags:{[id]:{camp:s}}
    };
  }
  async function folder(){
    const match=game.folders.find(f=>f.type==='Scene'&&(f.getFlag(id,'folder')||(!f.folder&&['Lange Rast','Long Rest'].includes(f.name))));
    return match||await documentClass('Folder').create({type:'Scene',name:t('folder'),flags:{[id]:{folder:true}}});
  }
  function open(){
    if(!game.user.isGM)return;
    const viewed=canvas.scene,current=read(viewed);
    const actor=game.users.find(u=>!u.isGM&&u.character)?.character;
    const portrait=actor?.prototypeToken?.texture?.src||actor?.img;
    c.open({root,current,portrait,locked:!!current&&c.status(viewed).active,save:async(s,activate)=>{
      if(!game.user.isGM||canvas.scene!==viewed)throw Error(t('moved'));
      let scene;
      if(s.id===current?.id){
        if(c.status(viewed).active)s.hour=c.worldHour();
        scene=viewed;
        await scene.update(config(s));
      }else{
        const group=await folder();
        scene=await documentClass('Scene').create({
          name:c.title(s.id),folder:group.id,width:1536,height:1024,padding:0,
          levels:[{name:t('name'),background:{src:root+'maps/'+s.id+'.png',color:mapColor(s.id)}}],
          ...config(s),active:false,navigation:false
        });
        if(!scene)throw Error(t('failed'));
      }
      if(activate&&!scene.active)await scene.activate();
      else if(scene!==viewed)await scene.view();
    }});
  }
  Hooks.on('getSceneControlButtons',controls=>{
    if(!controls.tokens||!game.user.isGM)return;
    const tools=controls.tokens.tools;
    tools.langeRast={name:'langeRast',title:t('name'),icon:'fa-solid fa-campground',
      order:Object.keys(tools).length,button:true,onChange:open};
  });
  Hooks.on('renderSceneDirectory',(_app,el)=>{
    if(!game.user.isGM||el.querySelector('.lr-launch'))return;
    const area=el.querySelector('.directory-footer, .header-actions')||el;
    const b=document.createElement('button');
    b.type='button';b.className='lr-launch';b.textContent='⛺ '+t('name');b.onclick=open;area.append(b);
  });
  Hooks.once('ready',()=>{game.modules.get(id).api={open}});
  let stop=()=>{};
  function refresh(){
    stop();
    const scene=canvas.scene;
    if(!scene||!canvas.ready||!read(scene))return;
    upgradeBackground(scene).catch(error=>console.warn('Long Rest',error));
    const board=document.getElementById('board')||canvas.app.canvas||canvas.app.view;
    const layer=document.createElement('canvas');
    layer.width=1536;layer.height=1024;
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;left:0;top:0;width:1536px;height:1024px;pointer-events:none;transform-origin:0 0;z-index:0;';
    board.after(layer);
    const cancel=c.animate(layer,()=>({...read(scene),resting:c.status(scene).active}),()=>{
      if(!canvas.ready||canvas.scene!==scene||!read(scene))return false;
      const {x,y,width,height}=canvas.dimensions.sceneRect;
      const p=canvas.clientCoordinatesFromCanvas({x,y});
      const q=canvas.clientCoordinatesFromCanvas({x:x+width,y});
      const r=canvas.clientCoordinatesFromCanvas({x,y:y+height});
      layer.style.transform='matrix('+[(q.x-p.x)/1536,(q.y-p.y)/1536,(r.x-p.x)/1024,(r.y-p.y)/1024,p.x,p.y].join(',')+')';
      return true;
    });
    const hud=document.createElement('div');
    hud.className='lr-rest-hud';
    hud.innerHTML='<span></span><i></i><b></b>';
    board.after(hud);
    const showTime=()=>{
      const r=c.status(scene);
      hud.hidden=!r.active;
      if(!r.active)return;
      const hour=r.hour;
      hud.querySelector('span').textContent=(hour>=6&&hour<18?'☀ ':'☾ ')+t('name');
      hud.querySelector('b').textContent=c.format(hour)+' · '+r.remaining+' '+t('seconds');
      hud.style.setProperty('--elapsed',r.progress*100+'%');
    };
    showTime();
    const clock=setInterval(showTime,150);
    const dispose=game.user.isGM?c.widget({read:()=>read(scene),status:()=>c.status(scene),edit:open,
      change:(k,v)=>scene.update({[flag+'.'+k]:v}),start:m=>c.start(scene,m),stop:()=>c.stop(scene)}):null;
    stop=()=>{clearInterval(clock);hud.remove();cancel();dispose?.();layer.remove();stop=()=>{}};
  }
  Hooks.on('canvasReady',refresh);
  Hooks.on('canvasTearDown',()=>stop());
  Hooks.on('updateScene',scene=>{if(scene===canvas.scene&&!read(scene))stop()});
})();
