/* Meshes for the bakery and its matching two-node machine room.
   Local Y is up, +Z faces the visitor. Each vertex stores xyz, normal,
   linear-layout sRGB, metalness and emission for both renderers. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const up = [0, 1, 0], front = [0, 0, 1];
  const add = (a,b) => a.map((v,i)=>v+b[i]);
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const times = (a,s) => a.map(v=>v*s);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => times(a,1/(Math.hypot(...a)||1));
  const limit = (x,lo=0,hi=1) => Math.min(hi, Math.max(lo,x));
  const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*limit(t));
  const color = (hex,metal=0,emission=0) => [...hex.match(/../g).map(s=>parseInt(s,16)/255),metal,emission];
  function random(i) {
    const v = Math.sin(i*97.21+36.3)*4297.9;
    return v-Math.floor(v);
  }
  const m = {
    cream:color('f2cc98',.14), earthen:color('b77c59',.17), copper:color('b66b41',.67), brass:color('efb663',.60),
    ivory:color('fae5c1',.12), chalk:color('f4e7c8'), steel:color('55514e',.76), iron:color('37353b',.47),
    charcoal:color('29212a',.22), fire:color('ff843d',.07,.89), coal:color('62382d',.14,.14),
    sill:color('b08f77',.22), wood:color('996544'), grain:color('72432d'), creamTile:color('ebbb8c'),
    shadow:color('5b3c38'), petrol:color('33605e',.30), deep:color('15202e',.39),
    rack:color('354556',.68), face:color('495c68',.67), darkMetal:color('29333c',.61), edge:color('a5b4b8',.77),
    cyan:color('49e7e5',.18,.75), blue:color('78b5ff',.16,.68), amber:color('ffb554',.12,.57),
    green:color('8af0b1',.1,.57), violet:color('b292e6',.21,.59), air:color('263546',.26), glass:color('203b4a',.55),
    dough:color('f3c46f'), crust:color('86401e'), honey:color('df903b'), flour:color('ffdc98'), sesame:color('f8d998')
  };

  class Mesh {
    constructor(low) {this.low=low; this.values=[];}
    segments(high,low) {return this.low ? low : high;}
    vertex(p,n,mat) {this.values.push(...p,...n,...mat);}
    tri(a,b,c,mat,n) {
      const normal=n||unit(cross(sub(b,a),sub(c,a)));
      this.vertex(a,normal,mat); this.vertex(b,normal,mat); this.vertex(c,normal,mat);
    }
    quad(a,b,c,d,mat,n) {this.tri(a,b,c,mat,n);this.tri(a,c,d,mat,n);}
    box(x,y,z,w,h,d,mat,bevel=0) {
      const cut=limit(bevel,0,Math.min(w,h,d)*.42), xx=w/2, zz=d/2;
      const edge=cut>0 ? [[-xx+cut,-zz],[-xx,-zz+cut],[-xx,zz-cut],[-xx+cut,zz],[xx-cut,zz],[xx,zz-cut],[xx,-zz+cut],[xx-cut,-zz]] :
                            [[-xx,-zz],[-xx,zz],[xx,zz],[xx,-zz]];
      const ring=(height,inset)=>edge.map(([a,b])=>[x+a*(1-inset/xx),height,z+b*(1-inset/zz)]);
      const top=y+h/2, base=y-h/2;
      const layers=cut ? [ring(base,cut*.55),ring(base+cut*.55,0),ring(top-cut*.55,0),ring(top,cut*.55)] : [ring(base,0),ring(top,0)];
      for(let j=0;j<layers.length-1;j++) for(let i=0;i<edge.length;i++){
        const k=(i+1)%edge.length;
        this.quad(layers[j][i],layers[j][k],layers[j+1][k],layers[j+1][i],mat);
      }
      const roof=layers.at(-1), floor=layers[0];
      for(let i=1;i<edge.length-1;i++){
        this.tri(roof[0],roof[i],roof[i+1],mat,up);
        this.tri(floor[0],floor[i+1],floor[i],mat,[0,-1,0]);
      }
    }
    tube(start,end,r1,r2,mat,sides=12) {
      const axis=unit(sub(end,start)), length=Math.hypot(...sub(end,start));
      const u=unit(cross(Math.abs(axis[1])>.85 ? front:up,axis)), v=cross(axis,u);
      const count=this.low ? Math.max(5,Math.ceil(sides/2)):sides;
      const vectors=Array.from({length:count},(_,i)=>add(times(u,Math.cos(i*TAU/count)),times(v,Math.sin(i*TAU/count))));
      const low=vectors.map(rad=>add(start,times(rad,r1))), high=vectors.map(rad=>add(end,times(rad,r2)));
      const normals=vectors.map(rad=>unit(add(rad,times(axis,(r1-r2)/length))));
      for(let i=0;i<count;i++) {
        const k=(i+1)%count;
        for(const [p,n] of [[low[i],normals[i]],[low[k],normals[k]],[high[k],normals[k]],[low[i],normals[i]],[high[k],normals[k]],[high[i],normals[i]]])this.vertex(p,n,mat);
        this.tri(start,low[k],low[i],mat,times(axis,-1));this.tri(end,high[i],high[k],mat,axis);
      }
    }
    rod(a,b,r,mat,sides=8) {this.tube(a,b,r,r,mat,sides);}
    /* Draw a solid ring sector in the front XY plane. */
    arch(x,y,z,ro,ho,ri,hi,depth,a,b,mat,segments) {
      const p=(t,r,h,d)=>[x+r*Math.cos(t),y+h*Math.sin(t),z+d];
      for(let i=0;i<segments;i++) {
        const t=a+(b-a)*i/segments, u=a+(b-a)*(i+1)/segments;
        const ar=p(t,ro,ho,depth/2), br=p(u,ro,ho,depth/2), ai=p(t,ri,hi,depth/2), bi=p(u,ri,hi,depth/2);
        const back=q=>[q[0],q[1],q[2]-depth];
        this.quad(ar,br,bi,ai,mat,front);this.quad(back(ai),back(bi),back(br),back(ar),mat,[0,0,-1]);
        this.quad(back(ar),back(br),br,ar,mat);this.quad(back(bi),back(ai),ai,bi,mat);
        if(i===0)this.quad(back(ai),back(ar),ar,ai,mat);
        if(i===segments-1)this.quad(back(br),back(bi),bi,br,mat);
      }
    }
  }

  function letter(g,id,x,y,z,s,mat) {
    const strokes=id===0?[[0,0,.48,1],[.48,1,1,0],[.2,.39,.78,.39]]:
      [[0,0,0,1],[0,1,.66,1],[.66,1,.9,.8],[.9,.8,.84,.61],[.84,.61,.59,.51],[0,.51,.59,.51],[.59,.51,.94,.36],[.94,.36,.92,.15],[.92,.15,.67,0],[.67,0,0,0]];
    for(const [a,b,c,d] of strokes)g.rod([x+(a-.5)*s,y+b*s,z],[x+(c-.5)*s,y+d*s,z],s*.071,mat,7);
  }
  function dial(g,x,y,z) {
    g.tube([x,y,z-.08],[x,y,z],.153,.147,m.brass,26);
    g.tube([x,y,z],[x,y,z+.011],.126,.125,m.ivory,26);
    for(let i=0;i<7;i++){
      const a=i*Math.PI/6, r=.106;
      g.rod([x+r*Math.cos(a),y+r*Math.sin(a),z+.016],[x+(r-.017)*Math.cos(a),y+(r-.017)*Math.sin(a),z+.016],.006,m.iron,5);
    }
    g.rod([x-.019,y-.013,z+.021],[x+.059,y+.071,z+.021],.011,m.copper,6);
  }
  function oven(g,id) {
    const outer=id===0 ? color('92a79c',.19):color('b77358',.19);
    const archTone=id===0?color('a96a4b',.34):color('a96e52',.32);
    const z=.03, glassBack=-.29, archY=1.10, insideX=1.05, insideH=.57;
    g.box(0,.11,z,3.08,.15,1.56,m.iron,.05);
    g.box(0,.28,z,3.10,.26,1.55,outer,.07);
    g.box(0,.40,z,3.12,.055,1.57,m.copper,.023);
    g.box(0,.46,z,3.08,.095,1.56,m.sill,.035);
    g.box(0,1.03,-.64,2.92,1.23,.18,m.shadow,.05);
    g.arch(0,archY,z,1.50,1.01,insideX,insideH,1.5,0,Math.PI,outer,g.segments(32,14));
    for(const sign of [-1,1]) {
      g.box(sign*1.283,.78,z,.44,.65,1.50,outer,.035);
      g.box(sign*1.165,.79,.787,.215,.62,.093,archTone,.021);
      g.box(sign*1.43,.77,.785,.078,.52,.060,m.copper,.019);
      g.box(sign*1.27,.435,.83,.48,.085,.20,m.earthen,.025);
    }
    // Tapered voussoirs surround a recessed amber brick-lined baking chamber.
    for(let i=0;i<11;i++) {
      const gap=.011,start=i*Math.PI/11,end=(i+1)*Math.PI/11;
      g.arch(0,archY,.808,1.29,.78,1.048,.569,i===5?.16:.115,start+gap,end-gap,mix(archTone,m.cream,random(i+id*11)*.22),g.segments(4,2));
    }
    g.arch(0,archY,.762,1.05,.57,1.014,.539,.032,0,Math.PI,m.brass,g.segments(36,18));
    g.box(0,.493,.017,2.10,.09,1.64,m.coal,.03);
    g.box(0,1.1,glassBack-.09,2.12,1.35,.12,m.charcoal,.03);
    const clinkers=[color('7e4936',.05,.08),color('985b3f',.05,.09),color('684133',.04,.07)];
    const rows=g.low?3:5,cols=g.low?6:8, tileH=.96/rows,tileW=2.38/cols;
    for(let y=0;y<rows;y++)for(let col=0;col<cols;col++){
      const x=(col-cols/2+.52+(y%2)*.45)*tileW;
      const yy=.56+y*tileH;
      if(Math.abs(x)>1 || (yy>1.10 && ((yy-1.1)/.55)**2+(x/1.03)**2>1))continue;
      g.box(x,yy,glassBack,tileW-.02,tileH-.018,.07,clinkers[(col+y+id)%3]);
    }
    // The light strips are behind the stone lip, leaving the chamber usable as a drop target.
    for(let i=0;i<2;i++){
      g.box(0,.515+i*.046,glassBack+.09,1.6-i*.16,.019,.024,i?m.coal:m.fire);
      const xf=i?1.005:-1.005;
      g.box(xf,.78,.21,.014,.36,.74,m.coal);
    }
    g.box(0,.459,.84,2.22,.061,.27,m.sill,.02);
    // Ember bed at the back and raised heaters along the sides of the hearth.
    g.box(0,.581,-.17,1.72,.062,.19,m.charcoal,.022);
    for(let k=0;k<15;k++){
      const x=-.745+k*.105,ht=.018+.059*random(39*k+11);
      const ember=mix(color('c84323',.04,.66),color('ffb34b',.04,1.3),random(17*k+34));
      g.box(x,.618+ht*.4,-.11+.05*random(31*k),.114,ht,.065,ember,.008);
    }
    for(const side of [-1,1]){
      g.rod([side*.999,.635,-.13],[side*.999,.635,.62],.018,color('ff952e',.07,.9),10);
      g.rod([side*.999,.658,-.13],[side*.999,.658,.62],.010,color('ffce70',.07,1.1),8);
    }
    g.box(0,.261,.844,2.68,.219,.04,m.petrol,.026);
    for(const side of [-1,1])for(let v=0;v<4;v++){
      g.box(side*(.49+v*.164),.256,.871,.108,.031,.011,m.charcoal,.007);
    }
    g.box(0,.257,.876,.32,.17,.023,m.brass,.018);
    letter(g,id,0,.203,.897,.11,m.charcoal);
    // Flue, oven-top wear strips, front analogue thermometer and engraved plate.
    const fx=id===0?-.47:.47;
    g.tube([fx,1.88,-.39],[fx,2.32,-.39],.185,.149,m.iron,20);
    g.tube([fx,2.25,-.39],[fx,2.32,-.39],.183,.183,m.copper,20);
    g.tube([fx,2.32,-.39],[fx,2.37,-.39],.17,.25,m.iron,20);
    dial(g,id===0?-1.28:1.28,1.16,.809);
    g.box(0,1.99,.57,.47,.13,.24,m.copper,.045);
    g.box(0,1.973,.718,.29,.21,.036,m.iron,.023);
    letter(g,id,0,1.921,.747,.101,m.ivory);
    g.box(0,.071,1.08,2.90,.08,.94,m.copper,.035);
    g.box(0,.106,1.08,2.81,.018,.89,m.sill,.006);
    g.box(0,.138,1.53,2.91,.051,.040,m.brass,.012);
    for(const x of [-1.425,1.425])g.box(x,.133,1.08,.037,.047,.91,m.copper,.009);
  }

  function fan(g,x,y,z,size) {
    g.tube([x,y,z-.038],[x,y,z-.013],size,size,m.deep,24);
    g.arch(x,y,z,size,size,size*.82,size*.82,.030,0,TAU,m.edge,g.segments(24,12));
    const blades=g.low?6:8;
    const point=(a,r,d)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z+d];
    for(let i=0;i<blades;i++){
      const a=i/blades*TAU;
      g.quad(point(a,size*.22,.002),point(a+.17,size*.77,.002),point(a+.48,size*.72,.002),point(a+.62,size*.24,.002),m.face,front);
    }
    g.tube([x,y,z],[x,y,z+.012],size*.25,size*.22,m.cyan,14);
  }
  function rack(g,id) {
    const light=id===0?m.cyan:m.blue;
    g.box(0,.109,-.015,3.10,.18,1.55,m.deep,.06);
    g.box(0,1.20,-.068,2.96,2.20,1.39,m.darkMetal,.095);
    g.box(0,1.17,.64,2.75,1.94,.10,m.deep,.036);
    g.box(0,2.27,-.04,3.13,.15,1.52,m.face,.058);
    for(const sign of [-1,1]){
      g.box(sign*1.49,1.20,-.041,.09,2.07,1.40,m.rack,.028);
      g.box(sign*1.392,1.14,.699,.073,1.98,.09,m.edge,.018);
      g.box(sign*1.436,1.34,.745,.022,1.57,.016,light);
      for(let j=0;j<5;j++)g.box(sign*1.539,1.56+j*.093,-.05,.023,.037,.91,m.deep);
    }
    const n=5;
    for(let i=0;i<n;i++){
      const y=.80+i*.26;
      g.box(0,y,.720,2.62,.201,.12,i%2?m.face:m.rack,.025);
      for(const x of [-1.19,1.19])g.box(x,y,.794,.074,.133,.062,m.edge,.016);
      const vents=g.low?6:12;
      for(let j=0;j<vents;j++)g.box(-.80+j*(1.31/vents),y,.786,.052,.071,.014,m.darkMetal);
      g.box(.73,y,.796,.106,.027,.014,light);
      g.box(.91,y,.796,.056,.027,.014,i%3===0?m.amber:m.green);
    }
    g.box(0,.447,.72,2.61,.38,.13,m.darkMetal,.03);
    for(const x of [-.86,.86])fan(g,x,.451,.803,.152);
    g.box(0,.443,.80,1.04,.20,.05,m.deep,.018);
    letter(g,id,0,.39,.831,.107,light);
    g.box(-.40,.445,.832,.13,.018,.014,light);
    g.box(.40,.445,.832,.13,.018,.014,light);
    g.box(0,2.137,.666,2.7,.077,.10,m.deep,.022);
    g.box(0,2.146,.723,1.93,.022,.03,light);
    g.box(0,.07,1.08,2.90,.08,.94,m.face,.035);
    g.box(0,.107,1.08,2.79,.016,.86,m.darkMetal);
    for(const x of [-1.424,1.424])g.box(x,.128,1.08,.033,.03,.92,light,.007);
    g.box(0,.128,1.526,2.86,.027,.033,light,.006);
  }

  function counter(g) {
    g.box(0,-.28,-.19,9.25,.51,5.03,color('71452e'),.07);
    const planks=7;
    for(let j=0;j<planks;j++){
      const z=-2.31+.704*j;
      g.box(0,-.032,z,9.24,.064,.701,mix(m.wood,m.cream,random(j+32)*.16),.009);
      if(g.low)continue;
      for(let i=0;i<12;i++){
        const x=(random(33*i+47*j)-.5)*8.43, zz=z+(random(64*i+23*j)-.5)*.55, len=.13+.42*random(i+341*j);
        const tint=mix(m.wood,m.grain,.35+.5*random(i*4+j));
        const bend=.012*Math.sin(i+j);
        g.tri([x-len,.002,zz],[x,.002,zz+.004+bend],[x+len,.002,zz],tint,up);
        g.tri([x-len,.002,zz],[x+len,.002,zz],[x,.002,zz-.004+bend],tint,up);
      }
    }
    g.box(0,-.124,2.355,9.12,.033,.018,m.brass);
    // Front apron and decorative joinery continue below the counter's edge.
    for(const x of [-3.54,0,3.54]){
      g.box(x,-1.16,1.61,.14,1.66,.48,m.wood,.025);
      g.box(x,-.62,1.83,.16,.06,.10,m.cream,.010);
    }
  }

  function bakeryRoom(g) {
    counter(g);
    const mortar=color('8c715e');
    g.box(0,2.38,-3.44,17,7.2,.22,mortar);
    const brick=[color('aa876d'),color('ab856c'),color('a17c66'),color('b49075'),color('b18a70')];
    for(let j=0;j<11;j++)for(let i=-6;i<=6;i++) {
      const x=i*1.32+(j%2)*.66;
      g.box(x,-.48+j*.53,-3.313,1.294,.504,.052,brick[Math.floor(random(i*97+j*33)*brick.length)],g.low?0:.015);
    }
    // Glazed dusk windows flank the ovens. Shelves carry tins and turned flour jars.
    for(const sign of [-1,1]){
      const x=sign*3.53;
      g.box(x,2.76,-3.06,2.73,1.94,.12,m.wood,.045);
      g.box(x,2.76,-2.98,2.52,1.73,.045,color('4d727b',.29),.018);
      for(const xx of [-.43,.43])g.box(x+xx,2.76,-2.947,.067,1.72,.05,m.shadow);
      g.box(x,2.78,-2.94,2.52,.069,.05,m.shadow);
      g.box(x,1.77,-2.85,2.86,.091,.48,m.wood,.017);
      for(const xx of [-.9,.9])g.box(x+xx,1.62,-3.02,.073,.26,.22,m.steel,.012);
      for(let i=0;i<3;i++){
        const xx=x+sign*(.23+i*.28),ht=.30+.052*(i%2),zz=-2.82;
        g.tube([xx,1.82,zz],[xx,1.82+ht,zz],.092,.096,i%2?m.ivory:m.petrol,14);
        g.tube([xx,1.82+ht,zz],[xx,1.86+ht,zz],.109,.105,m.copper,14);
      }
    }
    g.box(0,-1.77,-1,19,.18,15,m.shadow);
    for(const x of [-3.3,0,3.3]){
      g.rod([x,4.75,-2.10],[x,3.53,-2.10],.012,m.iron,6);
      g.tube([x,3.28,-2.10],[x,3.58,-2.10],.36,.055,m.copper,24);
      g.tube([x,3.269,-2.10],[x,3.286,-2.10],.285,.318,color('ffd48e',.1,.36),22);
    }
  }

  function machineRoom(g) {
    g.box(0,-.27,-.18,9.27,.50,5.07,m.deep,.08);
    g.box(0,-.031,-.18,9.24,.066,5.02,m.rack,.025);
    for(let i=-5;i<=5;i++)g.box(i*.82,.006,-.17,.016,.007,4.95,m.darkMetal);
    for(let j=-3;j<=3;j++)g.box(0,.006,j*.68,9.18,.008,.016,m.darkMetal);
    g.box(0,-.111,2.35,9.08,.019,.019,m.cyan);
    g.box(0,1.91,-3.49,18,6.90,.2,m.air);
    g.box(0,-1.65,-.6,17,.18,13,m.darkMetal);
    // Repeating rack aisle and overhead cable tray converge behind the two foreground nodes.
    for(let i=-4;i<=4;i++){
      const x=i*1.96;
      g.box(x,1.16,-3.225,1.73,3.35,.30,m.darkMetal,.05);
      g.box(x,1.16,-3.06,1.56,3.09,.06,m.glass,.025);
      for(let j=0;j<7;j++) {
        const y=.08+j*.36;
        g.box(x,y,-3.015,1.38,.19,.057,m.rack);
        g.box(x+.48,y,-2.982,.118,.024,.012,j%3?m.blue:m.cyan);
      }
      g.box(x-.61,1.16,-2.981,.022,2.77,.014,color('337e91',.25,.25));
      g.box(x,3.05,-3.05,1.36,.055,.15,m.cyan,.016);
    }
    g.box(0,3.28,-3.18,17,.19,.48,m.deep);
    g.box(0,3.30,-2.903,16,.025,.042,m.edge);
    for(const x of [-4.60,4.60]){
      g.box(x,3.08,-1.65,.16,.17,3.32,m.rack);
      g.box(x,2.995,-1.65,.095,.026,3.17,m.cyan);
    }
  }

  // Surface topology is shared by high and low quality. Vertices contain baked
  // crust variation, with actual ridges and engraved scoring. No image atlases.
  function parametric(g,nu,nv,sample,paint) {
    const step=.00015;
    const grid=Array.from({length:nu+1},(_,i)=>Array.from({length:nv+1},(_,j)=>{
      const u=i/nu, v=j/nv, q=sample(u,v);
      const u0=limit(u-step),u1=limit(u+step), us=limit(u,.0007,.9993);
      const du=sub(sample(u1,v),sample(u0,v));
      const dv=sub(sample(us,v+step),sample(us,v-step));
      return {q,n:unit(cross(du,dv)),m:paint(u,v,q)};
    }));
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const a=grid[i][j], b=grid[i+1][j], c=grid[i+1][j+1],d=grid[i][j+1];
      for(const v of [a,b,c,a,c,d])g.vertex(v.q,v.n,v.m);
    }
  }
  function crust(u,v,q,light=.48) {
    const d=.075*Math.sin(42*u+31*v)*Math.sin(93*u-17*v)+.055*Math.sin(53*q[0]-37*q[2]);
    return mix(m.crust,m.dough,light+d);
  }
  function loaf(g,kind){
    const round=kind==='round',bag=kind==='bag';
    const rx=bag?.525:round?.38:.34, rz=bag?.157:round?.32:.307, ry=bag?.142:round?.230:.189;
    const h=bag?.133:round?.183:.148, twist=bag?.13:0;
    function crown(x,z) {
      const t=limit((x/rx)**2+(z/rz)**2);
      return h+ry*Math.sqrt(1-t);
    }
    const sample=(u,v)=>{
      // North-to-south latitude with counterclockwise longitude.
      const lat=-Math.PI/2+Math.PI*u,t=TAU*v, ring=Math.cos(lat);
      const wobble=1+.014*Math.sin(t*5+.45)*Math.cos(lat);
      const x=rx*ring*Math.cos(t)*wobble, z=rz*ring*Math.sin(t)*wobble;
      const y=Math.max(.012,h+ry*Math.sin(lat)) + (bag?.006:.010)*Math.sin(11*x+7*z)*Math.max(0,Math.sin(lat));
      return [x*Math.cos(twist)-z*Math.sin(twist),y,z*Math.cos(twist)+x*Math.sin(twist)];
    };
    const paint=(u,v,p)=>{
      const side=.79-.43*Math.max(0,Math.sin(u*Math.PI*.95))+.12*Math.max(0,Math.sin((u-.55)*3));
      const sprinkle=round ? .045*Math.sin(v*43)*Math.cos(u*44) : 0;
      return crust(u,v,p,side+sprinkle);
    };
    parametric(g,g.segments(20,11),g.segments(38,19),sample,paint);
    const place=(x,z,rise)=>{
      const y=crown(x,z)+rise+.008;
      return [x*Math.cos(twist)-z*Math.sin(twist),y,z*Math.cos(twist)+x*Math.sin(twist)];
    };
    function slash(cx,cz,dx,dz,halfWidth) {
      const len=Math.hypot(dx,dz),px=-dz/len,pz=dx/len;
      // The crumb and golden lip are visible as different planes under grazing light.
      const last=g.segments(12,6);
      for(let j=0;j<last;j++){
        const segment=t=>{
          const x=cx+dx*(t-.5),z=cz+dz*(t-.5),w=Math.sin(t*Math.PI)*halfWidth;
          return [place(x-px*w,z-pz*w,.009),place(x-px*w*.25,z-pz*w*.25,.020),place(x+px*w,z+pz*w,.010)];
        };
        const a=segment(j/last),b=segment((j+1)/last);
        const strip=(a1,b1,b2,a2,mat)=>g.quad(a2,b2,b1,a1,mat,up);
        strip(a[0],b[0],b[1],a[1],m.flour);strip(a[1],b[1],b[2],a[2],mix(m.honey,m.flour,.4));
      }
    }
    if(bag){
      for(const x of [-.30,-.10,.10,.30])slash(x,0,.128,.177,.032);
    }else if(round){
      for(const k of [-1,1]) {
        slash(k*.102,-.003,.090,.432,.027);
        slash(0,k*.092,.44,-.085,.024);
      }
    }else{
      const count=g.segments(29,15);
      for(let i=0;i<count;i++){
        const angle=i*2.3999632,r=Math.sqrt((i+.5)/count)*.82;
        const x=rx*r*Math.cos(angle),z=rz*r*Math.sin(angle);
        const a=5.2*Math.sin(i*5.77),dx=.022*Math.cos(a),dz=.022*Math.sin(a);
        const p0=place(x-dx,z-dz,.004),p1=place(x+dx,z+dz,.004),pc=place(x,z,.012);
        g.tube(p0,pc,.0025,.0075,m.sesame,6);g.tube(pc,p1,.0075,.0025,m.sesame,6);
      }
    }
  }

  function croissant(g) {
    const point=(u,v)=>{
      const t=(2*u-1)*2.05, theta=-TAU*v;
      const x=.345*Math.sin(t), z=-.143+.286*(1-Math.cos(t));
      const tx=.345*Math.cos(t), tz=.286*Math.sin(t),norm=Math.hypot(tx,tz);
      const ring=Math.pow(Math.max(.00015,1-(2*u-1)**2),.69);
      const fold=.89+.11*Math.cos(TAU*(u*8.5+.16*Math.sin(theta)));
      const radius=.191*ring*fold;
      return [x-tz/norm*radius*Math.sin(theta), Math.max(.012,.142+.044*Math.abs(2*u-1)+radius*Math.cos(theta)), z+tx/norm*radius*Math.sin(theta)];
    };
    const paint=(u,v,p)=>{
      const line=Math.cos(TAU*(u*8.5+.16*Math.sin(-TAU*v)));
      return crust(u,v,p,.52+.275*line+.08*Math.max(0,-Math.cos(TAU*v)));
    };
    parametric(g,g.segments(74,39),g.segments(19,11),point,paint);
  }
  function braid(g) {
    for(let strand=0;strand<3;strand++){
      const point=(u,v)=>{
        const t=2*u-1,twist=t*5.2+TAU*strand/3;
        const env=Math.pow(Math.max(.001,1-t*t),.48),tube=.109*env,theta=-TAU*v;
        return [t*.48,Math.max(.012,.142+env*.073*Math.sin(twist)+tube*Math.cos(theta)), .134*env*Math.cos(twist)+tube*Math.sin(theta)];
      };
      parametric(g,g.segments(37,22),g.segments(15,9),point,(u,v,p)=>crust(u,v,p,.40+.32*(p[1]/.32)+strand*.021));
    }
  }
  function job(g,id) {
    const accent=[m.amber,m.cyan,m.violet,m.green,m.blue][id];
    g.box(0,.071,0,.88,.135,.46,m.edge,.044);
    g.box(0,.149,0,.83,.038,.42,color('1d5756',.22),.010);
    g.box(0,.167,.143,.76,.026,.053,accent,.006);
    g.box(-.055,.186,-.012,.243,.045,.177,m.darkMetal,.014);
    for(let i=0;i<4;i++){
      g.box(-.33+i*.196,.191,-.156,.099,.039,.042,m.deep,.004);
      g.box(-.316+i*.189,.026,.250,.083,.029,.033,m.brass);
    }
    for(const side of [-1,1])g.box(side*.412,.12,.005,.025,.106,.425,accent,.009);
    const traces=g.low?3:6;
    for(let i=0;i<traces;i++) {
      const x=.104+i*.034;
      g.box(x,.173,-.023,.009,.007,.148,i%2?m.edge:m.brass);
    }
  }

  function build(software=false) {
    const groups=[];
    function append(key,paint) {
      const mesh=new Mesh(Boolean(software));paint(mesh);
      groups.push({key,data:new Float32Array(mesh.values)});
    }
    append('bakeryRoom',bakeryRoom);append('hpcRoom',machineRoom);
    for(const [idx,id] of ['A','B'].entries()){
      append('bakery'+id,g=>oven(g,idx));append('hpc'+id,g=>rack(g,idx));
    }
    for(let i=0;i<5;i++){
      append('bread'+i,g=>{
        if(i===2)croissant(g);else if(i===3)braid(g);else loaf(g,i===0?'bag':i===1?'round':'bun');
      });
      append('job'+i,g=>job(g,i));
    }
    return groups;
  }
  window.QPlayBakeryGeometry=Object.freeze({build});
})();
