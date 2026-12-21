/* Perspective apparatus for the 32 complex contributions to a fixed five-bit output. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const cap = (value, lower, upper) => Math.max(lower, Math.min(upper, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => a.map((v,i) => lerp(v,b[i],t));
  const font = 'system-ui, sans-serif';
  const teal = '#8ff7df', amber = '#ffd28d', lilac = '#b7acff';
  const fmt = p => (p*100).toFixed(3) + '%';
  const ease = x => {const t=cap(x,0,1);return t*t*(3-2*t);};
  function pairs(rows, opposed) {
    for(let i=0;i<rows.length;i++) for(let j=i+1;j<rows.length;j++) {
      const a=rows[i], b=rows[j], d=Math.sqrt(a.weight*b.weight);
      if(d && (opposed ? -1 : 1)*(a.real*b.real+a.imag*b.imag)/d>.99999) return [a,b];
    }
    return rows.slice(0,2);
  }
  function mount(host) {
    host.innerHTML = '<div class="bp-room"><div class="bp-head"><strong>3D 경로 확대경</strong><span>확대할 목표 · A에 8분+7분, B에 6분+5분+4분</span></div>' +
      '<div class="bp-picture"><canvas tabindex="0" class="bp-canvas" role="img" aria-label="회로 모형. 좌우 방향키나 회전 버튼으로 시점을 바꿀 수 있습니다."></canvas>' +
      '<div class="bp-orbit" role="group" aria-label="3D 시점"><button type="button" data-turn="-1" aria-label="시점 왼쪽으로" title="시점 왼쪽으로">↶</button><button type="button" data-turn="1" aria-label="시점 오른쪽으로" title="시점 오른쪽으로">↷</button></div></div>' +
      '<div class="bp-inspect"><div class="bp-lens" role="group" aria-label="기여 화살표 확대"><span>화살표 확대</span><button type="button" data-lens="all">32개 모두</button><button type="button" data-lens="aligned">같은 방향 두 개</button><button type="button" data-lens="opposed">반대 방향 두 개</button></div>' +
      '<p class="bp-explain"></p><p class="bp-result"></p></div></div>';
    const el = selector => host.querySelector(selector);
    const room = el('.bp-room'), canvas=el('canvas'), lens=el('.bp-lens');
    const body=el('.bp-explain'), result=el('.bp-result');
    const toggles=[...host.querySelectorAll('[data-lens]')], rotation=[...host.querySelectorAll('[data-turn]')];
    let ctx=null;
    try {ctx=canvas.getContext('2d');}catch{}
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const abort=new AbortController(), on=(target,name,fn,extra={})=>target.addEventListener(name,fn,{signal:abort.signal,...extra});
    let view=null, subset='all', yaw=-.09,pitch=.22, zoom=1;
    let w=0,h=0,ratio=1,projection=null,frame=0,start=0,playing=false,dead=false,drag=null;
    let marked=null,allPairs=null;
    function chosen() {return subset==='all' ? view.visual.contributions : allPairs[subset];}
    function copy() {
      if(!view || !view.visual) return;
      const mid=view.mode==='mid';
      room.dataset.mode=mid?'mid':'final';
      lens.hidden=mid || !view.executed || !ctx;
      rotation.forEach(btn=>btn.hidden=!ctx);
      toggles.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.lens===subset)));
      if(!view.executed) {
        body.textContent=mid ? '왼쪽은 가능한 중간 배치 32가지입니다. 이 조건을 실행하면 마지막 시행에서 실제로 읽힌 경로 하나가 켜집니다.' : '왼쪽은 중간에 가능한 배치 32가지입니다. 이 조건을 실행하면 각 배치에서 같은 도착점으로 이어지는 화살표를 볼 수 있어요.';
        result.textContent='';
      } else if(mid) {
        const sample=view.sample?.middle;
        const key=Number.isInteger(sample) ? '지난 시행의 중간 기록 '+letters(sample)+'가 켜졌습니다. ' : '';
        body.textContent=key+'오른쪽의 32개 칸은 가능한 중간 기록 32가지를 나타냅니다. 각 기록을 거쳐 이 목표에 이를 확률을 따로 구해 더합니다.';
        result.textContent='이 도착 배치 하나의 이론 확률 '+fmt(view.visual.midProbability)+' · A와 B를 맞바꾼 배치까지 포함한 빈도는 실험 집계에서 확인하세요.';
      } else {
        body.textContent=subset==='all' ? '빛길 하나는 이 목표에 이르는 중간 배치 한 가지의 기여입니다. 오른쪽 원에 그 기여 32개를 화살표로 이어 그렸습니다. 흰 화살표는 처음 점에서 마지막 점까지의 합입니다. 흰 화살표 길이의 제곱이 이 배치의 확률입니다.' : subset==='aligned' ? '32개 중 같은 방향의 기여 두 개를 확대했습니다. 둘째 화살표 끝이 출발점에서 더 멀어집니다. 나머지 30개도 실제 계산에 포함됩니다.' :
        '32개 중 반대 방향의 기여 두 개를 확대했습니다. 둘째 화살표 끝이 출발점으로 되돌아옵니다. 나머지 30개도 실제 계산에 포함됩니다.';
        result.textContent='32개를 모두 합친 이 도착 배치 하나의 이론 확률 '+fmt(view.visual.finalProbability)+' · 방향은 위상, 화살표의 합은 이 배치의 진폭입니다.';
      }
      if(!view.compared)result.textContent='';
      result.hidden=!result.textContent;
      canvas.setAttribute('aria-label',(mid?'중간에 읽기. ':'마지막에만 읽기. ')+body.textContent+' 좌우 방향키로 시점 회전.');
    }
    function letters(bits) {
      return Array.from({length:5},(_,j)=>bits&(1<<j)?'A':'B').join('');
    }
    function buildCamera() {
      const co=Math.cos(yaw),si=Math.sin(yaw),ct=Math.cos(pitch),st=Math.sin(pitch);
      const scale=Math.min(w/9.75,h/3.62)*zoom, baseY=.71;
      projection=(x,y,z)=>{
        const X=co*x-si*z,Z=si*x+co*z,Y=y-baseY;
        const s=scale*13/(13-ct*Z-st*Y);
        return [w*.5+X*s,h*.51-(ct*Y-st*Z)*s];
      };
    }
    const pr=p=>projection(p[0],p[1],p[2]);
    function stroke(points,color,width=1,closed=false) {
      if(points.length<2)return;
      ctx.beginPath();const a=pr(points[0]);ctx.moveTo(a[0],a[1]);
      for(let i=1;i<points.length;i++){const p=pr(points[i]);ctx.lineTo(p[0],p[1]);}
      if(closed)ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function face(points,fill,edge) {
      if(!points.length)return;
      ctx.beginPath();points.forEach((p,i)=>{const a=pr(p);i?ctx.lineTo(...a):ctx.moveTo(...a);});
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();
      if(edge){ctx.lineWidth=.8;ctx.strokeStyle=edge;ctx.stroke();}
    }
    function box(x,y,z,dx,dy,dz,palette) {
      const left=x-dx/2,right=x+dx/2,back=z-dz/2,front=z+dz/2;
      const f=[[left,y,front],[right,y,front],[right,y+dy,front],[left,y+dy,front]];
      const t=[[left,y+dy,back],[right,y+dy,back],[right,y+dy,front],[left,y+dy,front]];
      const sx=yaw<0?right:left; // side facing the moving camera
      const side=[[sx,y,front],[sx,y,back],[sx,y+dy,back],[sx,y+dy,front]];
      face(side,palette[2],palette[3]);face(f,palette[0],palette[3]);face(t,palette[1],palette[3]);
    }
    function bead(point,size,color,halo=0) {
      const p=pr(point);
      if(halo){
        const glow=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],halo);glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
        ctx.fillStyle=glow;ctx.fillRect(p[0]-halo,p[1]-halo,2*halo,2*halo);
      }
      ctx.beginPath();ctx.arc(p[0],p[1],size,0,TAU);ctx.fillStyle=color;ctx.fill();
    }
    function ring(cx,cy,z,rx,ry,from=0,to=TAU) {
      const steps=Math.max(4,Math.ceil(Math.abs(to-from)*12));
      return Array.from({length:steps+1},(_,i)=>[cx+rx*Math.cos(lerp(from,to,i/steps)),cy+ry*Math.sin(lerp(from,to,i/steps)),z]);
    }
    function tag(point,label,color) {
      const p=pr(point),size=w<430?10:12;
      ctx.font='650 '+size+'px '+font; const tw=ctx.measureText(label).width;
      const tx=cap(p[0],tw/2+3,w-tw/2-3),ty=cap(p[1],size+4,h-10);
      ctx.fillStyle='#0c1928df';ctx.fillRect(tx-tw/2-4,ty-size*.77-3,tw+8,size+6);
      ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,tx,ty-size*.18);
    }
    function arrowWorld(a,b,style,line=1.6,offset=0) {
      const s=pr(a),e=pr(b),dx=e[0]-s[0],dy=e[1]-s[1],len=Math.hypot(dx,dy);
      if(len<.09)return;
      const nx=-dy/len,ny=dx/len;
      const sx=s[0]+nx*offset,sy=s[1]+ny*offset,ex=e[0]+nx*offset,ey=e[1]+ny*offset;
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);
      ctx.lineWidth=line;ctx.strokeStyle=style;ctx.stroke();
      const head=cap(len*.35,1.2,Math.max(3,line*3));
      ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-dx/len*head+nx*head*.5,ey-dy/len*head+ny*head*.5);
      ctx.lineTo(ex-dx/len*head-nx*head*.5,ey-dy/len*head-ny*head*.5);ctx.closePath();ctx.fillStyle=style;ctx.fill();
    }
    const board={x:2.54,y:1.04,r:1.34,z:.15};
    const input=(i)=>[-3.94+(i%8)*.213,.34+(3-Math.floor(i/8))*.29,.11];
    const port=[-.38,.88,.06];
    function signal(i,mid) {
      const a=input(i),d=(i%8-3.5)*.084,
        b=[-1.82,.71+(.78-a[1])*.14,.10+d*.8], c=[-.88,.88+d*.60,.13+d*.52];
      const dest=mid?[1.24,.85+d,.14+d*.58]:[1.22,.94+d*.2,.14+d*.4];
      return [a, [a[0]+.08,a[1],.38], b,c, [port[0],port[1]+d*.58,port[2]+d*.52], [ .50,.97+d,.14+d*.7],dest];
    }
    function interpPath(points,t) {
      const v=cap(t,0,.99999)*(points.length-1),i=Math.floor(v);
      return blend(points[i],points[i+1],v-i);
    }
    function infrastructure(mid) {
      const sheet=ctx.createLinearGradient(0,0,0,h);sheet.addColorStop(0,'#172a3b');sheet.addColorStop(.52,'#102032');sheet.addColorStop(1,'#081320');ctx.fillStyle=sheet;ctx.fillRect(0,0,w,h);
      // A receding floor gives both cabinet faces and the rotating readout an explicit depth axis.
      for(let i=-7;i<=7;i++)stroke([[i,-.47,-3.4],[i,-.47,3.6]],'#8bb2d215',.75);
      for(let i=-5;i<=5;i++)stroke([[-7,-.47,i*.68],[7,-.47,i*.68]],'#8bb2d219',.75);
      // Light pools and two raised instrument rails anchor the three devices to the same bench.
      for(const [bx,bz,col] of [[-3.2,.2,'#396e803b'],[-.45,.0,mid?'#d58c483c':'#58bfab38'],[board.x,.06,mid?'#c68b4936':'#4c9fc636']]){
        const p=pr([bx,.55,bz]),r=Math.max(25,Math.min(w/7,h*.62));
        const g=ctx.createRadialGradient(p[0],p[1],1,p[0],p[1],r);
        g.addColorStop(0,col);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,2*r,2*r);
      }
      for(const z of [-.53,.78]) {
        stroke([[-4.5,-.43,z],[4.18,-.43,z]],'#5d8a9d54',1.1);
        stroke([[-2.30,-.42,z],[-.97,-.42,z]],'#67acb677',1.5);
        stroke([[.02,-.42,z],[1.28,-.42,z]],mid?'#bfa27d77':'#65b1bf77',1.5);
      }
      const steel=['#192f40','#466174','#243c4e','#617c8954'];
      box(-3.20,-.44,.02,2.47,.23,1.08,steel);
      box(2.54,-.44,.02,2.34,.20,1.02,steel);
      box(2.54,-.24,.02,.86,.28,.65,steel);
      box(-.46,-.44,.02,.90,.20,1.14,steel);
      box(-.46,-.24,.02,.56,.25,.71,steel);
      box(-3.20,-.17,-.05,2.05,1.86,.43,['#152f41','#537084','#385668','#9bbac83f']);
      for(let r=0;r<4;r++) {
        stroke([[-4.10,.20+r*.29,.25],[-2.30,.20+r*.29,.25]],'#5b7688',.72);
      }
      stroke([[-4.08,1.63,.19],[-2.33,1.63,.19]],'#81bcc1',1.8);
      for(let i=0;i<32;i++) {
        const [x,y]=input(i);
        face([[x-.067,y-.069,.168],[x+.067,y-.069,.168],[x+.067,y+.069,.168],[x-.067,y+.069,.168]],'#0b2130','#517381');
      }
      for(let side=0;side<2;side++){
        const x0=side?2.54:-3.20;
        for(let i=0;i<9;i++)stroke([[x0-.79+i*.185,-.36,.568],[x0-.705+i*.185,-.36,.568]],i<2?'#9cddcf':'#58798a',1.15);
      }
      for(let i=3;i>=1;i--){
        const rim=ring(board.x,board.y,board.z-i*.11,board.r+.048,board.r+.048);
        face(rim,'#263f50',i===3?'#7a94a1':'#456375');
      }
      const pts=ring(board.x,board.y,board.z-.02,board.r,board.r);face(pts,'#0b1b2c','#67818f');
      for(const [a,b] of [[.30,1.33],[2.18,2.76],[3.43,4.48],[5.55,5.96]]) {
        stroke(ring(board.x,board.y,board.z+.02,board.r+.025,board.r+.025,a,b),mid?'#f7ce8e':'#8be4df',1.9);
      }
      for(const R of [1,.90,.66,.37])stroke(ring(board.x,board.y,board.z,board.r*R,board.r*R),R===1?'#6c929f':'#5f859747',R===1?1.8:.7);
      for(let i=0;i<48;i++) {
        const a=i*TAU/48,l=i%4===0?.105:.047,b=board.r;
        stroke([[board.x+(b-l)*Math.cos(a),board.y+(b-l)*Math.sin(a),board.z],
               [board.x+b*Math.cos(a),board.y+b*Math.sin(a),board.z]],i%4===0?'#9eb2be':'#527181',.75);
      }
      // The central instrument is a rack of three transparent gates in camera space.
      for(let j=2;j>=0;j--){
        const z=.14-.20*j,x=port[0],y=port[1];
        const rim=ring(x,y,z,.43,.82);
        face(rim,mid?'#88633318':'#507f9b16',mid?'#d0a16eb0':'#80aaccac');
        stroke(ring(x,y,z,.49,.93,.21,Math.PI*1.62),j===0?(mid?amber:teal):'#6d8199',j===0?2.5:1.2);
      }
      if(mid){
        for(let j=-2;j<=2;j++)stroke([[port[0]+j*.094,.34,.18],[port[0]+j*.094,1.41,.18]],'#f3bf745c',1);
      }
    }
    function channel(mid,progress) {
      let activeSet;
      if(mid) activeSet=new Set(Number.isInteger(view.sample?.middle)&&view.executed?[view.sample.middle]:[]);
      else activeSet=new Set(view.executed?chosen().map(c=>c.input):[]);
      const curves=[];
      for(let i=0;i<32;i++){
        const path=signal(i,mid),active=activeSet.has(i);
        curves.push({i,path,active});
        stroke(path,active?(mid?'#f7c28268':subset==='all'?'#8acbe333':'#9af0de83'):'#51748920',active?1.1:.6);
      }
      for(const {i,path,active} of curves){
        const p=input(i);bead([p[0],p[1],.186],w<430?1.55:2.4,active?(mid?amber:teal):'#628197',active&&mid?9:0);
        if(!active)continue;
        stroke(path.slice(0,2),mid?amber:'#b3e9ee',1.18);
        if(progress<1) {
          const t=(progress*1.35+((i*19)%31)/32*.67)%1;
          bead(interpPath(path,t),mid?2.3:1.25,mid?'#fff1b3':'#b8ffe9');
        }
      }
    }
    function recordChart(progress) {
      const {x,y,z}=board,selected=view.executed?view.sample?.middle:null;
      const rows=view.visual.contributions;
      const max=Math.max(...rows.map(a=>a.weight));
      for(let i=0;i<32;i++){
        const col=i%8,r=Math.floor(i/8),cx=x+(col-3.5)*.185,cy=y+(.5-r/3)*.84;
        const hot=i===selected, t=view.executed ? cap(progress*2.25+.1-i*.024,.13,1):.25;
        const ratio=rows[i].weight/(max||1), d=.065;
        const color=hot?'#ffdf99':'rgba(238,177,99,'+(.17+.56*ratio*t)+')';
        face([[cx-d,cy-d,z+.03],[cx+d,cy-d,z+.03],[cx+d,cy+d,z+.03],[cx-d,cy+d,z+.03]],color,hot?'#fff4d7':'#d8aa703c');
        if(hot)stroke(ring(cx,cy,z+.04,.102,.102),amber,1.25);
      }
    }
    function vectorChart(progress) {
      const {x,y,z}=board;
      if(!view.executed) {
        stroke([[x-.61,y,z+.02],[x+.61,y,z+.02]],'#8aaac45b',1);
        stroke([[x,y-.61,z+.02],[x,y+.61,z+.02]],'#8aaac45b',1);
        bead([x,y,z+.02],3,'#abc6d6');return;
      }
      const parts=chosen(), positions=[[0,0]];
      for(const c of parts){const prev=positions.at(-1);positions.push([prev[0]+c.real,prev[1]+c.imag]);}
      const xs=positions.map(p=>p[0]),ys=positions.map(p=>p[1]);
      const midX=(Math.min(...xs)+Math.max(...xs))/2, midY=(Math.min(...ys)+Math.max(...ys))/2;
      const radius=Math.max(.001,...positions.map(p=>Math.hypot(p[0]-midX,p[1]-midY)));
      const scale=.92/radius;
      const point=(i)=>[x+(positions[i][0]-midX)*scale,y+(positions[i][1]-midY)*scale,z+.04];
      const whole=subset==='all', vis=lerp(.12,1,ease(progress))*parts.length;
      const end=point(parts.length),begin=point(0);
      for(let i=0;i<parts.length&&i<vis;i++) {
        const from=point(i),to=blend(from,point(i+1),cap(vis-i,0,1));
        const dot=parts[i].real*view.visual.sum.real+parts[i].imag*view.visual.sum.imag;
        const color=whole?(dot>=0?'#74dcca':'#b3a4f7'):(i===0?'#75e4ce':'#c1afff');
        arrowWorld(from,to,color,whole?(w<430?1.15:1.8):2.5,!whole&&subset==='opposed'?2.3:0);
      }
      if(whole && progress>.60) {
        const endNow=blend(begin,end,ease((progress-.60)/.40));
        ctx.save();ctx.shadowColor='#0b1725';ctx.shadowBlur=3;arrowWorld(begin,endNow,'#ffffff',w<430?1.65:2.5);ctx.restore();
      }
      bead(begin,whole?2.5:3.2,amber,6);if(progress>.94)bead(end,whole?2.2:2.5,subset==='opposed'?amber:'#effaff',5);
    }
    function paint(progress) {
      if(!ctx||!w||!h||!view?.visual||document.hidden)return;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineJoin='round';ctx.lineCap='round';
      buildCamera();
      const mid=view.mode==='mid';infrastructure(mid);
      channel(mid,progress);
      if(mid)recordChart(progress);else vectorChart(progress);
      tag([-3.21,-.35,1.35],'32개 후보', '#dce8f3');
      tag([-.42,-.35,1.35],mid?'중간 판독':'읽지 않고 통과',mid?amber:teal);
      tag([board.x,-.35,1.35],mid?'확률 더하기':'화살표 잇기',mid?amber:teal);
    }
    function loop(t) {
      frame=0;
      if(!playing||dead||document.hidden) return;
      if(!start)start=t;
      const progress=cap((t-start)/1500,0,1);
      paint(progress);
      if(progress<1)frame=requestAnimationFrame(loop);
      else playing=false;
    }
    function settle() {
      playing=false;
      if(frame)cancelAnimationFrame(frame);
      frame=0;paint(1);
    }
    function replay() {
      if(frame)cancelAnimationFrame(frame);
      frame=0;playing=false;start=0;
      if(reduce.matches||document.hidden||!ctx){paint(1);return;}
      playing=true;frame=requestAnimationFrame(loop);
    }
    function resize() {
      const rect=canvas.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      w=rect.width;h=rect.height;
      ratio=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      zoom=w<400?.99:1;
      paint(1);
    }
    function turn(amount) {yaw=cap(yaw+amount,-.58,.58);settle();}
    for(const b of rotation)on(b,'click',()=>turn(Number(b.dataset.turn)*.16));
    for(const b of toggles)on(b,'click',()=>{
      if(!view||!view.executed||view.mode==='mid')return;
      subset=b.dataset.lens;copy();replay();
    });
    on(canvas,'keydown',ev=>{
      if(!['ArrowLeft','ArrowRight','Home'].includes(ev.key))return;
      ev.preventDefault();if(ev.key==='Home'){yaw=-.09;pitch=.22;settle();}
      else turn(ev.key==='ArrowLeft'?-.10:.10);
    });
    on(canvas,'pointerdown',ev=>{if(ev.button!==0||!ev.isPrimary)return;drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,yaw,pitch};});
    on(canvas,'pointermove',ev=>{
      if(!drag||ev.pointerId!==drag.id)return;
      const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
      if(ev.pointerType==='touch' && Math.abs(dy)>Math.abs(dx)*1.6)return;
      if(Math.abs(dx)+Math.abs(dy)>5){
        if(!canvas.hasPointerCapture(ev.pointerId))canvas.setPointerCapture(ev.pointerId);
        yaw=cap(drag.yaw+dx*.005,-.58,.58);pitch=cap(drag.pitch+dy*.0025,.06,.45);settle();
      }
    });
    const release=ev=>{if(drag?.id===ev.pointerId)drag=null;};
    on(canvas,'pointerup',release);on(canvas,'pointercancel',release);on(canvas,'lostpointercapture',release);
    on(document,'visibilitychange',settle);
    if(reduce.addEventListener)on(reduce,'change',settle);
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
    if(observer)observer.observe(canvas);else on(window,'resize',resize);
    resize();
    return {
      update(next) {
        if(dead || !next?.visual?.contributions?.length)return;
        const prev=view;
        view=next;
        if(marked!==next.visual) {
          allPairs={aligned:pairs(view.visual.contributions,false),opposed:pairs(view.visual.contributions,true)};marked=next.visual;
        }
        if(!prev||prev.mode!==view.mode||!view.executed)subset='all';
        copy();
        if(!w)resize();
        if(view.executed&&(!prev||prev.mode!==view.mode||prev.shots!==view.shots))replay();
        else if(!playing)paint(1);
      },
      destroy() {
        if(dead)return;dead=true;playing=false;if(frame)cancelAnimationFrame(frame);
        observer?.disconnect();abort.abort();host.replaceChildren();
      }
    };
  }
  window.QPlayBakeryPaths=Object.freeze({mount});
})();
