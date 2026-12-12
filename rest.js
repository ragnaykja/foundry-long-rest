(() => {
  const c=window.LangeRast,t=c.t,id='lange-rast';
  const rest=()=>game.settings.get(id,'rest');
  const write=data=>game.settings.set(id,'rest',data);
  const duration=8*3600;
  const seconds=r=>r.seconds??r.minutes*60;
  const fraction=r=>Math.min(1,Math.max(0,(c.now()-r.started)/(seconds(r)*1000)));
  let busy=false;
  Hooks.once('init',()=>game.settings.register(id,'rest',{scope:'world',config:false,type:Object,default:{active:false}}));
  c.status=scene=>{
    const r=rest();
    const active=r.active&&r.scene===scene.id;
    const block=!game.user.isActiveGM?t('gm'):r.active&&!active?t('busy'):!scene.active&&!active?t('ready'):'';
    const progress=active?fraction(r):0;
    return {active,block,progress,remaining:active?Math.ceil(seconds(r)*(1-progress)):0,
      hour:active?(c.worldHour()+(r.origin+duration*progress-game.time.worldTime)/3600+24)%24:null};
  };
  c.start=async(scene,seconds)=>{
    if(busy||rest().active||c.status(scene).block||!Number.isSafeInteger(seconds)||seconds<1)return;
    busy=true;
    try{
      await write({active:true,scene:scene.id,origin:game.time.worldTime,started:c.now(),seconds});
    }finally{busy=false}
  };
  async function finish(r){
    const scene=game.scenes.get(r.scene);
    if(scene)await scene.update({['flags.'+id+'.camp.hour']:c.worldHour()});
    await write({active:false});
  }
  c.stop=async scene=>{
    if(!game.user.isActiveGM||!c.status(scene).active)return;
    while(busy)await new Promise(resolve=>setTimeout(resolve,30));
    if(!c.status(scene).active)return;
    busy=true;
    try{await finish(rest())}finally{busy=false}
  };
  c.tick=async()=>{
    if(!game.user.isActiveGM||busy)return;
    const r=rest();
    if(!r.active)return;
    busy=true;
    try{
      const goal=r.origin+Math.floor(duration*fraction(r));
      const current=game.time.worldTime;
      if(!game.scenes.get(r.scene)?.active||current<r.origin||current>r.origin+duration){
        await finish(r);
        ui.notifications.warn(t('interrupted'));return;
      }
      // Absolute milestones prevent duplicate deltas after reconnects or a GM handover.
      if(goal>current && (goal>=r.origin+duration || goal-current>=duration/seconds(r)*.85))
        await game.time.advance(goal-current);
      if(game.time.worldTime>=r.origin+duration){
        await finish(r);ui.notifications.info(t('finished'));
      }
    }catch(error){
      console.error(error);
      ui.notifications.error(t('interrupted'));
      await write({active:false});
    }finally{busy=false}
  };
  Hooks.once('ready',()=>{if(game.user.isGM)setInterval(c.tick,200)});
})();
