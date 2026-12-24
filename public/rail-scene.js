/* Bankey Bihari Engineers · conceptual railway visualisation */
(() => {
  'use strict';
  const canvas = document.getElementById('railCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, ratio = 1, mode = 'restore';
  let userPaused = document.body.classList.contains('motion-paused'), onScreen = true, frameId = 0, previous = 0, elapsed = 0;
  const modes = new Set(['restore', 'inspect', 'analyse']);
  const colors = { restore: [235, 77, 65], inspect: [87, 197, 211], analyse: [100, 184, 199] };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const running = () => !userPaused && !reduced.matches && onScreen && !document.hidden;
  const project = (x, y, z = 0) => ({ x: width * .50 + x * unit + y * unit * .62, y: height * .51 - x * unit * .43 + y * unit * .42 - z * unit });
  let unit = 1;
  function path(points) {
    ctx.beginPath();
    points.forEach((p, i) => { const q = project(...p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); });
    ctx.closePath();
  }
  function polygon(points, fill, stroke) {
    path(points); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = .65; ctx.stroke(); }
  }
  function line(a, b, color, thickness = 1) {
    const p = project(...a), q = project(...b);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = color; ctx.lineWidth = thickness; ctx.stroke();
  }
  function prism(x0, x1, y0, y1, z0, z1, top, front, end) {
    polygon([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]], front);
    polygon([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], front);
    polygon([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]], end);
    polygon([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]], top);
  }
  function grid() {
    for (let i = -8; i <= 8; i++) {
      line([-8,i,0],[8,i,0], 'rgba(112,139,151,.055)');
      line([i,-8,0],[i,8,0], 'rgba(112,139,151,.055)');
    }
    const border = 'rgba(111,142,154,.14)';
    line([-4.8,-2.45,.01],[-3.9,-2.45,.01],border);
    line([-4.8,-2.45,.01],[-4.8,-1.7,.01],border);
    line([4.8,2.45,.01],[3.9,2.45,.01],border);
    line([4.8,2.45,.01],[4.8,1.7,.01],border);
  }
  function sleeper(x) {
    prism(x-.16,x+.16,-1.94,1.94,.02,.19,'#303a40','#18232a','#242e34');
    line([x-.16,-1.94,.19],[x-.16,1.94,.19],'rgba(141,153,159,.19)');
    for (const y of [-1.15,1.15]) {
      prism(x-.23,x+.23,y-.29,y+.29,.19,.23,'#303b42','#182229','#1c2a31');
      for (const dy of [-.24,.24]) {
        const p=project(x,y+dy,.25);
        ctx.beginPath();ctx.ellipse(p.x,p.y,unit*.047,unit*.027,0,0,Math.PI*2);ctx.fillStyle='#718088';ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y-.6,unit*.017,0,Math.PI*2);ctx.fillStyle='#26363e';ctx.fill();
      }
    }
  }
  function rail(y) {
    prism(-4.55,4.55,y-.20,y+.20,.23,.31,'#6d7980','#303c44','#47555f');
    prism(-4.55,4.55,y-.055,y+.055,.31,.66,'#65757f','#465762','#344750');
    const p=project(-4.55,y-.15,.74), q=project(4.55,y+.15,.74);
    const metal=ctx.createLinearGradient(p.x,p.y,q.x,q.y);
    metal.addColorStop(0,'#9cacb4');metal.addColorStop(.18,'#c1cbd0');metal.addColorStop(.44,'#7c939f');metal.addColorStop(.70,'#b6c4cd');metal.addColorStop(1,'#6c828f');
    prism(-4.55,4.55,y-.145,y+.145,.66,.77,metal,'#657b87','#91a3ad');
    line([-4.55,y-.145,.77],[4.55,y-.145,.77],'rgba(224,237,242,.62)',.8);
    line([-4.55,y+.145,.77],[4.55,y+.145,.77],'rgba(151,178,189,.50)',.7);
    line([-4.55,y+.057,.40],[4.55,y+.057,.40],'rgba(20,36,44,.5)',.6);
    // The rail's cut end exposes its physical profile without technical readings.
    const x=-4.56;
    polygon([[x,y-.20,.23],[x,y+.20,.23],[x,y+.20,.31],[x,y+.055,.34],[x,y+.055,.64],[x,y+.145,.66],[x,y+.145,.77],[x,y-.145,.77],[x,y-.145,.66],[x,y-.055,.64],[x,y-.055,.34],[x,y-.20,.31]],'#81939e','rgba(198,218,228,.5)');
    line([x,y-.18,.26],[x,y+.18,.26],'rgba(229,238,242,.45)',.75);
  }
  function glow(point, color, radius, intensity=1) {
    const g=ctx.createRadialGradient(point.x,point.y,0,point.x,point.y,radius);
    g.addColorStop(0,rgba(color,.55*intensity));g.addColorStop(.18,rgba(color,.27*intensity));g.addColorStop(1,rgba(color,0));
    ctx.fillStyle=g;ctx.fillRect(point.x-radius,point.y-radius,radius*2,radius*2);
  }
  function ring(x,y,z,r,color,alpha) {
    ctx.beginPath();
    for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,p=project(x+Math.cos(a)*r,y+Math.sin(a)*r,z);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);}
    ctx.strokeStyle=rgba(color,alpha);ctx.lineWidth=.9;ctx.stroke();
  }
  function scan(t) {
    const color=colors[mode], x=Math.sin(t*.28)*3.5;
    if(mode==='restore') {
      const p=project(x,1.15,.79);glow(p,color,unit*1.1,.85);
      // A narrow luminous seam follows the motion of the conceptual weld point.
      for(let i=0;i<24;i++) {
        const tail=x-i*.038, fade=(1-i/24)*.75;
        line([tail,1.04,.783],[tail,1.27,.783],rgba(color,fade),1.4);
      }
      line([x,1.15,.82],[x,1.15,1.26],rgba(color,.5),.8);
      ctx.fillStyle='#fff1d8';ctx.beginPath();ctx.arc(p.x,p.y,2.6,0,Math.PI*2);ctx.fill();
      if(running()) for(let i=0;i<14;i++) {
        const life=(t*.52+i*.071)%1, a=i*2.399;
        const sx=p.x+Math.cos(a)*unit*.61*life,sy=p.y-Math.abs(Math.sin(a))*unit*.54*life+unit*.13*life*life;
        ctx.strokeStyle=rgba(i%3===0?[255,218,151]:color,(1-life)*.70);ctx.lineWidth=.8;
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-Math.cos(a)*2.5,sy+2);ctx.stroke();
      }
      ring(x,1.15,.25,.40,color,.20);
    } else {
      const rails=mode==='analyse'?[-1.15,1.15]:[1.15];
      for(const y of rails) {
        const p=project(x,y,.79);glow(p,color,unit*.95,.55);
        prism(x-.24,x+.24,y-.21,y+.21,.79,.87,'#93bac4','#345864','#436977');
        line([x-.22,y+.215,.83],[x+.22,y+.215,.83],rgba(color,.95),1.2);
        const phase=(t*.38+.45)%1;
        for(let i=0;i<3;i++){
          const k=(phase+i/3)%1;
          ring(x,y,.29,.18+k*1.1,color,(1-k)*.32);
        }
        if(mode==='analyse') {
          for(let i=-3;i<=3;i++) {
            const extent=i*.24;
            polygon([[x,y,.81],[x+extent-.08,y-.05,.30],[x+extent+.08,y+.05,.30]],rgba(color,.045));
            line([x,y,.80],[x+extent,y,.31],rgba(color,.25),.8);
          }
        } else {
          const k=phase;
          line([x-.7,y,.32+k*.37],[x+.7,y,.32+k*.37],rgba(color,.55),1.1);
        }
      }
    }
  }
  function draw(t) {
    if(!width||!height)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    unit=Math.min(width/13.7,height/7.2);
    const backdrop=ctx.createRadialGradient(width*.55,height*.48,0,width*.55,height*.48,width*.7);
    backdrop.addColorStop(0,'rgba(37,59,72,.26)');backdrop.addColorStop(1,'rgba(10,19,27,0)');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,width,height);grid();
    ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=23;ctx.shadowOffsetY=20;
    polygon([[-4.6,-1.7,.01],[4.6,-1.7,.01],[4.6,1.7,.01],[-4.6,1.7,.01]],'rgba(0,0,0,.10)');ctx.restore();
    for(let x=4.25;x>=-4.3;x-=.67)sleeper(x);
    rail(-1.15);rail(1.15);scan(t);
    // Fine railside datum strokes add precision without suggesting measured data.
    for(let x=-4.4;x<=4.4;x+=.25)line([x,2.16,.01],[x,2.16+(Math.round((x+4.4)*4)%4===0?.13:.055),.01],'rgba(139,163,174,.20)',.65);
  }
  function tick(now) {
    frameId=0;if(!running())return;
    if(now-previous>=33.3){elapsed+=Math.min((now-previous)/1000,.08);previous=now;draw(elapsed);}
    frameId=requestAnimationFrame(tick);
  }
  function sync() {
    if(frameId){cancelAnimationFrame(frameId);frameId=0;}
    draw(elapsed);
    if(running()){previous=performance.now();frameId=requestAnimationFrame(tick);}
  }
  function resize() {
    const r=canvas.getBoundingClientRect();width=r.width;height=r.height;
    if(!width||!height)return;
    ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);sync();
  }
  function setMode(next){if(!modes.has(next))return;mode=next;sync();}
  function pause(value=true){userPaused=Boolean(value);sync();}
  window.addEventListener('bbe:mode',e=>setMode(e.detail?.mode));
  window.addEventListener('bbe:motion',e=>pause(e.detail?.paused));
  document.addEventListener('visibilitychange',sync);
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize,{passive:true});
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;sync();},{rootMargin:'60px'}).observe(canvas);
  window.BBELScene={setMode,pause};resize();
})();
