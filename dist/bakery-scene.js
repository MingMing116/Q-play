/* The two workstations share world coordinates and a schedule across the scene change. */
(() => {
  'use strict';
  const jobs = window.QPlayBakeryModel.jobs;
  const minutes = jobs.map(job => job.minutes);
  const stationX = [-1.85, 1.85];
  const stationZ = -.56;
  const trayX = [-2.96, -1.48, 0, 1.48, 2.96];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b-a)*t;
  const ease = t => t*t*(3-2*t);
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const minus = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = a => {const n=Math.hypot(...a)||1; return a.map(x=>x/n);};
  const mul4=(a,b) => {
    const out=new Float32Array(16);
    for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++) out[c*4+r]+=a[k*4+r]*b[c*4+k];
    return out;
  };
  const fitPoints = [];
  for(const x of [-3.8,3.8]) {
    fitPoints.push([x,-.18,2.05], [x,.65,1.8], [x,2.71,-.42], [x,2.55,-1.13]);
  }
  function camera(w,h,yaw,pitch,transition) {
    const aspect=w/h, tan=Math.tan(33*Math.PI/360);
    const head=Math.sin(transition*Math.PI);
    const d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
    const right=norm(cross([0,1,0],d)), up=cross(d,right), aim=[0,1.02,.32];
    let distance=6.7;
    for (const point of fitPoints) {
      const p=minus(point,aim);
      distance=Math.max(distance,dot(p,d)+Math.max(Math.abs(dot(p,right))/(tan*aspect*.905),Math.abs(dot(p,up))/(tan*.83)));
    }
    distance*=1-.025*head;
    const eye=aim.map((v,i)=>v+d[i]*distance);
    const view=new Float32Array([right[0],up[0],d[0],0,right[1],up[1],d[1],0,right[2],up[2],d[2],0,-dot(right,eye),-dot(up,eye),-dot(d,eye),1]);
    const n=.15, f=54;
    const projection=new Float32Array([1/(tan*aspect),0,0,0,0,1/tan,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);
    const scale=h/(2*tan);
    function project(point) {
      const q=minus(point,eye), depth=-dot(q,d), k=scale/Math.max(.2,depth);
      return [w*.5+dot(q,right)*k,h*.5-dot(q,up)*k,depth];
    }
    function unproject(x,y,planeY) {
      const u=(x-w/2)/scale,v=(h/2-y)/scale;
      const ray=d.map((q,i)=>-q+right[i]*u+up[i]*v);
      const t=(planeY-eye[1])/Math.min(-.025,ray[1]);
      return eye.map((q,i)=>q+t*ray[i]);
    }
    return {eye,project,unproject,vp:mul4(projection,view)};
  }

  const vertex=`
    attribute vec3 aPosition, aNormal, aColor;
    attribute float aMetal, aLight;
    uniform mat4 uCamera, uLamp;
    uniform vec4 uPose;
    varying vec3 shadeUV;
    varying vec3 pos, normal, albedo, local;
    varying float metal, light;
    void main(){
      pos=aPosition*uPose.w+uPose.xyz;
      local=aPosition;
      normal=aNormal;
      albedo=aColor;
      metal=aMetal;
      light=aLight;
      shadeUV=(uLamp*vec4(pos,1.)).xyz*.5+.5;
      gl_Position=uCamera*vec4(pos,1.);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 pos, normal, albedo, local;
    varying float metal, light;
    uniform vec3 uEye;
    uniform sampler2D uShadow;
    uniform float uShadowed;
    varying vec3 shadeUV;
    float shadows(vec3 n){
      if(uShadowed<.5 || min(shadeUV.x,shadeUV.y)<.001 || max(shadeUV.x,shadeUV.y)>.999 || shadeUV.z<0. || shadeUV.z>1.)return 1.;
      float slope=1.-max(dot(n,normalize(vec3(-4.6,6.4,4.8))),0.);
      float depth=shadeUV.z-(.00135+.00125*slope),vis=0.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 uv=shadeUV.xy+vec2(float(x),float(y))*.00138;
          vec2 encoded=texture2D(uShadow,uv).rg;
          vis+=step(depth,encoded.x+encoded.y/255.);
      }
      return vis/9.;
    }
    uniform float uHpc, uBlend, uTask, uRunning, uFocus, uTime, uSlice, uBaked;
    uniform vec4 uItems[5];
    float noise(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,42.156)))*43758.5453);}
    float bulb(vec3 r,vec3 l,float k){return pow(max(0.,dot(r,normalize(l))),k);}
    float sh(vec2 p,vec2 c,vec2 s){vec2 q=(p-c)/s;return exp(-1.6*dot(q,q));}
    void main(){
      float progress=clamp(uBlend,0.,1.);
      float position=pos.x+.095*pos.y+.06*pos.z;
      float front=mix(-7.,7.,progress);
      float split=front-position;
      if(uSlice>.5){
        if(uHpc>.5 && split < 0.)discard;
        if(uHpc<.5 && split >= 0.)discard;
      }
      vec3 n=normalize(normal), v=normalize(uEye-pos);
      if(!gl_FrontFacing) n=-n;
      vec3 r=reflect(-v,n);
      float direct=shadows(n);
      float key=max(0.,dot(n,normalize(vec3(-.63,.91,.67))))*(.20+.80*direct);
      float rim=max(0.,dot(n,normalize(vec3(.72,.52,-.72))));
      float face=max(0.,dot(n,normalize(vec3(.32,.64,.79))));
      vec3 sky=mix(vec3(.43,.38,.37),vec3(.33,.44,.59),uHpc);
      vec3 sun=mix(vec3(1.02,.87,.72),vec3(.81,.94,1.07),uHpc);
      vec3 color=pow(max(albedo,vec3(.001)),vec3(1.8));
      vec3 diffuse=color*(sky*(.74+.35*n.y)+key*sun+face*vec3(.17)+rim*mix(vec3(.27,.16,.09),vec3(.09,.16,.39),uHpc));
      vec3 env=mix(vec3(.14,.112,.09),vec3(.065,.13,.21),uHpc) + .11*max(r.y,0.);
      env+=vec3(1.1,1.08,1.03)*bulb(r,vec3(-.62,.85,.3),10.);
      env+=mix(vec3(1.,.63,.28),vec3(.27,.76,1.),uHpc)*bulb(r,vec3(.78,.48,-.22),18.);
      float strip=exp(-abs(r.x+.3)*13.)*smoothstep(-.22,.52,r.y);
      env+=strip*mix(vec3(.69,.56,.43),vec3(.36,.61,.72),uHpc);
      float fres=pow(1.-max(dot(n,v),0.),3.);
      vec3 fin=diffuse+env*mix(vec3(.019+.085*fres),(.15+.72*color)*(.45+.65*fres),clamp(metal,0.,1.));
      if(uTask>0. && uHpc<.5){
        float grain=noise(floor(local*116.));
        fin*=.95+grain*.10;
        fin*=mix(vec3(1.),vec3(.96,.81,.68),uBaked);
      }
      if(uTask<.5 && n.y>.65 && pos.y>-.08 && pos.y<.25){
        float ao=.41*sh(pos.xz,vec2(-1.85,-.39),vec2(1.72,.94))+.41*sh(pos.xz,vec2(1.85,-.39),vec2(1.72,.94));
        for(int i=0;i<5;i++) {
          vec4 item=uItems[i]; float lift=max(0.,item.y-pos.y);
          ao+=.37*exp(-2.*lift)*sh(pos.xz,item.xz+vec2(.045,-.02),vec2(.53,.31)*item.w+vec2(lift*.5));
        }
        fin*=1.-clamp(ao,0.,.65);
      }
      float pulse=1.+uRunning*(.32+.23*sin(uTime*6.));
      if(uHpc<.5 && uTask<.5) {
        // A warm pool of light in each recessed chamber and irregular grain on the bench.
        float ox=min(abs(pos.x-1.85),abs(pos.x+1.85));
        float inner=(1.-smoothstep(.8,1.05,ox))*(1.-smoothstep(-.13,.27,pos.z))*smoothstep(-1.28,-1.07,pos.z);
        inner*=smoothstep(.37,.54,pos.y)*(1.-smoothstep(1.35,1.80,pos.y));
        fin*=1.-.46*inner;
        float ember=exp(-1.1*ox*ox-2.90*(pos.y-.53)*(pos.y-.53));
        fin+=inner*ember*vec3(.45,.13,.018)*(1.+.54*uRunning);
        if(pos.y<.16&&pos.y>-.16&&n.y>.6&&metal<.28){
          float grain=sin(pos.z*144.+1.9*sin(pos.x*2.4+pos.z*10.)+.8*sin(pos.x*7.));
          fin*=.95+.048*grain+.024*sin(pos.z*48.+sin(pos.x*3.));
        }
        if(metal<.32 && uTask<.5)fin*=.984+.032*noise(floor(pos*145.));
      }
      float backdrop=smoothstep(1.7,3.5,-pos.z);
      fin*=mix(vec3(1.),mix(vec3(.67,.55,.49),vec3(.57,.65,.74),uHpc),backdrop);
      fin+=color*light*1.34*pulse;
      if(uTask>.5) fin+=uFocus*vec3(.15,.112,.066)*(.22+.78*fres);
      if(uSlice>.5){float beam=exp(-abs(split)*12.);fin+=beam*vec3(.75,1.55,1.7);}
      fin=fin/(1.+.24*fin);
      gl_FragColor=vec4(pow(max(fin,vec3(0.)),vec3(.515)),1.);
    }`;
  const isHpc=key=>/^(?:hpc|job)/.test(key);
  const itemIndex=key=>/^(?:job|bread)[0-4]$/.test(key)?Number(key.slice(-1)):-1;
  const stationIndex=key=>/^(?:bakery|hpc)[AB]$/.test(key)?(key.endsWith('A')?0:1):-1;
  const base=[0,0,0,1];
  const depthVertex=`
    attribute vec3 aPosition;
    uniform mat4 uLamp;
    uniform vec4 uPose;
    varying float sx;
    void main(){vec3 p=aPosition*uPose.w+uPose.xyz;sx=p.x+.095*p.y+.06*p.z;gl_Position=uLamp*vec4(p,1.);}`;
  const depthFragment=`
    precision highp float;
    varying float sx;
    uniform float uFront, uKind;
    void main(){
      if(uKind>.5 && sx>uFront)discard;
      if(uKind<-.5 && sx<=uFront)discard;
      float v=gl_FragCoord.z*255.;
      gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);
    }`;
  function lampMatrix() {
    const center=[0,.55,-.25], eye=[-4.6,6.95,4.55];
    const d=norm(minus(eye,center)),r=norm(cross([0,1,0],d)),u=cross(d,r);
    const view=new Float32Array([r[0],u[0],d[0],0,r[1],u[1],d[1],0,r[2],u[2],d[2],0,-dot(r,eye),-dot(u,eye),-dot(d,eye),1]);
    const near=.3,far=19.;
    return mul4(new Float32Array([1/6.6,0,0,0,0,1/5.6,0,0,0,0,-2/(far-near),0,0,0,-(far+near)/(far-near),1]),view);
  }
  function gpu(canvas) {
    const gl=canvas.getContext('webgl',{alpha:false, antialias:true, powerPreference:'low-power'});
    if(!gl) return null;
    const shaders=[],buffers=[];
    let lampProgram=null,fbo=null,shadowTexture=null,depth=null;
    const program=gl.createProgram();
    function clear() {
      for(const b of buffers)gl.deleteBuffer(b);
      for(const s of shaders)gl.deleteShader(s);
      gl.deleteProgram(program);if(lampProgram)gl.deleteProgram(lampProgram);
      if(fbo)gl.deleteFramebuffer(fbo);if(shadowTexture)gl.deleteTexture(shadowTexture);if(depth)gl.deleteRenderbuffer(depth);
    }
    function compile(type,text,into=program){
      const s=gl.createShader(type);shaders.push(s);
      gl.shaderSource(s,text);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(into,s);
    }
    try {
      compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const attrib=[['aPosition',3,0],['aNormal',3,3],['aColor',3,6],['aMetal',1,9],['aLight',1,10]].map(([key,n,offset])=>[gl.getAttribLocation(program,key),n,offset]);
      const u=Object.fromEntries(['uPose','uEye','uCamera','uHpc','uBlend','uTask','uRunning','uFocus','uTime','uSlice','uBaked','uLamp','uShadow','uShadowed','uItems[0]'].map(k=>[k,gl.getUniformLocation(program,k)]));
      const meshes=window.QPlayBakeryGeometry.build(false).map(group=>{
        const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,group.data,gl.STATIC_DRAW);
        return {key:group.key,b,count:group.data.length/11,hpc:isHpc(group.key),id:itemIndex(group.key),lane:stationIndex(group.key)};
      });
      const lamp=lampMatrix(),sz=1024;
      lampProgram=gl.createProgram();
      compile(gl.VERTEX_SHADER,depthVertex,lampProgram);compile(gl.FRAGMENT_SHADER,depthFragment,lampProgram);
      gl.linkProgram(lampProgram);
      const linked=gl.getProgramParameter(lampProgram,gl.LINK_STATUS);
      const la=gl.getAttribLocation(lampProgram,'aPosition');
      const lu=Object.fromEntries(['uLamp','uPose','uFront','uKind'].map(k=>[k,gl.getUniformLocation(lampProgram,k)]));
      fbo=gl.createFramebuffer();shadowTexture=gl.createTexture();depth=gl.createRenderbuffer();
      gl.bindTexture(gl.TEXTURE_2D,shadowTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,sz,sz,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,sz,sz);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadowTexture,0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      const canShade=linked&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.enable(gl.DEPTH_TEST);
      // Both sides of thin baking racks and the open server fins are visible.
      gl.disable(gl.CULL_FACE);
      return {mode:'webgl',destroy:clear,draw(frame,w,h) {
        const {cam,p,poses,active,selected,clock,slice}=frame;
        const visible=meshes.filter(g=>g.hpc?p>0:p<1);
        if(canShade) {
          gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,sz,sz);
          gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(lampProgram);
          gl.uniformMatrix4fv(lu.uLamp,false,lamp);gl.uniform1f(lu.uFront,mix(-7,7,p));
          gl.enableVertexAttribArray(la);
          for(const group of visible){
            gl.bindBuffer(gl.ARRAY_BUFFER,group.b);gl.vertexAttribPointer(la,3,gl.FLOAT,false,44,0);
            gl.uniform4fv(lu.uPose,poses[group.key]||base);gl.uniform1f(lu.uKind,slice?(group.hpc?1:-1):0);
            gl.drawArrays(gl.TRIANGLES,0,group.count);
          }
          gl.disableVertexAttribArray(la);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        }
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTexture);gl.uniform1i(u.uShadow,0);
        gl.uniformMatrix4fv(u.uLamp,false,lamp);gl.uniform1f(u.uShadowed,canShade?1:0);
        gl.viewport(0,0,w,h);
        gl.clearColor(mix(.14,.034,p),mix(.105,.067,p),mix(.09,.111,p),1);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(u.uEye,cam.eye);gl.uniformMatrix4fv(u.uCamera,false,cam.vp);
        gl.uniform4fv(u['uItems[0]'],frame.items.flat());gl.uniform1f(u.uBlend,p);gl.uniform1f(u.uTime,clock);
        gl.uniform1f(u.uSlice,slice?1:0);
        for(const group of visible){
          gl.uniform4fv(u.uPose,poses[group.key]||base);
          gl.uniform1f(u.uHpc,group.hpc?1:0);gl.uniform1f(u.uTask,group.id>=0?1:0);
          gl.uniform1f(u.uRunning,active.has(group.id)||frame.runningLanes.has(group.lane)?1:0);gl.uniform1f(u.uBaked,frame.baked[group.id]||0);gl.uniform1f(u.uFocus,group.id>=0&&group.id===selected?1:0);
          gl.bindBuffer(gl.ARRAY_BUFFER,group.b);
          for(const [idx,n,offset] of attrib){gl.enableVertexAttribArray(idx);gl.vertexAttribPointer(idx,n,gl.FLOAT,false,44,offset*4);}
          gl.drawArrays(gl.TRIANGLES,0,group.count);
        }
        for(const [idx] of attrib)gl.disableVertexAttribArray(idx);
      }};
    } catch(e) {clear();return null;}
  }
  // A small z-buffer keeps the recessed chamber, racks, and moving objects
  // correctly in front of one another on devices that disable WebGL.
  function software(canvas) {
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return null;
    const packed=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r;
    const rgb=(c,f)=>packed(Math.min(255,Math.round(c[0]*f)),Math.min(255,Math.round(c[1]*f)),Math.min(255,Math.round(c[2]*f)));
    const lamp=lampMatrix();
    const mapSize=320;
    function toLamp(x,y,z) {
      return [(lamp[0]*x+lamp[4]*y+lamp[8]*z+lamp[12]+1)*.5*mapSize,
        (1-lamp[1]*x-lamp[5]*y-lamp[9]*z-lamp[13])*.5*mapSize,
        1-(lamp[2]*x+lamp[6]*y+lamp[10]*z+lamp[14])];
    }
    const meshes=window.QPlayBakeryGeometry.build(true).map(({key,data})=>{
      const hpc=isHpc(key), id=itemIndex(key), lane=stationIndex(key);
      const count=data.length/33;
      const points=new Float32Array(count*9), lit=new Uint32Array(count), dim=new Uint32Array(count);
      for(let i=0;i<count;i++) {
        const j=i*33,k=i*9;
        for(let vertex=0;vertex<3;vertex++){
          const offset=j+vertex*11;
          points[k+vertex*3]=data[offset];points[k+vertex*3+1]=data[offset+1];points[k+vertex*3+2]=data[offset+2];
        }
        const n=norm([3,4,5].map(o=>data[j+o]+data[j+11+o]+data[j+22+o]));
        const local=(dim)=>(points[k+dim]+points[k+dim+3]+points[k+dim+6])/3;
        const z=local(2),y=local(1),x=local(0);
        const direct=Math.max(0,dot(n,[-.545,.76,.43])),rim=Math.max(0,dot(n,[.60,.48,-.64]));
        const metal=data[j+9],em=data[j+10];
        const backdrop=lane<0&&id<0&&z<-1.75;
        const inside=lane>=0&&!hpc&&Math.abs(x)<1.05&&z<.64&&z>-.59&&y<1.69&&y>.42;
        const emitter=inside?Math.exp(-2.0*x*x-3.0*(y-.53)**2):0;
        const channels=[0,1,2].map(ch=>{
          const hue=hpc?[.92,1,1.075][ch]:[1.08,.99,.91][ch];
          const ambient=hpc?[.27,.36,.48][ch]:[.37,.32,.285][ch];
          const albedo=data[j+6+ch], spec=metal*(.034+Math.max(0,n[1]*.062)+rim*.075);
          let light=albedo**1.82*(ambient*(.8+.25*n[1])+.94*direct*hue+.22*rim+em*1.32);
          light+=(hpc?[.56,.74,.84][ch]:[.95,.78,.59][ch])*spec;
          if(inside)light=light*.60+emitter*[.33,.092,.017][ch];
          if(backdrop)light*=hpc?[.50,.63,.76][ch]:[.68,.56,.50][ch];
          return Math.min(255,Math.round(255*(Math.max(0,light)/(1+.23*light))**.526));
        });
        lit[i]=rgb(channels,1);dim[i]=rgb(channels,.71+.14*em);
      }
      return {key,hpc,id,lane,points,count,lit,dim};
    });
    const staticPos=g=>g.lane>=0?[stationX[g.lane],0,stationZ,1]:base;
    function triangle(v0,v1,v2,w,h,zbuf,pixels,bright,dark,shadow) {
      const xa=v0[0],ya=v0[1],xb=v1[0],yb=v1[1],xc=v2[0],yc=v2[1];
      const loX=Math.max(0,Math.ceil(Math.min(xa,xb,xc)-.5)),hiX=Math.min(w-1,Math.floor(Math.max(xa,xb,xc)-.5));
      const loY=Math.max(0,Math.ceil(Math.min(ya,yb,yc)-.5)),hiY=Math.min(h-1,Math.floor(Math.max(ya,yb,yc)-.5));
      if(loX>hiX||loY>hiY)return;
      const det=(yb-yc)*(xa-xc)+(xc-xb)*(ya-yc);
      if(Math.abs(det)<.01)return;
      const da=(yb-yc)/det,db=(yc-ya)/det,ay=(xc-xb)/det,by=(xa-xc)/det;
      const za=v0[2]-v2[2],zb=v1[2]-v2[2],zc=v2[2];
      const dZ=da*za+db*zb;
      let rowA=da*(loX+.5-xc)+ay*(loY+.5-yc),rowB=db*(loX+.5-xc)+by*(loY+.5-yc);
      for(let y=loY;y<=hiY;y++,rowA+=ay,rowB+=by){
        let a=rowA,b=rowB,z=zc+a*za+b*zb,k=y*w+loX;
        for(let x=loX;x<=hiX;x++,a+=da,b+=db,z+=dZ,k++){
          if(a<-.00001||b<-.00001||a+b>1.00001||z<=zbuf[k])continue;
          zbuf[k]=z;if(!pixels)continue;
          if(!shadow){pixels[k]=bright;continue;}
          const inv=1/z,c=1-a-b;
          const sx=((a*v0[3]+b*v1[3]+c*v2[3])*inv)|0;
          const sy=((a*v0[4]+b*v1[4]+c*v2[4])*inv)|0;
          const sd=(a*v0[5]+b*v1[5]+c*v2[5])*inv;
          pixels[k]=(sx>=0&&sy>=0&&sx<mapSize&&sy<mapSize&&shadow[sy*mapSize+sx]>sd+.009)?dark:bright;
        }
      }
    }
    const shadowMaps=[];
    function shadowFor(hpc){
      const which=Number(hpc);
      if(shadowMaps[which])return shadowMaps[which];
      const depth=new Float32Array(mapSize*mapSize);
      for(const g of meshes){
        if(g.hpc!==hpc||g.id>=0)continue;
        const q=staticPos(g),p=g.points;
        for(let i=0;i<p.length;i+=9){
          const t=n=>toLamp(q[0]+p[i+n],q[1]+p[i+n+1],q[2]+p[i+n+2]);
          triangle(t(0),t(3),t(6),mapSize,mapSize,depth,null);
        }
      }
      return shadowMaps[which]=depth;
    }
    function meshDraw(g,q,cam,w,h,depth,pixels,shadows){
      const p=g.points;
      for(let i=0;i<g.count;i++){
        const vs=[];
        for(let j=i*9;j<i*9+9;j+=3) {
          const x=q[0]+q[3]*p[j],y=q[1]+q[3]*p[j+1],z=q[2]+q[3]*p[j+2];
          const screen=cam.project([x,y,z]),iz=1/screen[2];
          if(iz<0){vs.length=0;break;}
          const light=toLamp(x,y,z);
          vs.push([screen[0],screen[1],iz,light[0]*iz,light[1]*iz,light[2]*iz]);
        }
        if(vs.length===3)triangle(vs[0],vs[1],vs[2],w,h,depth,pixels,g.lit[i],g.dim[i],shadows);
      }
    }
    let cached=[null,null],scratch=null;
    function staticLayer(hpc,cam,w,h,key) {
      const which=Number(hpc);
      if(cached[which]?.key===key)return cached[which];
      const pixels=new Uint32Array(w*h),depth=new Float32Array(w*h),shadow=shadowFor(hpc);
      pixels.fill(hpc?packed(13,24,38):packed(47,36,30));
      for(const g of meshes)if(g.hpc===hpc&&g.id<0)meshDraw(g,staticPos(g),cam,w,h,depth,pixels,shadow);
      return cached[which]={key,pixels,depth};
    }
    function contact(cam,q,w,h,zbuf,pixels) {
      const ground=q[2]>.99?.045:.118;
      const center=cam.project([q[0]+.045,ground,q[2]-.036]);
      const right=cam.project([q[0]+q[3]*.57,ground,q[2]-.036]);
      const forward=cam.project([q[0]+.045,ground,q[2]+q[3]*.38]);
      const rx=Math.max(2,Math.abs(right[0]-center[0])),ry=Math.max(1.6,Math.abs(forward[1]-center[1]));
      const strength=.42*Math.exp(-2*Math.max(0,q[1]-ground)),iz=1/center[2];
      for(let y=Math.max(0,Math.floor(center[1]-ry));y<Math.min(h,center[1]+ry);y++)
        for(let x=Math.max(0,Math.floor(center[0]-rx));x<Math.min(w,center[0]+rx);x++){
          const d=((x-center[0])/rx)**2+((y-center[1])/ry)**2;
          const k=y*w+x;
          if(d>=1||Math.abs(iz-zbuf[k])>.006)continue;
          const c=pixels[k],f=1-strength*(1-d)**2;
          pixels[k]=packed((c&255)*f,((c>>>8)&255)*f,((c>>>16)&255)*f);
        }
    }
    function scene(hpc,frame,w,h,key) {
      const {cam,poses}=frame,s=staticLayer(hpc,cam,w,h,key),which=Number(hpc);
      const work=scratch.work[which];work.pixels.set(s.pixels);work.depth.set(s.depth);
      for(const q of frame.items)contact(cam,q,w,h,work.depth,work.pixels);
      for(const g of meshes)if(g.hpc===hpc&&g.id>=0)meshDraw(g,poses[g.key],cam,w,h,work.depth,work.pixels,shadowMaps[which]);
      return work.pixels;
    }
    return {mode:'software',destroy(){cached=[null,null];scratch=null;},draw(frame,w,h) {
      if(!scratch||scratch.w!==w||scratch.h!==h) {
        const image=ctx.createImageData(w,h);
        scratch={w,h,image,output:new Uint32Array(image.data.buffer),work:[0,1].map(()=>({pixels:new Uint32Array(w*h),depth:new Float32Array(w*h)}))};
      }
      const key=frame.cam.vp.join(',')+'/'+w+'/'+h;
      if(!frame.slice)scratch.output.set(scene(frame.p>=.5,frame,w,h,key));
      else {
        const a=scene(false,frame,w,h,key),b=scene(true,frame,w,h,key);
        const beam=frame.cam.project([mix(-7,7,frame.p),1,0])[0];
        for(let y=0;y<h;y++){
          const edge=Math.floor(beam+.035*(y-h/2));
          for(let x=0,k=y*w;x<w;x++,k++){
            const delta=x-edge;
            scratch.output[k]=Math.abs(delta)<=1?packed(201,255,247):delta<0?b[k]:a[k];
          }
        }
      }
      ctx.putImageData(scratch.image,0,0);
    }};
  }

  function makeOverlay(canvas) {
    const parent=canvas.parentElement;
    const layer=document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;user-select:none;';
    parent.insertBefore(layer,canvas.nextSibling);
    function badge(type) {
      const el=document.createElement('span');layer.appendChild(el);
      el.style.cssText='position:absolute;top:0;left:0;transform:translate(-50%,-50%);white-space:nowrap;font:650 .79rem/1.15 system-ui,sans-serif;letter-spacing:-.02em;box-sizing:border-box;border-radius:5px;box-shadow:0 2px 8px #140d1545;text-align:center;';
      if(type==='station')el.style.padding='4px 8px';else el.style.padding='3px 5px';
      return el;
    }
    const stations=[badge('station'),badge('station')],items=minutes.map(()=>badge('item'));
    const tray=badge('station');
    const hover=document.createElement('div');layer.appendChild(hover);
    hover.style.cssText='display:none;position:absolute;transform:translate(-50%,-50%);border:2px solid #ffdda6;background:#ffdb8f18;border-radius:12%;box-shadow:0 0 16px #ffcb6769,inset 0 0 16px #ffc96e31;';
    const pin=(el,x,y)=>{el.style.left=x.toFixed(1)+'px';el.style.top=y.toFixed(1)+'px';};
    let prevPalette='';
    return {layer,stations,items,tray,hover,pin,palette(hpc) {
      if(hpc===prevPalette)return;prevPalette=hpc;
      for(const el of stations.concat(tray)){
        el.style.background=hpc?'#082330f2':'#39291bee';el.style.color=hpc?'#d1f9ff':'#fff2d4';el.style.border='1px solid '+(hpc?'#72c7cebb':'#d3a066c9');
      }
      for(const el of items){
        el.style.background=hpc?'#101f2bea':'#39291be6';el.style.color=hpc?'#c9f3ff':'#fff4d9';
        el.style.border='1px solid '+(hpc?'#7ca4ac88':'#d1ad7b99');
      }
    }};
  }

  function mount(canvas,handlers={}) {
    const parent=canvas.parentElement, priorPosition=parent.style.position;
    if(getComputedStyle(parent).position==='static')parent.style.position='relative';
    const prevTouch=canvas.style.touchAction,prevCursor=canvas.style.cursor;
    canvas.style.touchAction='none';canvas.style.cursor='grab';
    const overlay=makeOverlay(canvas);
    let ctxCanvas=canvas,engine;
    function makeFallback(){
      let sw;
      try{sw=software(canvas);}catch(e){}
      if(sw){ctxCanvas=canvas;return sw;}
      ctxCanvas=document.createElement('canvas');ctxCanvas.setAttribute('aria-hidden','true');
      ctxCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
      parent.insertBefore(ctxCanvas,overlay.layer);
      try{return software(ctxCanvas);}catch(e){return null;}
    }
    try{engine=gpu(canvas);}catch(e){}
    if(!engine)engine=makeFallback();
    canvas.dataset.renderer=engine?.mode||'unavailable';
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced=media.matches,dead=false,raf=0,priorStamp=0,w=0,h=0;
    let yaw=-.07,pitch=.32,cam,gesture=null,hoverId=null,blend=0,target=0,from=0,blendStart=0,firstState=true;
    const model={lanes:[[],[]],selected:null,mode:'bakery',minute:0,playing:false,solved:false,locked:false};
    const coords=minutes.map((_,i)=>[trayX[i],.075,1.69,1.0]);
    const labels=[],targets=[],zones=[],motions=[];
    const changedT=performance.now();
    minutes.forEach((_,id)=>motions.push({a:[...coords[id]],b:[...coords[id]],at:changedT}));
    const coordsAt=(id,t)=>{
      const motion=motions[id],dt=reduced?1:clamp((t-motion.at)/350,0,1);
      const result=motion.a.map((c,i)=>mix(c,motion.b[i],ease(dt)));
      result[1]+=.21*Math.sin(Math.PI*dt);
      return result;
    };
    function planPose(id) {
      let lane=model.lanes.findIndex(list=>list.includes(id));
      if(lane<0)return [trayX[id],.055,1.69,1.0];
      const row=model.lanes[lane], index=row.indexOf(id),n=row.length;
      const spacing=Math.min(.98,2.69/n),scale=Math.min(.87,spacing/.99);
      // Shelved samples keep their left-to-right position when they become jobs.
      return [stationX[lane]+(index-(n-1)/2)*spacing,.118,.72,scale];
    }
    function retarget(t){
      for(let id=0;id<minutes.length;id++){
        const q=planPose(id),m=motions[id];
        if(q.some((n,k)=>Math.abs(n-m.b[k])>.0001)){
          const a=gesture?.kind==='item'&&gesture.id===id&&gesture.moved?[...coords[id]]:coordsAt(id,t);
          motions[id]={a,b:q,at:t};
        }
      }
    }
    function schedule(){if(!raf&&!dead&&!document.hidden)raf=requestAnimationFrame(draw);}
    function resize() {
      const r=canvas.getBoundingClientRect();w=r.width;h=r.height;
      const pr=parent.getBoundingClientRect();
      overlay.layer.style.inset='auto';overlay.layer.style.left=(r.left-pr.left-parent.clientLeft+parent.scrollLeft)+'px';overlay.layer.style.top=(r.top-pr.top-parent.clientTop+parent.scrollTop)+'px';
      overlay.layer.style.width=w+'px';overlay.layer.style.height=h+'px';
      const webgl=engine?.mode==='webgl';
      const scale=Math.min(webgl?1.8:1,window.devicePixelRatio||1,(webgl?1800:780)/Math.max(1,w),(webgl?1100:420)/Math.max(1,h));
      const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
      if(ctxCanvas.width!==W||ctxCanvas.height!==H){ctxCanvas.width=W;ctxCanvas.height=H;}
      schedule();
    }
    function nowPlaying() {
      const active=new Set();
      if(model.playing)for(const lane of model.lanes){
        let accumulated=0;
        for(const id of lane) {
          const end=accumulated+minutes[id];
          if(model.minute>=accumulated&&model.minute<end)active.add(id);
          accumulated=end;
        }
      }
      return active;
    }
    function stationZone(lane) {
      const x=stationX[lane],corners=[];
      for(const dx of [-1.60,1.60])for(const y of [.0,2.55])for(const z of [-.44,.96])corners.push(cam.project([x+dx,y,z]));
      return {left:Math.min(...corners.map(v=>v[0])),top:Math.min(...corners.map(v=>v[1])),right:Math.max(...corners.map(v=>v[0])),bottom:Math.max(...corners.map(v=>v[1]))};
    }
    const pointIn=(x,y,z)=>z&&x>=z.left&&x<=z.right&&y>=z.top&&y<=z.bottom;
    function zoneAt(x,y) {
      if(x<0||x>w||y<0||y>h)return undefined;
      if(pointIn(x,y,zones[0])&&pointIn(x,y,zones[1]))return x<cam.project([0,1,0])[0]?0:1;
      for(let k=0;k<2;k++)if(pointIn(x,y,zones[k]))return k;
      const back=cam.project([0,.10,1.14]),front=cam.project([0,0,2.70]);
      if(y>=Math.min(back[1],front[1])-.04*h&&x>.035*w&&x<.965*w)return null;
      return undefined;
    }
    function itemAt(x,y){
      const order=targets.map((t,i)=>[i,t?.z??99]).sort((a,b)=>a[1]-b[1]);
      for(const [i] of order){
        const t=targets[i],l=labels[i];if(!t)continue;
        if(((x-t.x)/t.rx)**2+((y-t.y)/t.ry)**2<=1)return i;
        if(l&&Math.abs(x-l[0])<l[2]&&Math.abs(y-l[1])<10)return i;
      }
      return null;
    }
    function draw(stamp){
      raf=0;if(dead||document.hidden||!(w>1&&h>1))return;
      if(engine?.mode==='software'&&priorStamp&&stamp-priorStamp<34){schedule();return;}
      priorStamp=stamp;
      const t=reduced?1:clamp((stamp-blendStart)/1850,0,1);
      blend=mix(from,target,ease(t));
      const sweep=blend>.001&&blend<.999;
      if(!sweep)blend=blend<.5?0:1;
      const shimmer=sweep&&engine?.mode==='webgl'?Math.sin(blend*Math.PI):0;
      const cameraBlend=engine?.mode==='webgl'?blend:0;
      cam=camera(w,h,yaw+.04*shimmer,pitch+.027*shimmer,cameraBlend);
      const poses={};
      for(let k=0;k<2;k++){
        const q=[stationX[k],0,stationZ,1],key=k===0?'A':'B';
        poses['bakery'+key]=q;poses['hpc'+key]=q;
        zones[k]=stationZone(k);
      }
      let animating=false;
      const active=nowPlaying(), runningLanes=new Set(), baked=minutes.map(()=>0), beat=minutes.map(()=>0);
      if(model.playing){
        model.lanes.forEach((lane,k)=>{
          let start=0;
          for(const id of lane){
            const elapsed=model.minute-start;
            baked[id]=clamp(elapsed/minutes[id],0,1);
            beat[id]=ease(clamp(elapsed/.44,0,1))*ease(clamp((minutes[id]-elapsed)/.47,0,1));
            if(active.has(id))runningLanes.add(k);
            start+=minutes[id];
          }
        });
      }
      for(let id=0;id<minutes.length;id++){
        let q=coordsAt(id,stamp);
        if(gesture?.kind==='item'&&gesture.id===id&&gesture.moved){
          const p=cam.unproject(gesture.x,gesture.y,.69);
          q=[clamp(p[0],-3.96,3.96),.69,clamp(p[2],-.72,2.31),Math.max(q[3],.89)];
        } else if(!reduced && stamp-motions[id].at<355)animating=true;
        if(active.has(id)){
          const lane=model.lanes.findIndex(l=>l.includes(id));
          // Slide the active loaf through the oven's mouth or into the matching rack bay.
          const f=beat[id],bay=model.lanes[lane].indexOf(id);
          const loadY=mix(.51,.84+.25*bay,blend);
          q[0]=mix(q[0],stationX[lane],f);q[1]=mix(q[1],loadY,f)+.1*Math.sin(Math.PI*f);
          q[2]=mix(q[2],mix(.14,.40,blend),f);
        }
        coords[id]=q;poses['bread'+id]=q;poses['job'+id]=q;
      }
      const glCam=ctxCanvas.width===w&&ctxCanvas.height===h?cam:camera(ctxCanvas.width,ctxCanvas.height,yaw+.04*shimmer,pitch+.027*shimmer,cameraBlend);
      engine?.draw({cam:glCam,p:blend,poses,items:coords,active,baked,runningLanes,selected:model.selected,clock:stamp/1000,slice:sweep},ctxCanvas.width,ctxCanvas.height);
      overlay.palette(blend>=.5);
      for(let k=0;k<2;k++){
        const x=stationX[k],station=overlay.stations[k],at=cam.project([x,2.51,-.41]);
        overlay.pin(station,at[0],clamp(at[1],14,h-20));
        const laneName=k===0?'A':'B',after=!sweep?blend===1:x-(-7+14*blend)<0;
        const time=model.lanes[k].reduce((sum,id)=>sum+minutes[id],0);
        station.textContent=(after?'노드 ':'오븐 ')+laneName+' · '+time+'분';
      }
      for(let id=0;id<minutes.length;id++){
        const q=coords[id],x=q[0],z=q[2],s=q[3],y=q[1],a=cam.project([x,y+.23*s,z]);
        const b=cam.project([x+.58*s,y+.23*s,z]);
        const c=cam.project([x,y+.52*s,z-.12*s]);
        const d=cam.project([x,y-.04*s,z+.39*s]);
        const assigned=model.lanes.findIndex(lane=>lane.includes(id));
        const rx=Math.max(13,Math.abs(b[0]-a[0])), ry=Math.max(12,Math.abs(d[1]-c[1])/2);
        targets[id]={x:a[0],y:(c[1]+d[1])/2,z:a[2],rx,ry};
        const pos=cam.project([x,y-.02,z+.51*s]),tag=overlay.items[id];
        const compact= w<530 || (assigned>=0 && model.lanes[assigned].length>2);
        const visible=assigned<0||model.selected===id||hoverId===id||active.has(id)||!compact;
        tag.style.display=visible?'':'none';
        tag.style.background=model.selected===id?(blend<.5?'#ffe2a3':'#b3f1ff'):(blend<.5?'#39291bea':'#102331ed');
        tag.style.color=model.selected===id?(blend<.5?'#2b1b0b':'#112e35'):(blend<.5?'#fff3d8':'#c4f6ff');
        tag.style.fontSize=w<530?'.74rem':'.79rem';
        tag.textContent=(!compact&&assigned<0?(blend<.5?jobs[id].bread:jobs[id].job.split(' ')[0])+' · ':'')+minutes[id]+'분';
        overlay.pin(tag,pos[0],clamp(pos[1]+7,12,h-12));labels[id]=visible?[pos[0],clamp(pos[1]+7,12,h-12),compact?15:30]:null;
      }
      const dragging=gesture?.kind==='item'&&gesture.moved;
      overlay.tray.style.display=dragging?'':'none';
      if(dragging){
        const p=cam.project([0,.03,2.32]);overlay.pin(overlay.tray,p[0],clamp(p[1]+8,14,h-13));
        overlay.tray.textContent=blend<.5?'준비대로 돌려놓기':'대기열로 돌려놓기';
      }
      const selectedZone=dragging?zoneAt(gesture.x,gesture.y):undefined;
      overlay.hover.style.display=Number.isInteger(selectedZone)?'':'none';
      if(Number.isInteger(selectedZone)){
        const box=zones[selectedZone];
        overlay.pin(overlay.hover,(box.left+box.right)/2,(box.top+box.bottom)/2);
        overlay.hover.style.width=(box.right-box.left)*.91+'px';overlay.hover.style.height=(box.bottom-box.top)*.91+'px';
      }
      if(animating || t<1 && from!==target)schedule();
    }
    const point=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];};
    function start(e){
      if(gesture||e.button!==0||e.isPrimary===false||!cam)return;
      const [x,y]=point(e),item=model.locked?null:itemAt(x,y);
      const zone=zoneAt(x,y),canPlace=!model.locked&&model.selected!==null&&zone!==undefined;
      const kind=item!==null?'item':canPlace?'place':'orbit';
      gesture={pointer:e.pointerId,id:item,kind,startX:x,startY:y,x,y,yaw,pitch,moved:false};
      canvas.setPointerCapture?.(e.pointerId);canvas.style.cursor='grabbing';e.preventDefault();
    }
    function move(e){
      const [x,y]=point(e);
      if(!gesture){
        if(!cam)return;
        const item=model.locked?null:itemAt(x,y);
        if(hoverId!==item){hoverId=item;schedule();}
        canvas.style.cursor=item!==null?'grab':(model.selected!==null&&!model.locked&&zoneAt(x,y)!==undefined)?'pointer':'grab';
        return;
      }
      if(gesture.pointer!==e.pointerId)return;
      const dx=x-gesture.startX,dy=y-gesture.startY;
      gesture.x=x;gesture.y=y;
      if(!gesture.moved&&Math.hypot(dx,dy)<4)return;
      gesture.moved=true;
      if(gesture.kind==='orbit'||gesture.kind==='place'){
        yaw=clamp(gesture.yaw-dx/Math.max(240,w)*.98,-.34,.34);
        pitch=clamp(gesture.pitch+dy/Math.max(230,h)*.70,.20,.57);
      }
      schedule();e.preventDefault();
    }
    function finish(e,cancel=false) {
      if(!gesture||gesture.pointer!==e.pointerId)return;
      const g=gesture,[x,y]=point(e);
      let placed=false;
      if(!cancel&&!model.locked) {
        if(g.kind==='item'){
          if(!g.moved){handlers.onSelect?.(g.id);}
          else {
            const lane=zoneAt(x,y);
            if(lane!==undefined){handlers.onMove?.(g.id,lane);placed=true;}
          }
        } else if(g.kind==='place'&&!g.moved){
          const zone=zoneAt(x,y);
          if(zone!==undefined && model.selected!==null)handlers.onMove?.(model.selected,zone);
        }
      }
      if(g.kind==='item'&&g.moved&&!placed)motions[g.id]={a:[...coords[g.id]],b:planPose(g.id),at:performance.now()};
      gesture=null;hoverId=null;
      if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor='grab';schedule();
    }
    const up=e=>finish(e), cancel=e=>finish(e,true);
    const leave=()=>{if(!gesture&&hoverId!==null){hoverId=null;schedule();}};
    const visible=()=>{if(!document.hidden)schedule();};
    const motion=()=>{reduced=media.matches;schedule();};
    function lost(e){
      e.preventDefault();if(engine?.mode!=='webgl')return;
      engine.destroy();engine=makeFallback();canvas.dataset.renderer=engine?.mode||'unavailable';resize();
    }
    canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);
    canvas.addEventListener('lostpointercapture',cancel);canvas.addEventListener('pointerleave',leave);
    canvas.addEventListener('webglcontextlost',lost);document.addEventListener('visibilitychange',visible);
    media.addEventListener?.('change',motion);
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
    if(observer)observer.observe(canvas);else window.addEventListener('resize',resize);
    resize();
    return {
      setState(next={}){
        if(dead)return;
        const stamp=performance.now();
        if(Array.isArray(next.lanes))model.lanes=next.lanes.map(l=>l.slice());
        if('selected'in next)model.selected=Number.isInteger(next.selected)?next.selected:null;
        if('locked'in next)model.locked=!!next.locked;
        if('solved'in next)model.solved=!!next.solved;
        if('playing'in next)model.playing=!!next.playing;
        if(Number.isFinite(next.minute))model.minute=next.minute;
        else if('time'in next){model.minute=Number.isFinite(next.time)?next.time:0;model.playing=Number.isFinite(next.time);}
        if(next.mode==='hpc'||next.mode==='bakery'){
          model.mode=next.mode;
          const dest=next.mode==='hpc'?1:0;
          if(firstState){from=blend=target=dest;blendStart=stamp-1850;}
          else if(dest!==target){from=blend;target=dest;blendStart=stamp;}
        }
        firstState=false;retarget(stamp);schedule();
      },
      destroy(){
        dead=true;cancelAnimationFrame(raf);observer?.disconnect();
        canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointermove',move);
        canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);
        canvas.removeEventListener('lostpointercapture',cancel);canvas.removeEventListener('pointerleave',leave);
        canvas.removeEventListener('webglcontextlost',lost);media.removeEventListener?.('change',motion);
        window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visible);
        if(gesture&&canvas.hasPointerCapture?.(gesture.pointer))canvas.releasePointerCapture(gesture.pointer);
        engine?.destroy();overlay.layer.remove();if(ctxCanvas!==canvas)ctxCanvas.remove();
        parent.style.position=priorPosition;canvas.style.touchAction=prevTouch;canvas.style.cursor=prevCursor;delete canvas.dataset.renderer;
      }
    };
  }
  window.QPlayBakeryScene={mount};
})();
