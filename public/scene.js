(() => {
  const TAU = Math.PI * 2;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, n) => a + (b - a) * n;
  const smooth = (n) => { n = clamp(n); return n * n * (3 - 2 * n); };
  const rand = (n) => { const a = Math.sin(n * 413.27 + 193.38) * 43152.87; return a - Math.floor(a); };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const portal = document.querySelector('#portal');
  const town = document.querySelector('#town');
  const views = [portal, town].map(canvas => ({ canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, ratio: 1 }));
  let place = 'vila', start = null, frame = 0;

  function poly(c, points, color, stroke, thickness = 1) {
    c.beginPath();
    points.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
    c.closePath(); c.fillStyle = color; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = thickness; c.stroke(); }
  }
  function ellipse(c, x, y, rx, ry, color) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = color; c.fill();
  }
  function round(c, x, y, w, h, radius, fill, stroke, width = 1) {
    c.beginPath(); c.roundRect(x, y, w, h, radius); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function gradient(c, x, y, xx, yy, colors) {
    const g = c.createLinearGradient(x, y, xx, yy);
    colors.forEach((color, index) => g.addColorStop(index / (colors.length - 1), color));
    return g;
  }
  function light(c, x, y, radius, tint) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, tint); g.addColorStop(1, 'transparent');
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function size(view) {
    const bounds = view.canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
    if (!bounds.width || !bounds.height) return false;
    if (view.w !== bounds.width || view.h !== bounds.height || view.ratio !== ratio) {
      view.w = bounds.width; view.h = bounds.height; view.ratio = ratio;
      view.canvas.width = Math.round(view.w * ratio); view.canvas.height = Math.round(view.h * ratio);
    }
    view.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return true;
  }
  function particles(c, t, amount, color, width = 1100, height = 590) {
    c.fillStyle = color;
    for (let i = 0; i < amount; i++) {
      const x = (rand(i * 4) * width + t * (5 + rand(i) * 8)) % width;
      const y = rand(i * 4 + 1) * height + Math.sin(t * 1.2 + i) * 8;
      c.globalAlpha = .13 + (Math.sin(t * 2 + i) + 1) * .21;
      const radius = 1 + rand(i * 4 + 2) * 2.6;
      c.fillRect(x, y, radius, radius);
    }
    c.globalAlpha = 1;
  }
  function lucas(c, x, y, s, time, walk, seated) {
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, walk * Math.sin(time * 13) * 4);
    const leg = seated ? 27 : 0; const step = walk * Math.sin(time * 13) * 13;
    round(c, -27 - leg + step, 86 - leg, 24, 65, 9, '#272334', '#121321', 3);
    round(c, 3 - leg - step, 86 - leg, 23, 65, 9, '#302b3b', '#121321', 3);
    round(c, -31 - leg + step, 140 - leg, 30, 12, 5, '#ddc7b0');
    round(c, 1 - leg - step, 140 - leg, 30, 12, 5, '#ead3b9');
    round(c, -37, 10, 75, 86, 19, '#473a42', '#201a25', 4);
    poly(c, [[-37, 13],[0, 41],[36, 13],[18, 70],[-22, 69]], '#574053');
    round(c, 28, 24, 22, 59, 11, '#5e4148', '#211a29', 3);
    ellipse(c, 40, 80, 9, 11, '#cb8561');
    ellipse(c, 3, -20, 40, 40, '#e2a071');
    poly(c, [[-40,-24],[-48,-59],[-26,-51],[-30,-73],[-5,-61],[4,-80],[21,-58],[41,-67],[46,-39],[39,-11],[26,-32],[20,-17],[4,-35],[-12,-21],[-16,-38],[-34,-16]], '#201e31', '#161725', 3);
    ellipse(c, 15, -17, 3.8, 5.2, '#231f2b'); ellipse(c, 32, -17, 3, 4.5, '#231f2b');
    ellipse(c, 25, 3, 5, 2.2, '#78463f'); c.restore();
  }
  function capsule(c, open, t, seated, glow) {
    c.save(); c.translate(720, 420);
    ellipse(c, 6, 88, 320, 55, '#0a0a13ba');
    poly(c,[[-230,50],[211,50],[179,102],[-198,102]],'#2b2030','#0f0b15',5);
    poly(c,[[-205,62],[-142,65],[-136,90],[-192,88]],'#804029');
    round(c,-233,-78,480,145,69,gradient(c,0,-80,0,72,['#643545','#2c2033','#161622']),'#110e1b',7);
    round(c,-212,-59,434,110,53,gradient(c,0,-65,0,52,['#161725','#804139','#27212e']),'#a25447',3);
    round(c,-173,-33,353,71,31,gradient(c,0,-32,0,38,['#542d3e','#a84333','#dc7041']),'#2a1b2a',3);
    for(let i=0;i<11;i++){round(c,-156+i*29,-17,21,37,4,i%2?'#7d3544':'#a74b3a');}
    if (seated) lucas(c, 34, -125, .72, t, 0, true);
    c.save(); c.translate(-215,-63); c.rotate(-open*.56); c.translate(215,63);
    round(c,-256,-147,520,117,57,gradient(c,0,-142,0,-34,['#82464d','#4f2839','#211a2a']),'#170f20',7);
    round(c,-227,-131,459,83,41,gradient(c,0,-140,0,-48,['#272033','#ac4f4c','#281d37']),'#e17763',3);
    c.save(); c.beginPath();c.roundRect(-226,-130,457,81,40);c.clip();
    poly(c,[[-180,-137],[-117,-139],[-170,-46],[-208,-46]],'#ffc7ad43');
    poly(c,[[24,-143],[52,-143],[-5,-47],[-23,-47]],'#f5989c36');
    if (glow > 0) light(c,4,-78,210,'rgba(255,174,93,'+(glow*.95)+')');
    c.restore();
    round(c,-214,-42,425,7,3,'#ff9252');
    c.restore();
    round(c,-159,36,303,21,9,'#1a1620','#8f4b43',2);
    for(let i=0;i<11;i++)ellipse(c,-143+i*21,46,3,3,i%3?'#92422e':'#ffc769');
    round(c,174,37,42,8,3,Math.sin(t*2)>0?'#ffab62':'#c26a42');
    c.restore();
  }
  function drawPortal(view,t) {
    if(!size(view))return;
    const {ctx:c,w,h}=view;
    c.fillStyle='#14151f';c.fillRect(0,0,w,h);
    const mobile=w<700, scale=Math.max(w/1160,h/770)*(mobile? .78:1);
    c.save();c.translate(w*(mobile?.52:.68),h*(mobile?.35:.51));c.scale(scale,scale);c.translate(-720,-386);
    c.fillStyle=gradient(c,0,0,0,730,['#1b1929','#463135','#231925']);c.fillRect(-650,-450,2600,1800);
    light(c,770,335,450,'#b35d414d'); light(c,1110,155,370,'#69527045');
    for(let i=-2;i<12;i++){
      const x=60+i*112;
      poly(c,[[x,-40],[x+83,-40],[x+122,535],[x+22,535]],i%2?'#422c34':'#372631');
      round(c,x+15,94,58,307,10,'#241d2b','#553342',3);
      round(c,x+23,102,5,195,3,'#75433e');
    }
    poly(c,[[-500,541],[1520,509],[2370,960],[-900,960]],gradient(c,0,505,0,920,['#30232d','#171724']));
    c.strokeStyle='#6b41433d';c.lineWidth=2;
    for(let i=-12;i<14;i++){c.beginPath();c.moveTo(720+i*34,532);c.lineTo(720+i*135,960);c.stroke();}
    for(let i=0;i<8;i++){const y=540+i*i*8;c.beginPath();c.moveTo(-900,y);c.lineTo(2170,y);c.stroke();}
    const elapsed=start===null?0:t-start;
    const openness=start===null?0:smooth(elapsed/0.75)*(1-smooth((elapsed-2.4)/.7));
    const step=start===null?0:smooth((elapsed-.66)/1.72);
    const seated=step>.93&&openness>.18;
    const power=smooth((elapsed-2.86)/.64)*(1-smooth((elapsed-3.85)/.4));
    light(c,726,365,350,'rgba(255,129,63,'+(.17+power*.42)+')');
    if (!seated && elapsed<2.65) lucas(c,lerp(380,731,step),lerp(345,295,step),lerp(1.04,.75,step),t*.98,elapsed>.65&&step<.93?1:0,false);
    capsule(c,openness,t,seated,power);
    particles(c,t,82,'#ffb272',1320,695);c.restore();
    if(power>0.45){c.fillStyle='rgba(255,208,144,'+((power-.45)*.47)+')';c.fillRect(0,0,w,h);}
  }
  function hills(c, y, color, seed, range) {
    const heights = Array.from({length:16},(_,i)=>[i * 90-120,y-rand(seed+i)*range]);
    poly(c,[...heights,[1290,650],[-120,650]],color);
  }
  function tree(c,x,y,h,seed,t) {
    const w=h*.27;c.save();c.translate(x,y);c.rotate(Math.sin(seed+t*.7)*.021);
    poly(c,[[-5,0],[6,0],[3,-h*.91],[-3,-h*.91]],'#302a2b');
    for(let i=0;i<3;i++){const top=-h+i*h*.21;poly(c,[[0,top],[-w*(.52+i*.19),top+h*.49],[w*(.65+i*.18),top+h*.46]],i%2?'#183930':'#22453b','#172f2a',2);}
    c.restore();
  }
  function house(c,x,y,s,seed,t) {
    c.save();c.translate(x,y);c.scale(s,s);
    const a=18+rand(seed)*26;
    poly(c,[[-a,0],[a,0],[a,55],[-a,55]],seed%2?'#55383c':'#654446','#231d2e',2);
    poly(c,[[a,0],[a+27,-11],[a+27,41],[a,55]],'#3d303d','#272134',2);
    poly(c,[[-a-8,6],[0,-49],[a+8,6]],'#904c49','#282234',3);
    poly(c,[[0,-49],[23,-60],[a+31,-8],[a+8,6]],seed%2?'#6b3d4b':'#7f444c','#282234',2);
    c.fillStyle='#352736';c.fillRect(-6,25,13,29);
    const flicker=.36+.16*Math.sin(t*1.9+seed);
    for(const xx of [-a*.62,a*.38]){
      light(c,xx+5,19,21,'rgba(255,164,66,'+flicker+')');
      round(c,xx,11,10,13,2,'#ffcf79','#7b412d',1.4);
      c.fillStyle='#955c3a';c.fillRect(xx+4.3,11,1.3,13);
    }
    c.restore();
  }
  function tower(c,x,y,t) {
    poly(c,[[x-38,y],[x+37,y],[x+31,y-169],[x-30,y-169]],'#584252','#362b44',3);
    poly(c,[[x+37,y],[x+66,y-15],[x+58,y-181],[x+31,y-169]],'#3e3550','#292537',3);
    poly(c,[[x-43,y-161],[x,y-246],[x+46,y-161]],'#6f4961','#29293e',4);
    poly(c,[[x,y-246],[x+27,y-260],[x+72,y-176],[x+46,y-161]],'#4f405c','#29293e',3);
    light(c,x,y-133,50,'#ffd08741');ellipse(c,x,y-132,13,13,'#ffe0a0');ellipse(c,x,y-132,2,2,'#55372d');
    c.strokeStyle='#6c4c36';c.lineWidth=2;c.beginPath();c.moveTo(x,y-140);c.lineTo(x,y-132);c.lineTo(x+6,y-128);c.stroke();
    round(c,x-8,y-49,17,46,5,'#29223d');
    ellipse(c,x+27,y-260,2,2,'#ffd891');
    light(c,x+27,y-260,14,'rgba(255,191,64,'+(.26+Math.sin(t*2)*.12)+')');
  }
  function village(c,t,forge) {
    c.fillStyle=gradient(c,0,0,0,620,['#111839','#263a6e','#3a3e65','#332a48']);c.fillRect(0,0,1100,620);
    for(let i=0;i<88;i++)ellipse(c,rand(i*8)*1100,rand(i*8+1)*290,.6+rand(i*8+2),.6+rand(i*8+2),'#c7c9de96');
    light(c,846,126,145,'#cddcff55'); ellipse(c,846,126,48,48,'#ede8cc');
    ellipse(c,830,136,11,9,'#d8d7c4');ellipse(c,859,112,8,7,'#dcdbc5');
    hills(c,350,'#222b53',44,75); hills(c,390,'#252846',7,89);hills(c,424,'#29283b',23,76);
    poly(c,[[0,407],[340,380],[670,398],[1100,377],[1100,620],[0,620]],'#303a38');
    for(let i=0;i<36;i++)tree(c,i*33+rand(i)*21,438+rand(i+4)*34,47+rand(i+2)*65,i,t);
    poly(c,[[0,568],[422,463],[594,450],[745,471],[794,517],[658,550],[779,620],[565,620],[484,556],[603,513],[571,482],[461,500],[181,620],[0,620]],'#74624f');
    for(let i=0;i<14;i++)house(c,87+i*64,419+rand(i+41)*49,.52+rand(i+29)*.35,i+27,t);
    tower(c,573,469,t);
    for(let i=0;i<12;i++){
      const x=108+i*80+rand(i)*18;if(x<439||x>633)house(c,x,466+rand(i+67)*31,.76+rand(i+51)*.31,i+54,t);
    }
    if(forge){house(c,773,460,1.25,31,t);light(c,775,490,126,'#fe891c74');round(c,743,470,54,37,8,'#f69c4d','#5e3b3c',4);particles(c,t*2,45,'#ff9f51');}
    for(let i=0;i<125;i++){const x=rand(i*3+80)*1100,y=527+rand(i*3+82)*95;const grip=Math.sin(t+i)*2;
      poly(c,[[x,y],[x-2,y-4-rand(i)*9],[x+grip+4,y-12-rand(i+2)*17],[x+3,y]],i%3?'#263a32':'#354839');}
    tree(c,45,590,233,1,t);tree(c,1079,580,201,2,t);
    particles(c,t,58,'#ffcb79');
  }
  function forest(c,t) {
    c.fillStyle=gradient(c,0,0,0,620,['#182a29','#355449','#536b44','#202f29']);c.fillRect(0,0,1100,620);
    light(c,704,250,415,'#e4eabc99');
    for(let i=0;i<31;i++){const x=rand(i+22)*1100,w=8+rand(i+42)*34;poly(c,[[x-8,515],[x+w,524],[x+w*.8,-28],[x-4,-28]],i%3?'#314237':'#252f2e');}
    poly(c,[[0,476],[455,447],[1100,463],[1100,620],[0,620]],'#284632');
    poly(c,[[278,620],[450,526],[674,484],[646,455],[756,435],[714,456],[758,515],[579,586],[552,620]],'#7e6948');
    for(let i=0;i<12;i++){const x=i*96-20;
      poly(c,[[x-38,611],[x+42,583],[x+27,-20],[x-17,-20]],i%2?'#253431':'#1b2b2b','#242f2b',4);
      if(i%2)poly(c,[[x-7,200],[x+93,70],[x+95,87],[x+16,226]],'#2d3e34');}
    for(let i=0;i<120;i++){const x=rand(i*4+2)*1100,y=492+rand(i*4+4)*128;if(x>335&&x<635)continue;
      ellipse(c,x,y,7.5,3.2,i%6?'#396142':'#d98651');}
    light(c,722,150,295,'#e6d19021');particles(c,t,80,'#fff0a0');
  }
  function mine(c,t) {
    c.fillStyle=gradient(c,0,0,0,620,['#1b1829','#322940','#44303d','#221b2c']);c.fillRect(0,0,1100,620);
    for(let i=0;i<25;i++){
      const x=rand(i*3)*1200-50,y=rand(i*3+1)*480;
      poly(c,[[x-110,y+45],[x-65,y-58],[x+18,y-90],[x+98,y-24],[x+85,y+70],[x-4,y+80]],i%3?'#413349':'#503746','#2b2335',3);
    }
    poly(c,[[0,431],[524,481],[1100,430],[1100,620],[0,620]],'#302739');
    round(c,492,231,228,251,70,'#211b2f','#70524f',10); light(c,598,400,232,'#ff8a373a');
    for(let i=0;i<25;i++){
      const x=rand(i*8)*1100,y=447+rand(i*8+1)*125,h=17+rand(i*8+2)*96;
      if(x>460&&x<733)continue;
      light(c,x,y-h*.4,h*1.6,'#71d0d86a');
      poly(c,[[x-13,y],[x-25,y-h*.45],[x+3,y-h],[x+20,y-h*.38],[x+12,y]],'#53aabf','#2c566d',2);
      poly(c,[[x-10,y],[x+3,y-h],[x+11,y-h*.42],[x+12,y]],'#96dae0');
    }
    particles(c,t,51,'#ffc580');
  }
  function drawTown(view,t){
    if(!size(view))return;
    const {ctx:c,w,h}=view;c.fillStyle='#1c2034';c.fillRect(0,0,w,h);
    const s=Math.max(w/1100,h/620);c.save();c.translate((w-1100*s)/2,(h-620*s)/2);c.scale(s,s);
    if(place==='mina')mine(c,t);else if(place==='floresta')forest(c,t);else village(c,t,place==='forja');
    c.restore();
  }
  function visible(canvas){const r=canvas.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
  function paint(timestamp){
    frame=0;const t=reduce.matches?0:timestamp/1000;
    if(start===null&&window.__brasaSequence)start=t;
    if(visible(portal))drawPortal(views[0],t);
    if(visible(town))drawTown(views[1],t);
    if(!reduce.matches) frame=requestAnimationFrame(paint);
  }
  function request(){if(!frame)frame=requestAnimationFrame(paint);}
  window.brasaScene={
    setPlace(name){place=name;request();},
    enter(){window.__brasaSequence=true;start=null;request();},
    reset(){window.__brasaSequence=false;start=null;request();}
  };
  window.addEventListener('resize', request);window.addEventListener('scroll',request,{passive:true});reduce.addEventListener('change',request);request();
})();