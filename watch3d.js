// Realistic 3D Apple Watch for the Lift Form Tracker hero (three.js r149, UMD).
(function(){
  const host=document.getElementById('w3d');
  if(!host||!window.THREE)return;
  const T=THREE;
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  if(!renderer.getContext())return;
  document.documentElement.classList.add('has3d');
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  host.appendChild(renderer.domElement);

  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(30,1,1,1000);
  cam.position.set(0,0,215);

  // Studio environment: dark room with soft boxes, so the metal has something to reflect.
  const env=document.createElement('canvas');env.width=1024;env.height=512;
  const g=env.getContext('2d');
  let gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#1a1c20');gr.addColorStop(.5,'#08090b');gr.addColorStop(1,'#000');
  g.fillStyle=gr;g.fillRect(0,0,1024,512);
  const box=(x,y,w,h,a)=>{const rg=g.createLinearGradient(x,y,x,y+h);rg.addColorStop(0,`rgba(255,255,255,${a})`);rg.addColorStop(1,`rgba(255,255,255,${a*.6})`);g.fillStyle=rg;g.fillRect(x,y,w,h)};
  box(380,60,260,90,1);box(60,140,90,240,.7);box(880,150,70,220,.55);box(470,420,120,30,.25);
  g.fillStyle='rgba(212,255,79,.12)';g.fillRect(700,250,60,160);
  const envTex=new T.CanvasTexture(env);envTex.mapping=T.EquirectangularReflectionMapping;envTex.encoding=T.sRGBEncoding;
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(envTex).texture;

  const key=new T.DirectionalLight(0xffffff,1.4);key.position.set(-40,60,80);scene.add(key);
  const rim=new T.DirectionalLight(0xd4ff4f,.35);rim.position.set(60,-10,-60);scene.add(rim);
  scene.add(new T.AmbientLight(0xffffff,.15));

  const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const uvFit=(geo,w,h)=>{const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);uv.needsUpdate=true;return geo};

  const watch=new T.Group();scene.add(watch);
  const W=40,H=48,D=8,B=2.4,CR=11;
  // Case: midnight aluminum with a softly rounded bevel.
  const caseGeo=new T.ExtrudeGeometry(rr(W-2*B,H-2*B,CR-B),{depth:D,bevelEnabled:true,bevelThickness:2.6,bevelSize:B,bevelSegments:16,curveSegments:40});
  caseGeo.translate(0,0,-D/2);
  const alu=new T.MeshStandardMaterial({color:0x2d3139,metalness:1,roughness:.28,envMapIntensity:1.25});
  watch.add(new T.Mesh(caseGeo,alu));
  const front=D/2+2.6;
  // Black display border and the live display itself.
  const bez=new T.Mesh(new T.ShapeGeometry(rr(W-1.6,H-1.6,CR-.8),48),new T.MeshStandardMaterial({color:0x020203,roughness:.2,metalness:0}));
  bez.position.z=front+.02;watch.add(bez);
  const SW=W-6.2,SH=H-6.2;
  const scr=document.createElement('canvas');scr.width=560;scr.height=Math.round(560*SH/SW);
  const sx=scr.getContext('2d');const scrTex=new T.CanvasTexture(scr);scrTex.encoding=T.sRGBEncoding;scrTex.anisotropy=8;
  const screen=new T.Mesh(uvFit(new T.ShapeGeometry(rr(SW,SH,CR-3.4),48),SW,SH),new T.MeshBasicMaterial({map:scrTex,toneMapped:false}));
  screen.position.z=front+.05;watch.add(screen);
  // Sapphire glass: a faint reflective sheet over the display.
  const glass=new T.Mesh(new T.ShapeGeometry(rr(W-1.6,H-1.6,CR-.8),48),new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.02,transparent:true,opacity:.07,envMapIntensity:2}));
  glass.position.z=front+.3;watch.add(glass);
  // Digital crown with ridges, and the side button.
  const crown=new T.Group();
  const cyl=new T.Mesh(new T.CylinderGeometry(3.3,3.3,3.6,48,1),new T.MeshStandardMaterial({color:0x3a3f48,metalness:1,roughness:.22}));
  crown.add(cyl);
  const ridgeM=new T.MeshStandardMaterial({color:0x22262d,metalness:1,roughness:.4});
  for(let i=0;i<36;i++){const r=new T.Mesh(new T.BoxGeometry(.28,3.62,.5),ridgeM);const a=i/36*Math.PI*2;r.position.set(Math.cos(a)*3.25,0,Math.sin(a)*3.25);r.rotation.y=-a;crown.add(r)}
  crown.rotation.z=Math.PI/2;crown.position.set(W/2+1.9,8,0);watch.add(crown);
  const btnGeo=new T.ExtrudeGeometry(rr(11,4.4,2.2),{depth:1.2,bevelEnabled:true,bevelThickness:.4,bevelSize:.4,bevelSegments:6});
  const btn=new T.Mesh(btnGeo,alu);btn.rotation.y=Math.PI/2;btn.position.set(W/2+.5,-7,0);watch.add(btn);
  // Back sensor dome.
  const dome=new T.Mesh(new T.SphereGeometry(16,48,24,0,Math.PI*2,0,.42),new T.MeshStandardMaterial({color:0x111214,metalness:.3,roughness:.15}));
  dome.rotation.x=-Math.PI/2;dome.position.z=-D/2-2.6+16*Math.cos(.42);watch.add(dome);
  // Sport band: two curved straps leaving the top and bottom of the case.
  const bandM=new T.MeshStandardMaterial({color:0x0b0c0f,roughness:.8,metalness:0,envMapIntensity:.35});
  const strap=(sign)=>{
    const pts=[[0,H/2-3,-1],[0,H/2+6,-1.6],[0,H/2+16,-5],[0,H/2+24,-13],[0,H/2+28,-24],[0,H/2+27,-36]].map(p=>new T.Vector3(p[0],sign*p[1],p[2]));
    const geo=new T.ExtrudeGeometry(rr(24,3.6,1.7),{steps:80,bevelEnabled:false,extrudePath:new T.CatmullRomCurve3(pts),curveSegments:12});
    const m=new T.Mesh(geo,bandM);watch.add(m);
  };
  strap(1);strap(-1);

  // Display: live rep signal, same logic as the 2D demo.
  const LIME='#d4ff4f',RED='#ff4d2e';
  let t=0;
  function drawScreen(){
    const w=scr.width,h=scr.height;sx.fillStyle='#000';sx.fillRect(0,0,w,h);
    const halo=sx.createRadialGradient(w/2,h*.72,10,w/2,h*.72,w*.7);halo.addColorStop(0,'rgba(212,255,79,.16)');halo.addColorStop(1,'rgba(212,255,79,0)');sx.fillStyle=halo;sx.fillRect(0,0,w,h);
    const cur=Math.floor((300+t)/62),ego=cur%9>5;
    sx.fillStyle='#8e8e93';sx.font='500 26px Geist, Inter, sans-serif';sx.fillText('BENCH · SET 3',56,86);
    sx.textAlign='right';sx.fillText('10:42',w-56,86);sx.textAlign='left';
    sx.fillStyle='#f5f5f7';sx.font='600 84px Geist, Inter, sans-serif';sx.fillText('Rep '+(cur%9+1),52,184);
    sx.fillStyle=ego?'#ff8a73':LIME;sx.font='500 26px Geist, Inter, sans-serif';sx.fillText(ego?'Form breaking':'Form steady',56,226);
    const base=h*.66;sx.strokeStyle='rgba(255,255,255,.1)';sx.lineWidth=2;sx.beginPath();sx.moveTo(48,base);sx.lineTo(w-48,base);sx.stroke();
    const lg=sx.createLinearGradient(48,0,w-48,0);lg.addColorStop(0,'rgba(212,255,79,.2)');lg.addColorStop(.7,LIME);
    sx.strokeStyle=lg;sx.lineWidth=7;sx.lineJoin=sx.lineCap='round';sx.beginPath();
    for(let x=0;x<=w-96;x+=3){const k=(x+t)/62,rp=Math.floor(k),eg=rp%9>5,amp=eg?52:112;const y=base-Math.abs(Math.sin(Math.PI*k))*amp*(eg?1+Math.sin(x*.4)*.16:1);x?sx.lineTo(48+x,y):sx.moveTo(48+x,y)}
    sx.stroke();
    if(ego){const by=h-150;sx.fillStyle='rgba(255,77,46,.18)';sx.strokeStyle='rgba(255,77,46,.8)';sx.lineWidth=2.5;
      sx.beginPath();sx.roundRect?sx.roundRect(40,by,w-80,96,28):sx.rect(40,by,w-80,96);sx.fill();sx.stroke();
      sx.fillStyle=RED;sx.beginPath();sx.arc(84,by+48,11,0,7);sx.fill();
      sx.fillStyle='#ff8a73';sx.font='600 30px Geist, Inter, sans-serif';sx.fillText('Ego rep · lower weight',110,by+58)}
    scrTex.needsUpdate=true;
  }

  // Motion: gentle float, follows the pointer, drag to spin.
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let tx=-.32,ty=.08,rx=ty,ry=tx,drag=null,spin=0;
  host.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();if(drag){spin+=(e.clientX-drag)*.012;drag=e.clientX}else{tx=-.32+((e.clientX-b.left)/b.width-.5)*.7;ty=.08+((e.clientY-b.top)/b.height-.5)*.4}});
  host.addEventListener('pointerdown',e=>{drag=e.clientX;host.setPointerCapture(e.pointerId)});
  addEventListener('pointerup',()=>{drag=null});
  host.addEventListener('pointerleave',()=>{if(!drag){tx=-.32;ty=.08}});

  function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(size);ro.observe(host);size();

  let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(host);
  const clock=new T.Clock();
  function frame(){
    const dt=Math.min(clock.getDelta(),.05);
    if(visible){
      t+=dt*60*.9;drawScreen();
      if(!drag)spin*=.94;
      ry+=(tx+spin-ry)*.06;rx+=(ty-rx)*.06;
      watch.rotation.set(rx,ry+(still?0:Math.sin(clock.elapsedTime*.6)*.05),still?0:Math.sin(clock.elapsedTime*.4)*.02);
      watch.position.y=still?0:Math.sin(clock.elapsedTime*1.1)*1.2;
      renderer.render(scene,cam);
    }
    if(!still)requestAnimationFrame(frame);
  }
  if(still){t=6*62-300+20;drawScreen();watch.rotation.set(ty,tx,0);renderer.render(scene,cam)}else frame();
})();
