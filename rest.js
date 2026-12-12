(() => {
  const c=window.LangeRast,t=c.t,id='lange-rast';
  const rest=()=>game.settings.get(id,'rest');
  const write=data=>game.settings.set(id,'rest',data);
  const duration=8*3600;
  let busy=false;
  Hooks.once('init',()=>game.settings.register(id,'rest',{scope:'world',config:false,type:Object,default:{active:false}}));
  c.status=scene=>{
    const r=rest();
    const active=r.active&&r.scene===scene.id;
    const block=!game.user.isActiveGM?t('gm'):r.active&&!active?t('busy'):!scene.active&&!active?t('ready'):'';
    return {active,block,progress:active?Math.min(1,Math.max(0,(game.time.worldTime-r.origin)/duration)):0};
  };
  c.start=async(scene,minutes)=>{
    if(busy||rest().active||c.status(scene).block||![1,5,15].includes(minutes))return;
    busy=true;
    try{
      await write({active:true,scene:scene.id,origin:game.time.worldTime,started:c.now(),minutes});
    }finally{busy=false}
  };
  async function finish(r){
    const scene=game.scenes.get(r.scene);
    await write({active:false});
    if(scene)await scene.update({['flags.'+id+'.camp.hour']:c.worldHour()});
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
      const elapsed=c.now()-r.started;
      const goal=r.origin+Math.floor(duration*Math.min(1,elapsed/(r.minutes*60000)));
      const current=game.time.worldTime;
      if(!game.scenes.get(r.scene)?.active||current<r.origin||current>r.origin+duration){
        await finish(r);
        ui.notifications.warn(t('interrupted'));return;
      }
      // Absolute milestones prevent duplicate deltas after reconnects or a GM handover.
      if(goal>current)await game.time.advance(goal-current);
      if(game.time.worldTime>=r.origin+duration){
        await finish(r);ui.notifications.info(t('finished'));
      }
    }catch(error){
      console.error(error);
      ui.notifications.error(t('interrupted'));
      await write({active:false});
    }finally{busy=false}
  };
  Hooks.once('ready',()=>{if(game.user.isGM)setInterval(c.tick,1000)});
})();
