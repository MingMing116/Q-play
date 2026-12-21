/* Q-play optical bench. Coordinates and camera are shared by the GPU renderer,
   the software renderer, and the pointer hit tests. No downloaded textures. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const add = (a,b) => a.map((x,i) => x+b[i]);
  const sub = (a,b) => a.map((x,i) => x-b[i]);
  const mul = (a,s) => a.map(x => x*s);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  function unit(a) { const len=Math.hypot(...a); return len ? mul(a,1/len) : [0,1,0]; }
  function axisPair(n) { const a = unit(cross(Math.abs(n[1])>.8 ? [0,0,1] : [0,1,0], n)); return [a,cross(n,a)]; }
  function radial(p,a,b,r,t) { return add(p, add(mul(a,r*Math.cos(t)),mul(b,r*Math.sin(t)))); }
  function material(hex,metal=0,emission=0) {
    const rgb = hex.match(/\w\w/g).map(t => parseInt(t,16)/255);
    return [...rgb,metal,emission];
  }
  const mat = {
    room:material('101123',.14), night:material('131726',.18), plate:material('33434d',.71),
    deck:material('38515c',.71), foot:material('252e39',.12), graphite:material('2f404b',.6),
    edge:material('72868c',.83), titanium:material('a8bab7',.87), silver:material('cad1c1',.90),
    brass:material('a17c43',.77), bronze:material('8e6334',.69), black:material('182232',.20),
    glass:material('164251',.84), lens:material('208597',.65), dial:material('17353b',.64),
    cyan:material('57dcd4',.15,.6), aqua:material('a5f4e5',.12,.85), amber:material('ffb76e',.13,.58),
    ivory:material('e0dfbd',.28,.2), ink:material('0d2930'), frost:material('82a5a7',.48)
  };
  const identity = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  function pose(x=0,y=0,z=0,rz=0,scale=1) {
    const c=Math.cos(rz)*scale, s=Math.sin(rz)*scale;
    return new Float32Array([c,s,0,0,-s,c,0,0,0,0,scale,0,x,y,z,1]);
  }
  function transform(p,m,normal=false) {
    const [x,y,z]=p;
    const k=normal ? 0 : 1;
    return [m[0]*x+m[4]*y+m[8]*z+m[12]*k,m[1]*x+m[5]*y+m[9]*z+m[13]*k,m[2]*x+m[6]*y+m[10]*z+m[14]*k];
  }
  function matmul(a,b) {
    const out=new Float32Array(16);
    for(let col=0;col<4;col++) for(let row=0;row<4;row++)
      out[col*4+row]=a[row]*b[col*4]+a[row+4]*b[col*4+1]+a[row+8]*b[col*4+2]+a[row+12]*b[col*4+3];
    return out;
  }
  function camera(width,height,yaw,elev) {
    const aspect=width/height, aim=[0,.92,-.1];
    const tan=Math.tan(33*Math.PI/360);
    const distance=Math.max(7.85, 3.26/(tan*aspect)+.7);
    const d=[Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev)];
    const eye=add(aim,mul(d,distance));
    const r=unit(cross([0,1,0],d)), up=cross(d,r);
    const view=new Float32Array([r[0],up[0],d[0],0,r[1],up[1],d[1],0,r[2],up[2],d[2],0,-dot(r,eye),-dot(up,eye),-dot(d,eye),1]);
    const n=.1,f=65;
    const projection=new Float32Array([1/(tan*aspect),0,0,0, 0,1/tan,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]);
    function project(p) {const v=sub(p,eye),z=-dot(v,d),scale=height/(2*tan*z);return [width/2+dot(v,r)*scale,height/2-dot(v,up)*scale,z];}
    return {eye,vp:matmul(projection,view),project};
  }

  /* Join solids in local coordinates. Each moving assembly has one GPU draw. */
  class Model {
    constructor(software) { this.data=[]; this.software=software; }
    tri(p,q,r,m,n=null) {
      const normals=n || Array(3).fill(unit(cross(sub(q,p),sub(r,p))));
      [p,q,r].forEach((v,i)=>this.data.push(...v,...normals[i],...m));
    }
    quad(a,b,c,d,m,n=null) {
      this.tri(a,b,c,m,n && [n[0],n[1],n[2]]); this.tri(a,c,d,m,n && [n[0],n[2],n[3]]);
    }
    box(x,y,z,w,h,d,m,bevel=.025) {
      const b=Math.min(bevel,h*.36,w*.2,d*.2);
      const rim=(yy,ww,dd,cut) => [[-ww+cut,-dd],[-ww,-dd+cut],[-ww,dd-cut],[-ww+cut,dd],[ww-cut,dd],[ww,dd-cut],[ww,-dd+cut],[ww-cut,-dd]].map(([a,c])=>[x+a,y+yy,z+c]);
      const layers=[rim(-h/2,w/2-b,d/2-b,b/2),rim(-h/2+b,w/2,d/2,b),rim(h/2-b,w/2,d/2,b),rim(h/2,w/2-b,d/2-b,b/2)];
      for(let j=0;j<3;j++) for(let i=0;i<8;i++){const k=(i+1)%8;this.quad(layers[j][k],layers[j+1][k],layers[j+1][i],layers[j][i],m);}
      for(let i=1;i<7;i++){this.tri(layers[3][0],layers[3][i],layers[3][i+1],m);this.tri(layers[0][0],layers[0][i+1],layers[0][i],m);}
    }
    cylinder(p,q,r,m,rEnd=r,segs=28) {
      const n=unit(sub(q,p)),[a,b]=axisPair(n);
      const count=this.software?Math.max(6,Math.round(segs*.57)):segs;
      for(let i=0;i<count;i++){
        const t=TAU*i/count,u=TAU*(i+1)/count;
        const o=radial(p,a,b,r,t),k=radial(p,a,b,r,u),j=radial(q,a,b,rEnd,t),l=radial(q,a,b,rEnd,u);
        const slope=(r-rEnd)/Math.max(.0001,Math.hypot(...sub(q,p)));
        const nn=tt=>unit(add(radial([0,0,0],a,b,1,tt),mul(n,slope)));
        const no=nn(t),nk=nn(u);
        this.quad(o,k,l,j,m,[no,nk,nk,no]); this.tri(p,k,o,m,[-1,-1,-1].map(()=>mul(n,-1))); this.tri(q,j,l,m,[n,n,n]);
      }
    }
    hoop(p,axis,outer,inner,depth,m,segments=64) {
      const n=unit(axis),[a,b]=axisPair(n),end=add(p,mul(n,depth/2)),start=sub(p,mul(n,depth/2));
      const count=this.software?Math.max(12,Math.round(segments*.53)):segments;
      for(let i=0;i<count;i++) {
        const t=TAU*i/count,u=TAU*(i+1)/count;
        const v=(base,r,theta)=>radial(base,a,b,r,theta);
        const ab=v(start,outer,t),bb=v(start,outer,u),af=v(end,outer,t),bf=v(end,outer,u);
        const ai=v(start,inner,t),bi=v(start,inner,u),aj=v(end,inner,t),bj=v(end,inner,u);
        const na=v([0,0,0],1,t),nb=v([0,0,0],1,u);
        this.quad(ab,bb,bf,af,m,[na,nb,nb,na]);this.quad(af,bf,bj,aj,m,[n,n,n,n]);
        this.quad(ai,aj,bj,bi,m,[mul(na,-1),mul(na,-1),mul(nb,-1),mul(nb,-1)]);
        const back=mul(n,-1);this.quad(ab,ai,bi,bb,m,[back,back,back,back]);
      }
    }
    line(a,b,r,m,segments=8) {this.cylinder(a,b,r,m,r,segments);}
  }

  const stations={A:[-2.16,.14,.56],B:[2.16,.14,.56]};
  const port=[0,.24,.83], ringCenter=[0,1.47,-.23];
  const front=[0,0,1], vertical=[0,1,0];
  function apparatus(software) {
    const groups={};
    const newPart=key => (groups[key]=new Model(software));
    const bench=newPart('bench');
    // Slab, milled bevel and continuous inlaid rail.
    bench.box(0,-.34,0,7.7,.5,3.9,mat.graphite,.12);
    bench.box(0,-.097,0,7.56,.12,3.78,mat.edge,.055);
    bench.box(0,-.016,0,7.48,.08,3.7,mat.deck,.035);
    bench.box(0,-.23,1.957,6.9,.019,.014,mat.frost,.003);
    for(const x of [-2.9,2.9])for(const z of [-1.55,1.55])bench.box(x,-.64,z,.6,.18,.48,mat.foot);
    // A field of tapped holes makes the tabletop read as an optical breadboard.
    // Their top discs are flat, so they never require a small 3-D cylinder.
    const holes=software ? 11:19;
    for(let i=0;i<holes;i++) for(let j=0;j<8;j++){
      const x=-3.5+i*7/(holes-1),z=-1.57+j*.45;
      if(Math.abs(x)<2.74&&z>-.92&&z<1.36)continue;
      for(let k=0;k<8;k++){const a=TAU*k/8,b=TAU*(k+1)/8,r=.037;
        bench.tri([x,.026,z],[x+r*Math.cos(b),.026,z+r*Math.sin(b)],[x+r*Math.cos(a),.026,z+r*Math.sin(a)],mat.black,[vertical,vertical,vertical]);}
    }
    for(const side of [-1,1]) {
      const x=side*2.16,tint=side<0?mat.cyan:mat.amber;
      bench.box(x,.09,.56,1.23,.13,1.22,mat.graphite,.055);
      bench.box(x,.16,.56,1.12,.04,1.10,mat.edge,.015);
      bench.hoop([x,.19,.56],vertical,.47,.43,.045,mat.black);
      bench.hoop([x,.215,.56],vertical,.443,.42,.011,tint,52);
      for(const off of [-.49,.49]) for(const z of [.11,1.01]) {
        if(!software)bench.cylinder([x+off,.18,z],[x+off,.194,z],.031,mat.silver,.027,10);
      }
      // A segmented conduit feeds each sample dock into the main assembly.
      bench.box(side*1.29,.054,.5,1.08,.06,.13,mat.graphite);
      bench.box(side*1.29,.094,.5,1.02,.017,.032,tint,.001);
      for(let n=0;n<6;n++)bench.box(side*(.89+n*.13),.103,.5,.025,.02,.083,mat.plate,.003);
    }
    const equalizer=newPart('rack');
    equalizer.box(0,.104,-.24,2.1,.18,1.43,mat.plate,.07);
    equalizer.box(0,.212,-.21,1.96,.07,1.30,mat.edge,.025);
    equalizer.box(0,.271,-.20,1.86,.1,1.22,mat.graphite,.045);
    for(const x of [-.78,.78]) {
      equalizer.box(x,.64,-.255,.19,.78,.66,mat.plate,.045);
      equalizer.box(x,.65,-.24,.105,.66,.73,mat.edge,.035);
      equalizer.cylinder([x-.14,1.05,-.23],[x+.14,1.05,-.23],.13,mat.brass,.13);
    }
    // Layered machined analyzer; multiple levels are visible during orbit.
    for(const [z,outer,inner,thickness,m] of [[-.48,.95,.57,.20,mat.plate],[-.36,.98,.83,.09,mat.edge],[-.27,1.0,.81,.11,mat.graphite],[-.175,.966,.80,.085,mat.brass],[-.103,.945,.765,.08,mat.titanium],[-.049,.917,.77,.032,mat.dial]]) {
      equalizer.hoop([0,ringCenter[1],z],front,outer,inner,thickness,m);
    }
    for(let i=0;i<(software?24:60);i++){
      const t=TAU*i/(software?24:60),big=i%(software?2:5)===0;
      const r1=big?.815:.854,r2=.892;
      const xy=r=>[r*Math.sin(t),ringCenter[1]+r*Math.cos(t),-.023];
      equalizer.line(xy(r1),xy(r2),big?.014:.0065,big?mat.ivory:mat.frost,5);
    }
    for(let i=0;i<10;i++) {
      const t=TAU*(i+.5)/10, x=.983*Math.cos(t),y=ringCenter[1]+.983*Math.sin(t);
      equalizer.cylinder([x,y,-.29],[x,y,-.11],.036,mat.silver,.041,8);
    }
    const wheel=newPart('wheel');
    wheel.hoop([0,0,.008],front,.767,.675,.082,mat.graphite);
    wheel.hoop([0,0,.056],front,.714,.682,.021,mat.cyan);
    wheel.hoop([0,0,-.19],front,.675,.61,.11,mat.glass);
    wheel.hoop([0,0,-.261],front,.66,.57,.05,mat.brass);
    wheel.hoop([0,0,-.270],front,.575,.55,.034,mat.lens);
    wheel.hoop([0,0,-.33],front,.5,.482,.02,mat.cyan);
    // Facing aperture: thin slats emphasize that it is a rotating analyzer.
    for(let i=-3;i<=3;i++) {
      const x=i*.167, dy=Math.sqrt(.585*.585-x*x);
      wheel.line([x,-dy,-.19],[x,dy,-.19],i===0?.023:.012,i===0?mat.aqua:mat.lens,8);
    }
    wheel.cylinder([0,.735,.035],[0,.735,.171],.084,mat.brass,.066,24);
    wheel.cylinder([0,.735,.165],[0,.735,.181],.055,mat.aqua,.045,20);
    wheel.line([0,.66,.099],[0,.779,.099],.021,mat.aqua,8);
    // Pickup coil and optical port on the rear axis.
    equalizer.cylinder([0,1.47,-1.27],[0,1.47,-.76],.35,mat.plate,.27,48);
    for(let i=0;i<5;i++)equalizer.hoop([0,1.47,-1.2+i*.09],front,.315-i*.012,.20,.032,i%2?mat.graphite:mat.edge,44);
    equalizer.cylinder([0,1.47,-.785],[0,1.47,-.735],.225,mat.glass,.205,44);
    equalizer.cylinder([0,1.47,-.739],[0,1.47,-.713],.135,mat.lens,.07,44);
    equalizer.box(0,.59,-1.14,.33,.93,.36,mat.graphite,.04);
    equalizer.box(0,.093,.89,.96,.12,.99,mat.graphite,.04);
    equalizer.box(0,.163,.87,.86,.10,.9,mat.edge,.03);
    equalizer.hoop([0,.23,.83],vertical,.405,.33,.075,mat.brass,48);
    // Flexible leads from the analyser to the rear connector plate.
    for(const side of [-1,1]){
      const path=[[side*.62,.49,-.59],[side*.76,.27,-.82],[side*1.12,.14,-.95],[side*1.37,.10,-1.15],[side*1.38,.12,-1.40]];
      for(let i=0;i<path.length-1;i++)equalizer.line(path[i],path[i+1],.045,mat.black,10);
      equalizer.box(side*1.38,.11,-1.51,.40,.14,.27,mat.edge,.025);
      equalizer.cylinder([side*1.38,.16,-1.48],[side*1.38,.16,-1.33],.085,mat.brass,.069,12);
    }
    // Three real axial adjustment screws sit to one side of the pickup stage.
    for(const side of [-1,1]){
      equalizer.cylinder([side*.84,.75,-.27],[side*1.04,.75,-.27],.075,mat.brass,.075,20);
      equalizer.cylinder([side*1.03,.75,-.27],[side*1.13,.75,-.27],.11,mat.graphite,.105,20);
      equalizer.hoop([side*1.116,.75,-.27],[1,0,0],.106,.058,.024,mat.edge,32);
    }
    // Faint engraved lane markings for alignment and handling.
    for(const side of [-1,1])for(let j=0;j<8;j++){
      const x=side*(1.37+.216*j);
      bench.box(x,.032,1.35,.015,.009,j%4===0?.15:.074,mat.frost,.001);
    }
    // Raised housing lips and a real serial-plate label on each cartridge.
    for(const id of ['A','B']) {
      const body=newPart(id), accent=id==='A'?mat.cyan:mat.amber;
      const cyl=(y1,y2,r1,r2,m,n=44)=>body.cylinder([0,y1,0],[0,y2,0],r1,m,r2,n);
      cyl(.035,.095,.32,.405,mat.edge);
      cyl(.095,.19,.405,.415,mat.graphite);
      cyl(.186,.214,.417,.417,accent);
      cyl(.217,.31,.406,.36,mat.titanium);
      // A clear vial is indicated by its reflective silhouette; the sample is
      // visible through the open centre and is identical for either assignment.
      const crystal=id==='A'?material('49ddeb',.72,.70):material('ffab48',.74,.60);
      cyl(.34,.39,.296,.285,mat.glass);
      for(let n=0;n<13;n++) {
        const a=n*2.39996,r=.217*Math.sqrt(n/12),x=r*Math.cos(a),z=r*Math.sin(a);
        const y=.37+.026*Math.sin(2.4*n),size=.049+(n%3)*.013;
        body.cylinder([x,y,z],[x+.014,y+.077,z],size*.59,crystal,size,5);
        body.cylinder([x+.014,y+.077,z],[x+.029,y+.12+(n%4)*.016,z-.012],size,crystal,.006,5);
      }
      for(const a of [-.27,2.73,3.44]){
        const x=.327*Math.cos(a),z=.327*Math.sin(a);
        body.line([x,.37,z],[x,.72,z],.012,mat.frost,7);
      }
      body.hoop([0,.695,0],vertical,.331,.324,.009,mat.frost,48);
      cyl(.31,.371,.353,.353,mat.black);
      cyl(.72,.80,.353,.353,mat.graphite);
      cyl(.80,.84,.357,.407,mat.brass);
      cyl(.84,.95,.412,.414,mat.edge);
      cyl(.95,.987,.415,.385,mat.graphite);
      cyl(.987,1.005,.345,.343,accent);
      cyl(1.005,1.04,.322,.287,mat.plate);
      cyl(1.039,1.055,.166,.153,mat.black);
      cyl(1.055,1.065,.09,.086,accent);
      for(let i=0;i<4;i++) {
        const t=TAU*i/4+TAU/8,s=Math.sin(t),c=Math.cos(t);
        body.line([.338*c,.33,.338*s],[.338*c,.77,.338*s],.027,mat.titanium,8);
      }
      body.box(0,.735,.335,.24,.242,.047,mat.graphite,.012);
      const label=(ax,ay,bx,by)=>body.line([ax*.83,.735+ay*.83,.369],[bx*.83,.735+by*.83,.369],.016,mat.ivory,7);
      if(id==='A'){label(-.075,-.092,0,.094);label(0,.094,.075,-.092);label(-.045,-.02,.045,-.02);}
      else{label(-.065,-.09,-.065,.09);label(-.06,.09,.045,.09);label(.045,.09,.07,.057);label(.07,.057,.054,.014);label(.055,.009,-.055,0);label(.045,0,.075,-.036);label(.075,-.036,.071,-.075);label(.071,-.075,.042,-.093);label(.042,-.093,-.06,-.09);}
    }
    const light=newPart('signal');
    light.cylinder([0,0,-.13],[0,0,.095],.079,mat.aqua,.065,28);
    const detector=(name,m) => {
      const d=newPart(name);d.box(0,0,0,.17,.072,.028,m,.013);return d;
    };
    detector('positive',mat.cyan);detector('negative',mat.amber);
    // Gallery rails and equipment silhouettes leave negative space at the top.
    const room=newPart('room');
    room.box(0,-.815,-.2,28,.16,19,mat.night,.025);
    room.box(0,2.02,-5.42,24,5.6,.12,mat.room,.025);
    for(let i=-5;i<=5;i++){
      const x=i*1.80;room.box(x,1.85,-5.32,.085,5.0,.09,mat.night,.014);
    }
    room.box(0,1.89,-5.28,19,.033,.12,mat.plate,.008);
    room.box(0,-.31,-5.22,19,.10,.12,mat.plate,.02);
    const ice=material('75aab2',.21,.38), muted=material('314956',.55);
    for(const x of [-5.75,-3.8,3.85,5.75]) {
      room.box(x,.12,-3.04,1.45,1.75,.54,mat.night,.06);
      room.box(x,1.03,-3.04,1.5,.092,.62,mat.edge,.025);
      room.box(x,.24,-2.745,1.29,.94,.04,muted,.014);
      for(let j=0;j<6;j++)room.box(x,.0+j*.11,-2.709,.85,.026,.025,mat.night,.004);
      room.box(x+.49,.77,-2.69,.11,.032,.022,ice,.004);
    }
    for(const x of [-3.0,3.0]){
      room.box(x,2.53,-5.22,1.76,.095,.07,mat.night,.014);
      room.box(x,2.52,-5.16,1.56,.032,.039,ice,.007);
    }
    return Object.entries(groups).map(([key,g])=>({key,data:new Float32Array(g.data)}));
  }
  const vertexSource = `
    attribute vec3 aPosition, aNormal, aColor;
    attribute float aMetal, aEmission;
    uniform mat4 uVP, uModel;
    varying vec3 vWorld, vNormal, vColor;
    varying float vMetal, vEmission;
    void main() {
      vWorld=(uModel*vec4(aPosition,1.)).xyz;
      vNormal=mat3(uModel)*aNormal;
      vColor=aColor; vMetal=aMetal; vEmission=aEmission;
      gl_Position=uVP*vec4(vWorld,1.);
    }`;
  const fragmentSource = `
    precision highp float;
    varying vec3 vWorld, vNormal, vColor;
    varying float vMetal,vEmission;
    uniform vec3 uEye,uA,uB;
    uniform float uPower,uScan;
    float lobe(vec3 r,vec3 n,float p) {return pow(max(dot(r,normalize(n)),0.),p);}
    float contact(vec2 p,vec2 c,vec2 radius) {vec2 d=(p-c)/radius;return exp(-dot(d,d));}
    void main(){
      vec3 n=normalize(vNormal),v=normalize(uEye-vWorld),r=reflect(-v,n);
      float sky=.5+.5*n.y;
      vec3 key=normalize(vec3(-.53,.85,.38)),fill=normalize(vec3(.75,.50,-.35));
      vec3 base=pow(vColor,vec3(2.0));
      float keyLight=max(dot(n,key),0.),fillLight=max(dot(n,fill),0.);
      vec3 diffuse=base*(vec3(.18,.265,.31)+sky*vec3(.26,.35,.4)+keyLight*vec3(1.02,1.05,.94)+fillLight*vec3(.51,.39,.27));
      // Broad overhead softboxes and slender reflected strips in turned metal.
      vec3 env=vec3(.07,.104,.135)+max(r.y,0.)*vec3(.11,.18,.19);
      env+=vec3(1.3,1.9,2.1)*lobe(r,vec3(-.63,.75,.05),14.);
      env+=vec3(1.44,1.21,.85)*lobe(r,vec3(.75,.58,.28),18.);
      env+=vec3(.3,1.04,1.20)*lobe(r,vec3(.1,.3,-.9),11.);
      float strip=exp(-abs(r.x+.41)*16.)*smoothstep(-.05,.56,r.y);
      env+=strip*vec3(.62,.81,.89);
      env+=vec3(.38,.23,.82)*lobe(r,vec3(.73,.15,-.68),8.);
      float fres=pow(1.-max(dot(n,v),0.),3.);
      vec3 color=diffuse+env*mix(vec3(.025+.11*fres),(.09+.78*base)*(.53+.55*fres),vMetal);
      color+=vec3(.14,.21,.2)*pow(max(dot(reflect(-key,n),v),0.),50.)*(.17+vMetal);
      // Pools of light around the optical bench with fall-off toward the room.
      vec3 fromLamp=vec3(-2.4,4.4,2.2)-vWorld;
      float keyPool=clamp(22./(4.+dot(fromLamp,fromLamp)),.29,1.16);
      color*=mix(.56,1.20,keyPool);
      vec3 cold=vec3(-2.1,1.3,-1.6)-vWorld, warm=vec3(2.55,1.5,-.40)-vWorld;
      float coldLight=(.13+max(dot(n,normalize(cold)),0.)) / (1.+.75*dot(cold,cold));
      float warmLight=(.13+max(dot(n,normalize(warm)),0.)) / (1.+.90*dot(warm,warm));
      color+=(.095+base)*vec3(.045,.64,.85)*coldLight;
      color+=(.095+base)*vec3(1.25,.48,.13)*warmLight;
      color+=vMetal*pow(1.-max(dot(n,v),0.),3.)*vec3(.13,.19,.28);
      color*=1.+.018*vMetal*sin(140.*(vWorld.y+.08*vWorld.x))*.65;
      if(n.y>.8 && vWorld.y<.25 && vWorld.y>-.08){
        float shadow=.5*contact(vWorld.xz,vec2(0.,-.29),vec2(1.14,.82));
        shadow+=.45*contact(vWorld.xz,uA.xz+vec2(.05,-.04),vec2(.52,.54));
        shadow+=.45*contact(vWorld.xz,uB.xz+vec2(.05,-.04),vec2(.52,.54));
        shadow+=.35*contact(vWorld.xz,vec2(.36,-.58),vec2(1.15,1.02));
        shadow+=.36*contact(vWorld.xz,uA.xz+vec2(.33,-.23),vec2(.70,.67));
        shadow+=.36*contact(vWorld.xz,uB.xz+vec2(.33,-.23),vec2(.70,.67));
        color*=1.-min(shadow,.86);
      }
      color+=base*vEmission*uPower*1.22;
      color+=vec3(.05,.32,.36)*uScan*exp(-2.2*length(vWorld-vec3(0.,1.46,-.18)));
      float fog=smoothstep(1.6,7.,-vWorld.z)*.78;
      color=mix(color,vec3(.010,.013,.037),fog);
      color=color/(1.+color*.52);
      color=pow(max(color,vec3(0.)),vec3(.5));
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*4375.54)-.5;
      gl_FragColor=vec4(color+grain*.012,1.);
    }`;

  function makeGPU(canvas) {
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'low-power'});
    if(!gl)return null;
    const program=gl.createProgram(),shaders=[];
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||'Shader compilation');
      gl.attachShader(program,s);shaders.push(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Shader link');
    gl.useProgram(program);
    shaders.forEach(s=>{gl.detachShader(program,s);gl.deleteShader(s);});
    const attrs=[['aPosition',3,0],['aNormal',3,3],['aColor',3,6],['aMetal',1,9],['aEmission',1,10]]
      .map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
    const uniform=name=>gl.getUniformLocation(program,name);
    const u=Object.fromEntries(['uEye','uVP','uA','uB','uPower','uScan','uModel'].map(key=>[key,uniform(key)]));
    const parts=apparatus(false).map(g=>{
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,g.data,gl.STATIC_DRAW);
      return {key:g.key,buffer,count:g.data.length/11};
    });
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.08,.125,.16,1);
    return {
      mode:'webgl',
      draw(view,poses,powers,scan,width,height){
        if(gl.isContextLost())return;
        gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(u.uEye,view.eye);gl.uniformMatrix4fv(u.uVP,false,view.vp);
        gl.uniform3fv(u.uA,poses.A.slice(12,15));gl.uniform3fv(u.uB,poses.B.slice(12,15));gl.uniform1f(u.uScan,scan);
        for(const part of parts){
          if(powers[part.key]===0)continue;
          gl.uniform1f(u.uPower,powers[part.key]??1);
          gl.uniformMatrix4fv(u.uModel,false,poses[part.key]||identity);
          gl.bindBuffer(gl.ARRAY_BUFFER,part.buffer);
          for(const [loc,size,offset] of attrs){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,44,offset*4);}
          gl.drawArrays(gl.TRIANGLES,0,part.count);
        }
      },
      destroy(){parts.forEach(g=>gl.deleteBuffer(g.buffer));gl.deleteProgram(program);}
    };
  }

  function makeSoftware(canvas) {
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return null;
    const light=unit([-.45,.74,.52]);
    // Smaller tessellation, same physical components and hit-test geometry.
    const groups=apparatus(true).map(g=>{
      const faces=[],d=g.data;
      for(let i=0;i<d.length;i+=33){
        const at=j=>Array.from(d.subarray(j,j+3)),a=at(i),b=at(i+11),c=at(i+22);
        const n=unit(cross(sub(b,a),sub(c,a)));
        faces.push({a,b,c,n,shade:unit(add(add(at(i+3),at(i+14)),at(i+25))),color:at(i+6),metal:d[i+9],emission:d[i+10]});
      }
      return {key:g.key,faces,stamp:null,projected:null};
    });
    return {mode:'software',destroy(){},draw(cam,poses,powers,scan,w,h){
      const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#162d3b');grad.addColorStop(1,'#14232c');
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      const sorted=[];
      const viewStamp=[w,h,...cam.eye].join(',');
      for(const group of groups){
        if(powers[group.key]===0)continue;
        const m=poses[group.key]||identity,staticPart=m===identity,power=powers[group.key]??1;
        const stamp=viewStamp+','+Array.from(m).join(',')+','+power;
        if(group.stamp===stamp){for(const face of group.projected)sorted.push(face);continue;}
        const projected=[];
        for(const f of group.faces){
          const a=staticPart?f.a:transform(f.a,m);
          const n=staticPart?f.n:transform(f.n,m,true),toEye=sub(cam.eye,a);
          if(dot(n,toEye)<=0)continue;
          const project=p=>cam.project(staticPart?p:transform(p,m));
          const A=cam.project(a),B=project(f.b),C=project(f.c);
          if(Math.min(A[2],B[2],C[2])<.1)continue;
          if([A,B,C].every(p=>p[0]<0)||[A,B,C].every(p=>p[0]>w)||[A,B,C].every(p=>p[1]<0)||[A,B,C].every(p=>p[1]>h))continue;
          const shade=staticPart?f.shade:unit(transform(f.shade,m,true));
          const spec=Math.pow(Math.max(0,dot(shade,unit(add(unit(toEye),light)))),14)*f.metal;
          let brightness=.57+.45*Math.max(dot(shade,light),0)+.10*shade[1]+f.emission*.69*power;
          if(group.key==='room')brightness*=.70;
          const rgb=f.color.map((ch,i)=>Math.round(clamp(255*ch*brightness+spec*[71,92,101][i],0,255)));
          projected.push({points:[A,B,C],z:(A[2]+B[2]+C[2])/3,fill:'rgb('+rgb.join(',')+')'});
        }
        group.projected=projected;group.stamp=stamp;for(const face of projected)sorted.push(face);
      }
      sorted.sort((a,b)=>b.z-a.z);
      ctx.lineWidth=.55;
      for(const {points:[a,b,c],fill} of sorted){
        ctx.fillStyle=fill;ctx.strokeStyle=fill;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fill();ctx.stroke();
      }
    }};
  }
  function mount(canvas,handlers={}) {
    const parent=canvas.parentElement;
    const previousPosition=parent.style.position,previousCursor=canvas.style.cursor,previousTouch=canvas.style.touchAction;
    if(getComputedStyle(parent).position==='static')parent.style.position='relative';
    canvas.style.touchAction='none';canvas.style.cursor='grab';
    const layer=document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;overflow:hidden;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 51% 50%,transparent 46%,rgba(3,11,19,.21) 100%)';
    parent.insertBefore(layer,canvas.nextSibling);
    function tag(kind,color) {
      const el=document.createElement('span');
      el.style.cssText='position:absolute;left:0;top:0;white-space:nowrap;transform:translate(-50%,-100%);font:600 13px/1.25 system-ui,sans-serif;letter-spacing:.025em;color:'+color+';background:rgba(8,22,30,.92);border:1px solid '+color+'80;border-radius:5px;padding:3px 7px;box-shadow:0 2px 7px #05121966';
      el.textContent=kind;layer.appendChild(el);return el;
    }
    const tags={A:tag('표본 A','#a4f8eb'),B:tag('표본 B','#ffd6a8'),wheel:tag('0°','#e4e9df')};
    let renderCanvas=canvas,engine;
    function software(){
      let copy;
      try {const app=makeSoftware(canvas);if(app){renderCanvas=canvas;return app;}}catch(_){}
      copy=document.createElement('canvas');copy.setAttribute('aria-hidden','true');
      copy.style.cssText='position:absolute;z-index:0;pointer-events:none';
      parent.insertBefore(copy,layer);renderCanvas=copy;return makeSoftware(copy);
    }
    try {engine=makeGPU(canvas);} catch(_) {engine=null;}
    if(!engine)engine=software();
    canvas.dataset.renderer=engine?.mode||'unavailable';
    const state={box:null,angle:0,progress:0,outcome:null,locked:false};
    const current={A:0,B:0,angle:0};
    let stopped=false,frame=0,previousFrame=0,first=true,dirty=true;
    let yaw=.16,elev=.32,w=0,h=0,drag=null,pointerPoses={},tagCenters={},checking=false;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced=motion.matches;
    const point=(e)=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
    function size() {
      const rect=canvas.getBoundingClientRect(),container=parent.getBoundingClientRect();
      w=rect.width;h=rect.height;
      const left=rect.left-container.left-parent.clientLeft+parent.scrollLeft,top=rect.top-container.top-parent.clientTop+parent.scrollTop;
      for(const el of (renderCanvas===canvas?[layer]:[renderCanvas,layer])){
        el.style.left=left+'px';el.style.top=top+'px';el.style.width=w+'px';el.style.height=h+'px';
      }
      const scale=Math.min(engine?.mode==='webgl'?1.8:1.15,window.devicePixelRatio||1,1600/Math.max(1,w),1000/Math.max(1,h));
      const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
      if(renderCanvas.width!==width || renderCanvas.height!==height){renderCanvas.width=width;renderCanvas.height=height;}
      dirty=true;schedule();
    }
    function schedule(){if(!frame&&!stopped)frame=requestAnimationFrame(draw);}
    function slide(box) {
      const t=current[box],home=stations[box];
      return home.map((a,i)=>a+(port[i]-a)*t+(i===1?.36*Math.sin(t*Math.PI):0));
    }
    function place(el,p){
      el.style.left=clamp(p[0],25,w-25)+'px';el.style.top=clamp(p[1],23,h-4)+'px';
    }
    function draw(now) {
      frame=0;
      if(stopped||!w||!h||document.hidden)return;
      const dt=previousFrame?Math.min(.16,(now-previousFrame)/1000):.016;
      const active=Math.abs(current.angle-state.angle)>.1||['A','B'].some(k=>Math.abs(current[k]-(state.box===k?1:0))>.001);
      if(!dirty&&!active)return;
      if(engine?.mode==='software'&&!first&&now-previousFrame<50){schedule();return;}
      previousFrame=now;dirty=false;
      const lerp=(a,b,rate)=>{const value=reduced?b:b+(a-b)*Math.exp(-rate*dt);return Math.abs(value-b)<.001?b:value;};
      for(const key of ['A','B'])current[key]=lerp(current[key],state.box===key?1:0,8);
      current.angle=lerp(current.angle,state.angle,16);
      const cssCam=camera(w,h,yaw,elev), view=camera(renderCanvas.width,renderCanvas.height,yaw,elev);
      const positions={A:slide('A'),B:slide('B')};
      if(drag?.type==='sample' && drag.moved && drag.target)positions[drag.key]=drag.target;
      const poses={A:pose(...positions.A),B:pose(...positions.B),wheel:pose(...ringCenter,-current.angle*Math.PI/180),
        positive:pose(-.22,.32,.445),negative:pose(.22,.32,.445),signal:pose(0,1.47,-.68+.89*state.progress,0,.92)};
      const powers={
        signal:state.progress>0?1.5:0,
        positive:state.outcome==='+'?2:.20,negative:state.outcome==='-'?2:.20
      };
      engine?.draw(view,poses,powers,state.progress,renderCanvas.width,renderCanvas.height);
      pointerPoses={};
      for(const k of ['A','B']){
        const pos=positions[k], center=cssCam.project(add(pos,[0,.55,0]));
        const right=cssCam.project(add(pos,[.50,.55,0])),bottom=cssCam.project(add(pos,[0,-.10,0])),top=cssCam.project(add(pos,[0,1.14,0]));
        pointerPoses[k]={x:center[0],y:center[1],xr:Math.max(16,Math.abs(right[0]-center[0])),yr:Math.max(20,(bottom[1]-top[1])/2)};
        // Labels stay close to the docks, leaving the analyzer aperture visible.
        const label=cssCam.project(add(pos,[0,.02,.65]));
        place(tags[k],label);tagCenters[k]=label;
        tags[k].textContent=drag?.type==='sample'&&drag.moved&&drag.key===k?'검사대로':'표본 '+k;
      }
      const c=cssCam.project(ringCenter),edge=cssCam.project(add(ringCenter,[1.04,0,0])),top=cssCam.project(add(ringCenter,[0,1.02,0]));
      pointerPoses.wheel={x:c[0],y:c[1],xr:Math.max(18,Math.abs(edge[0]-c[0])),yr:Math.max(18,Math.abs(top[1]-c[1]))};
      const wheelLabel=cssCam.project(add(ringCenter,[.15,1.075,0]));
      tags.wheel.textContent=(state.angle===0?'Z · ':state.angle===90?'X · ':'')+Math.round(state.angle)+'°';
      place(tags.wheel,wheelLabel);tagCenters.wheel=wheelLabel;
      first=false;
      if(active)schedule();
    }
    function hit(x,y){
      if(checking)return null;
      const order=[state.box,...['A','B'].filter(k=>k!==state.box),'wheel'].filter(Boolean);
      for(const k of order){
        const p=pointerPoses[k],label=tagCenters[k];if(!p)continue;
        if(label&&Math.abs(label[0]-x)<24&&y<=label[1]+2&&y>label[1]-23)return k;
        if(((x-p.x)/p.xr)**2+((y-p.y)/p.yr)**2<=1.13)return k;
      }
      return null;
    }
    function ground(x,y,height) {
      const cam=camera(w,h,yaw,elev);
      // Invert the projected horizontal plane with two steps of its Jacobian.
      let pos=[0,height,.6];
      for(let i=0;i<4;i++){
        const p=cam.project(pos),ax=cam.project(add(pos,[.01,0,0])),az=cam.project(add(pos,[0,0,.01]));
        const a=(ax[0]-p[0])*100,b=(az[0]-p[0])*100,c=(ax[1]-p[1])*100,d=(az[1]-p[1])*100;
        const det=a*d-b*c;if(Math.abs(det)<.001)break;
        const dx=x-p[0],dy=y-p[1];
        pos[0]=clamp(pos[0]+(dx*d-b*dy)/det,-3.25,3.25);
        pos[2]=clamp(pos[2]+(a*dy-dx*c)/det,-1.15,1.7);
      }
      return pos;
    }
    function start(e){
      if(drag||e.button>0||!w)return;
      const [x,y]=point(e),k=hit(x,y);
      drag={id:e.pointerId,type:k==='wheel'?'wheel':k?'sample':'orbit',key:k,x,y,lastX:x,lastY:y,angle:state.angle,yaw,elev,moved:false};
      canvas.setPointerCapture?.(e.pointerId);canvas.style.cursor='grabbing';
      e.preventDefault();
    }
    function move(e) {
      const [x,y]=point(e);
      if(!drag){const k=hit(x,y);canvas.style.cursor=k==='wheel'?'ew-resize':k?'pointer':'grab';return;}
      if(drag.id!==e.pointerId)return;
      const dx=x-drag.x,dy=y-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      drag.moved=true;
      if(drag.type==='wheel') {
        const angle=clamp(Math.round((drag.angle+(dx-dy*.55)*90/Math.max(68,w*.20))),0,90);
        if(angle!==state.angle)handlers.onAngle?.(angle);
      }else if(drag.type==='sample'){
        const p=pointerPoses[drag.key];
        const home=slide(drag.key),center=camera(w,h,yaw,elev).project(add(home,[0,.56,0]));
        const at=ground(center[0]+dx,center[1]+dy,.68);
        drag.target=[at[0],.24+.13*Math.min(1,Math.abs(dx)/45),at[2]];
        if(!p)return;
      }else{
        yaw=clamp(drag.yaw-dx/Math.max(260,w)*2.4,-.82,.82);
        elev=clamp(drag.elev+dy/Math.max(230,h)*1.35,.16,.69);
      }
      drag.lastX=x;drag.lastY=y;dirty=true;schedule();
    }
    function finish(e,cancelled=false) {
      if(!drag||drag.id!==e.pointerId)return;
      const gest=drag;drag=null;canvas.style.cursor='grab';
      if(!cancelled&&gest.type==='sample'){
        const [x,y]=point(e), dock=camera(w,h,yaw,elev).project(add(port,[0,.55,0]));
        const dropped=Math.abs(x-dock[0])<Math.max(40,w*.13)&&Math.abs(y-dock[1])<Math.max(46,h*.29);
        if(!gest.moved||dropped){
          handlers.onPick?.(gest.key);
          if(gest.moved && state.box===gest.key)current[gest.key]=.80;
        }
      }
      if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
      dirty=true;schedule();
    }
    const up=e=>finish(e),cancel=e=>finish(e,true);
    function visibility(){if(!document.hidden){previousFrame=0;dirty=true;schedule();}}
    function lost(e){
      e.preventDefault();if(engine?.mode!=='webgl')return;
      engine.destroy();engine=software();canvas.dataset.renderer=engine?.mode||'unavailable';size();
    }
    function changedMotion(){reduced=motion.matches;dirty=true;schedule();}
    const resizer=typeof ResizeObserver!=='undefined'?new ResizeObserver(size):null;
    canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);
    canvas.addEventListener('lostpointercapture',cancel);canvas.addEventListener('webglcontextlost',lost);
    document.addEventListener('visibilitychange',visibility);motion.addEventListener?.('change',changedMotion);
    if(resizer)resizer.observe(canvas);else window.addEventListener('resize',size);
    size();
    return {
      setState(next){
        if(stopped||!next)return;
        if('box' in next)state.box=['A','B'].includes(next.box)?next.box:null;
        if(Number.isFinite(next.angle))state.angle=clamp(next.angle,0,90);
        if(Number.isFinite(next.progress))state.progress=clamp(next.progress,0,1);
        if('outcome' in next)state.outcome=['+','-'].includes(next.outcome)?next.outcome:null;
        if('locked' in next)state.locked=Boolean(next.locked);
        checking=state.locked||state.progress>0;
        if(checking&&drag&&drag.type!=='orbit'){
          const id=drag.id;drag=null;
          if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
          canvas.style.cursor='grab';
        }
        dirty=true;schedule();
      },
      destroy(){
        stopped=true;cancelAnimationFrame(frame);resizer?.disconnect();
        window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',visibility);
        motion.removeEventListener?.('change',changedMotion);
        canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointermove',move);
        canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);
        canvas.removeEventListener('lostpointercapture',cancel);canvas.removeEventListener('webglcontextlost',lost);
        if(drag&&canvas.hasPointerCapture?.(drag.id))canvas.releasePointerCapture(drag.id);
        engine?.destroy();layer.remove();if(renderCanvas!==canvas)renderCanvas.remove();
        canvas.style.touchAction=previousTouch;canvas.style.cursor=previousCursor;parent.style.position=previousPosition;
        delete canvas.dataset.renderer;
      }
    };
  }
  window.QPlayForensicScene={mount};
}());
