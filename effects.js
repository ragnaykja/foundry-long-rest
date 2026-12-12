(() => {
  const camp = window.LangeRast;
  camp.now=()=>window.game?.time?.serverTime??Date.now();
  camp.progress=s=>s.minutes?Math.min(1,Math.max(0,(camp.now()-s.start)/(60000*s.minutes))):0;
  camp.hour=s=>(s.hour+8*camp.progress(s))%24;
  const {sin,cos,PI,max,min} = Math;
  const seeds = Array.from({length:400},(_,i)=>Array.from({length:5},(_,k)=>(1+sin(i*317+k*77)*4317%1)%1));
  camp.paint = (ctx,state,t,weights,realTime) => {
    const {power,fx,fire,id}=state;
    const hour=camp.hour(state);
    const {x,y}=camp.maps[id];
    const rect=(color,opacity)=>{
      ctx.fillStyle=color;ctx.globalAlpha=opacity;ctx.fillRect(0,0,1536,1024);
    };
    function glow(x,y,r,color,a) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color+'00');
      ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,1536,1024);ctx.clip();
    const sun=cos((hour-12)*PI/12);
    rect(hour<12?'#ffc9ac':'#ee8037',.21*max(0,1-Math.abs(sun)*2.8));
    const shade=.61*min(1,max(0,.27-sun))-(state.brightness||0);
    rect(shade<0?'#fff5cd':'#021339',min(.88,Math.abs(shade)));
    const rain=weights.rain+weights.storm;
    if(rain)rect('#112036',power*.22*rain);
    if(weights.storm){
      const phase=realTime%11;
      rect('#dcefff',weights.storm*power*.29*(Math.exp(-phase*9)+.6*Math.exp(-Math.abs(phase-.34)*18)));
    }
    if(fire){
      const f=.5+.24*sin(t*9)+.16*sin(t*17)+.1*cos(t*24);
      ctx.globalCompositeOperation='destination-out';
      glow(x,y,195+f*45,'#ffffff',1);
      ctx.globalCompositeOperation='source-over';
      glow(x,y,175+f*36,'#ff9126',.05+.19*f);
      glow(x,y-5,28+f*12,'#ffdc57',.10+.23*f);
      for(let j=0;j<5;j++){
        const u=(t*2.7+j*.2)%1,px=x+8*sin(j*4);
        ctx.fillStyle=j%2?'#ffe777':'#ffb434';
        ctx.globalAlpha=.74*sin(PI*u);
        ctx.beginPath();ctx.moveTo(px-5,y+5);ctx.lineTo(px+6,y+5);
        ctx.quadraticCurveTo(px+3,y-10,px+6*sin(9*t+j),y-10-u*23);
        ctx.fill();
      }
      for(const [a,b,c] of seeds.slice(0,26)){
        const u=(t*(.45+c*.4)+a)%1;
        ctx.globalAlpha=sin(PI*u);ctx.fillStyle='#ffdc67';
        ctx.fillRect(x+(b-.5)*24+u*(24+sin(5*t+b*6)*11),y-u*(56+c*70),2,3);
      }
    }
    for(let i=0;i<seeds.length;i++){
      const [a,b,c,d,e]=seeds[i];
      if(i<52 && fx==='lights'){
        const k=max(0,sin(2*t+c*17)),px=a*1536+19*sin(t+b*10),py=b*1024+15*cos(t*.62+c*8);
        glow(px,py,11,'#fcfb59',k*.6);
        ctx.globalAlpha=k;ctx.fillStyle='#ffff99';ctx.fillRect(px-1,py-1,3,3);
      }
      if(i<58 && ['leaf','ash','petal'].includes(fx)){
        const ash=fx==='ash';
        const px=(a*1640+t*(25+30*c))%1640-50+15*sin(t+b*6);
        const py=(b*1100+t*(ash?-1:1)*(18+30*d)%1100+1100)%1100-38;
        ctx.save();ctx.translate(px,py);ctx.rotate(c*8+t*2);
        ctx.fillStyle=ash?'#ffd19d':fx==='petal'?'#ffcedb':'#df7729';
        ctx.globalAlpha=.78;ctx.beginPath();ctx.ellipse(0,0,ash?2:5,1.9,0,0,2*PI);ctx.fill();ctx.restore();
      }
      if(i>=power*400)continue;
      if(weights.fog&&i<24)glow((a*2536+t*(7+11*c))%2536-500,b*1024,480,'#d7e4ea',power*.19*weights.fog);
      for(let kind=0;kind<2;kind++){
        const snow=kind===1,alpha=snow?weights.snow:rain;
        if(!alpha)continue;
        const speed=(snow?50:730)*(1+c);
        const py=(b*1100+t*speed)%1100-35;
        const px=(a*1700+t*(snow?24:207)+18*sin(t+d*7))%1700-60;
        ctx.globalAlpha=alpha*(.24+e*(snow?.63:.26));
        ctx.strokeStyle=snow?'white':'#cfeaff';ctx.lineWidth=snow?1+c*2:1.5;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(snow?1:6),py+(snow?3:21));ctx.stroke();
      }
    }
    ctx.restore();
  };
  camp.animate=(el,get,position)=>{
    const ctx=el.getContext('2d');
    let raf,last=-100,phase=0,speed=1,previous,started;
    const weights={rain:0,storm:0,fog:0,snow:0};
    let from={...weights};
    function frame(ms){
      raf=requestAnimationFrame(frame);
      if(ms-last<32)return;
      const dt=last<0?0:min(.1,(ms-last)/1000);
      last=ms;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,el.width,el.height);
      if(position && !position(ctx))return;
      const state=get();
      if(previous!==state.weather){
        from={...weights};
        started=previous===undefined?ms-1600:ms;
        previous=state.weather;
      }
      const u=min(1,(ms-started)/1600),mix=u*u*(3-2*u);
      for(const key in weights)weights[key]=from[key]*(1-mix)+(key===previous?mix:0);
      // Integrate speed so changing tempo never jumps ahead or rewinds a particle.
      speed+=((state.resting?3:1)-speed)*(1-Math.exp(-dt*5));
      phase+=dt*speed;
      camp.paint(ctx,state,phase,weights,ms/1000);
    }
    raf=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(raf);
  };
})();
