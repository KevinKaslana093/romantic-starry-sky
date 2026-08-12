const universe = document.querySelector('#universe');
const skyCanvas = document.querySelector('#sky');
const skyGL = skyCanvas.getContext('webgl', { alpha:false, antialias:false });
const skyCtx = skyGL ? null : skyCanvas.getContext('2d');
const starCanvas = document.querySelector('#celestial');
const starCtx = starCanvas.getContext('2d');
const portrait = document.querySelector('#portrait');
const portraitCtx = portrait.getContext('2d');
const markersLayer = document.querySelector('#markers');
const illuminate = document.querySelector('#illuminate');
const detail = document.querySelector('#detail');
const halo = document.querySelector('#cursorHalo');
const dragHint = document.querySelector('#dragHint');
const deepSky = document.querySelector('#deepSky');
const bearing = document.querySelector('#bearing');
const hemisphere = document.querySelector('#hemisphere');

// Star diagrams use normalized coordinates and edges. They are illustrative maps of
// the familiar asterism shapes; the surrounding catalogue stars are procedural.
const constellations = [
  {
    id:'orion', yaw:-96, pitch:-5, name:'猎户座', latin:'Orion · The Hunter', type:'冬夜的猎人', color:'191,207,255',
    copy:'腰带上三颗星排成近乎笔直的一线，肩头的参宿四泛着温暖红光，脚边的参宿七则是冷冽蓝白。佩剑中央那一缕朦胧，就是孕育新星的猎户座大星云。',
    facts:[['最亮星','参宿七 Rigel'],['代表天体','M42 猎户座大星云'],['最佳观测','北半球冬季'],['星座家族','猎户座家族']],
    starNames:['参宿四','参宿五','参宿一','参宿二','参宿三','参宿六','参宿七','M42'],
    nodes:[[.18,.22,2.5],[.76,.19,2.6],[.38,.47,2],[.5,.5,2],[.62,.53,2],[.27,.83,2.7],[.76,.82,2.8],[.52,.66,1.5]], edges:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[3,7]]
  },
  {
    id:'ursa', yaw:-5, pitch:55, name:'大熊座', latin:'Ursa Major · Great Bear', type:'北天的古老路标', color:'218,222,255',
    copy:'北斗七星是大熊座最醒目的部分。斗口的天枢与天璇被称作“指极星”，沿它们延伸，便会遇见近乎不动的北极星。',
    facts:[['著名星群','北斗七星'],['最亮星','玉衡 Alioth'],['所在天区','北天'],['辨认方法','斗口指向北极星']],
    starNames:['摇光','开阳','玉衡','天权','天玑','天璇','天枢'],
    nodes:[[.12,.55,2.3],[.3,.48,2.3],[.47,.52,2.4],[.62,.63,2.2],[.76,.48,2.4],[.75,.24,2.4],[.52,.2,2.4]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]]
  },
  {
    id:'cassiopeia', yaw:-165, pitch:56, name:'仙后座', latin:'Cassiopeia · The Queen', type:'北天的王后', color:'203,188,255',
    copy:'五颗主星写成清晰的 W，像王冠，也像一封留在北天的手写信。它与北斗隔着北极星遥遥相对，四季轮流守望。',
    facts:[['标志形状','W / M 形'],['最亮星','王良四 Schedar'],['所在天区','北天拱极区'],['代表天体','心脏星云附近']],
    starNames:['王良一','王良四','策','阁道三','阁道二'],
    nodes:[[.12,.58,2.2],[.3,.31,2.4],[.48,.62,2.5],[.68,.28,2.2],[.88,.55,2.3]], edges:[[0,1],[1,2],[2,3],[3,4]]
  },
  {
    id:'cygnus', yaw:127, pitch:40, name:'天鹅座', latin:'Cygnus · The Swan', type:'沿银河飞行的天鹅', color:'176,217,243',
    copy:'天津四位于天鹅的尾端，和织女星、牛郎星共同组成夏季大三角。星座横卧在银河最丰盛的星海上，也被称作“北十字”。',
    facts:[['最亮星','天津四 Deneb'],['别称','北十字'],['代表天体','北美洲星云'],['最佳观测','北半球夏秋']],
    starNames:['天津四','天津一','辇道增七','辇道增七','奚仲四','天津九'],
    nodes:[[.5,.08,2.8],[.5,.32,2.2],[.5,.55,2.2],[.5,.88,2.4],[.13,.48,2.2],[.86,.5,2.2]], edges:[[0,1],[1,2],[2,3],[2,4],[2,5]]
  },
  {
    id:'lyra', yaw:101, pitch:37, name:'天琴座', latin:'Lyra · The Lyre', type:'盛夏最明亮的琴弦', color:'180,207,255',
    copy:'织女星是夜空中最明亮的恒星之一。它与附近四颗较暗的星构成一把小琴；在琴弦之间，藏着恒星晚年留下的环状星云。',
    facts:[['最亮星','织女星 Vega'],['代表天体','M57 环状星云'],['所属星群','夏季大三角'],['最佳观测','北半球夏季']],
    starNames:['织女星','渐台二','渐台三','渐台一','渐台四'],
    nodes:[[.2,.12,3],[.43,.38,1.9],[.72,.34,1.8],[.78,.73,1.8],[.4,.76,1.8]], edges:[[0,1],[1,2],[2,3],[3,4],[4,1]]
  },
  {
    id:'scorpius', yaw:72, pitch:-30, name:'天蝎座', latin:'Scorpius · The Scorpion', type:'夏夜燃烧的心脏', color:'255,191,172',
    copy:'红色的心宿二是天蝎的心脏，弯曲星链向南伸展，最后扬起带毒的尾钩。它坐落在银河中心方向，四周星云与星团格外丰盛。',
    facts:[['最亮星','心宿二 Antares'],['代表天体','M6 与 M7 星团'],['所在方向','银河系中心附近'],['最佳观测','北半球夏季']],
    starNames:['房宿四','房宿三','心宿二','心宿一','尾宿五','尾宿八','尾宿九','尾宿二'],
    nodes:[[.13,.18,2],[.28,.22,2.1],[.39,.35,3],[.48,.5,2],[.53,.68,1.8],[.66,.82,2],[.82,.76,2.1],[.9,.61,1.9]], edges:[[0,2],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]
  },
  {
    id:'sagittarius', yaw:92, pitch:-25, name:'人马座', latin:'Sagittarius · The Archer', type:'银河深处的茶壶', color:'222,201,255',
    copy:'现代观星者常先寻找它的“茶壶”轮廓。壶嘴升起的并非蒸汽，而是横贯天空的银河；银河系中心便位于这个方向。',
    facts:[['标志星群','茶壶星群'],['所在方向','银河系中心'],['代表天体','礁湖星云 M8'],['最佳观测','北半球夏季']],
    starNames:['斗宿二','斗宿三','斗宿四','箕宿一','箕宿三','斗宿六','斗宿五','天渊三'],
    nodes:[[.18,.32,2],[.38,.22,2],[.68,.27,2],[.79,.48,2],[.62,.67,2],[.32,.67,2],[.28,.43,2],[.86,.17,1.7]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,4],[2,7]]
  },
  {
    id:'taurus', yaw:-118, pitch:18, name:'金牛座', latin:'Taurus · The Bull', type:'昂首穿过冬季银河', color:'187,211,255',
    copy:'橙红色的毕宿五点亮公牛的眼睛，V 形毕宿星团勾出面庞；肩后还有肉眼可见的昴星团，像一小捧蓝色钻石。',
    facts:[['最亮星','毕宿五 Aldebaran'],['著名星团','昴星团与毕宿星团'],['代表天体','蟹状星云 M1'],['最佳观测','北半球冬季']],
    starNames:['毕宿五','毕宿一','天关','毕宿三','五车五','毕宿八','毕宿七'],
    nodes:[[.5,.48,3],[.33,.32,1.9],[.17,.2,2],[.66,.3,1.9],[.84,.12,2.2],[.63,.65,1.7],[.79,.78,1.8]], edges:[[0,1],[1,2],[0,3],[3,4],[0,5],[5,6]]
  },
  {
    id:'leo', yaw:-18, pitch:15, name:'狮子座', latin:'Leo · The Lion', type:'春夜昂首的雄狮', color:'255,219,174',
    copy:'轩辕十四位于狮子的心脏，前方几颗星组成反写的问号，被称作“镰刀”。它是黄道十二星座中最容易辨认的轮廓之一。',
    facts:[['最亮星','轩辕十四 Regulus'],['标志星群','镰刀星群'],['代表天体','狮子座三重星系'],['最佳观测','北半球春季']],
    starNames:['轩辕十四','轩辕十三','轩辕十二','轩辕十','轩辕九','西上相','五帝座一'],
    nodes:[[.18,.7,2.8],[.25,.45,2],[.39,.3,2],[.3,.14,1.8],[.56,.23,1.9],[.63,.55,2],[.84,.67,2.2]], edges:[[0,1],[1,2],[2,3],[2,4],[4,5],[5,0],[5,6]]
  },
  {
    id:'crux', yaw:8, pitch:-58, name:'南十字座', latin:'Crux · Southern Cross', type:'南天最小的指南针', color:'192,220,255',
    copy:'四颗亮星构成简洁的十字，长轴指向南天极附近。虽然是全天最小的星座，却曾长久陪伴航海者穿越南半球的夜。',
    facts:[['最亮星','十字架二 Acrux'],['所在天区','南天'],['面积排名','全天最小'],['辨认用途','指示南天极']],
    starNames:['十字架一','十字架二','十字架三','十字架四','十字架五'],
    nodes:[[.5,.08,2.6],[.5,.88,3],[.18,.47,2.1],[.82,.42,2.3],[.58,.32,1.4]], edges:[[0,1],[2,3]]
  }
];

const state = {
  width:0,height:0,dpr:1,yaw:-102,pitch:4,fov:84,targetYaw:-102,targetPitch:4,targetFov:84,
  dragging:false,moved:false,lastX:0,lastY:0,lit:false,focus:null,focusStart:0,auto:true,ready:false
};

let panorama = new Image();
let catalogue = [];
let meteors = [];
let markerEls = [];
let detailTimer = 0;
const activePointers = new Map();
let pinchDistance = 0;
let pinchFov = 0;
let glSky = null;
let glLastFrame = 0;

function seeded(seed) { let t=seed; return()=>{ t+=0x6D2B79F5; let r=Math.imul(t^t>>>15,1|t); r^=r+Math.imul(r^r>>>7,61|r); return((r^r>>>14)>>>0)/4294967296; }; }
const rand = seeded(20260812);

function wrap(a){ return ((a + 540) % 360) - 180; }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function angleDiff(a,b){ return wrap(a-b); }
function ease(t){ return 1-Math.pow(1-t,3); }

function resize(){
  state.width=innerWidth; state.height=innerHeight; state.dpr=Math.min(devicePixelRatio||1,2);
  skyCanvas.width=state.width*state.dpr;skyCanvas.height=state.height*state.dpr;
  starCanvas.width=state.width*state.dpr;starCanvas.height=state.height*state.dpr;starCtx.setTransform(state.dpr,0,0,state.dpr,0,0);
  const count=Math.min(900,Math.floor(state.width*state.height/1500));
  catalogue=Array.from({length:count},()=>({yaw:rand()*360-180,pitch:(Math.asin(rand()*2-1)*180/Math.PI),r:.25+Math.pow(rand(),7)*1.8,a:.15+rand()*.66,phase:rand()*6.28,warm:rand()>.92}));
}

function createShader(gl,type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function initWebGLSky(){
  if(!skyGL||!panorama.complete||!panorama.naturalWidth)return;
  const vertex=`attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}`;
  const fragment=`
    precision mediump float;
    uniform vec2 u_resolution;
    uniform float u_yaw;
    uniform float u_pitch;
    uniform float u_fov;
    uniform sampler2D u_texture;
    const float PI=3.141592653589793;
    void main(){
      vec2 q=gl_FragCoord.xy/u_resolution*2.0-1.0;
      vec2 p=q;p.x*=u_resolution.x/u_resolution.y;
      float lens=tan(u_fov*0.5);
      vec3 d=normalize(vec3(p.x*lens,p.y*lens,1.0));
      float cp=cos(u_pitch),sp=sin(u_pitch);
      d=vec3(d.x,d.y*cp+d.z*sp,-d.y*sp+d.z*cp);
      float cy=cos(u_yaw),sy=sin(u_yaw);
      d=vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);
      float lon=atan(d.x,d.z);
      float lat=asin(clamp(d.y,-1.0,1.0));
      vec2 uv=vec2(fract(lon/(2.0*PI)+0.5),lat/PI+0.5);
      vec3 col=texture2D(u_texture,uv).rgb;
      col*=1.0-clamp(dot(q,q)*0.055,0.0,0.14);
      gl_FragColor=vec4(col,1.0);
    }`;
  try{
    const program=skyGL.createProgram();skyGL.attachShader(program,createShader(skyGL,skyGL.VERTEX_SHADER,vertex));skyGL.attachShader(program,createShader(skyGL,skyGL.FRAGMENT_SHADER,fragment));skyGL.linkProgram(program);
    if(!skyGL.getProgramParameter(program,skyGL.LINK_STATUS))throw new Error(skyGL.getProgramInfoLog(program));
    const buffer=skyGL.createBuffer();skyGL.bindBuffer(skyGL.ARRAY_BUFFER,buffer);skyGL.bufferData(skyGL.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),skyGL.STATIC_DRAW);
    const pos=skyGL.getAttribLocation(program,'a_position');
    skyGL.useProgram(program);
    const texture=skyGL.createTexture();skyGL.activeTexture(skyGL.TEXTURE0);skyGL.bindTexture(skyGL.TEXTURE_2D,texture);skyGL.pixelStorei(skyGL.UNPACK_FLIP_Y_WEBGL,true);skyGL.pixelStorei(skyGL.UNPACK_COLORSPACE_CONVERSION_WEBGL,skyGL.NONE);skyGL.texParameteri(skyGL.TEXTURE_2D,skyGL.TEXTURE_WRAP_S,skyGL.CLAMP_TO_EDGE);skyGL.texParameteri(skyGL.TEXTURE_2D,skyGL.TEXTURE_WRAP_T,skyGL.CLAMP_TO_EDGE);skyGL.texParameteri(skyGL.TEXTURE_2D,skyGL.TEXTURE_MIN_FILTER,skyGL.LINEAR);skyGL.texParameteri(skyGL.TEXTURE_2D,skyGL.TEXTURE_MAG_FILTER,skyGL.LINEAR);skyGL.texImage2D(skyGL.TEXTURE_2D,0,skyGL.RGBA,skyGL.RGBA,skyGL.UNSIGNED_BYTE,panorama);
    glSky={program,buffer,pos,texture,sampler:skyGL.getUniformLocation(program,'u_texture'),res:skyGL.getUniformLocation(program,'u_resolution'),yaw:skyGL.getUniformLocation(program,'u_yaw'),pitch:skyGL.getUniformLocation(program,'u_pitch'),fov:skyGL.getUniformLocation(program,'u_fov')};
    skyGL.viewport(0,0,skyCanvas.width,skyCanvas.height);
  }catch(error){console.warn('WebGL sky fallback:',error.message);glSky=null;}
}

function project(yaw,pitch){
  const dy=angleDiff(yaw,state.yaw), dp=pitch-state.pitch;
  const vfov=state.fov, hfov=vfov*(state.width/state.height);
  const rad=Math.PI/180;
  const cy=Math.cos(dy*rad), sy=Math.sin(dy*rad), cp=Math.cos(dp*rad), sp=Math.sin(dp*rad);
  const z=cy*cp;
  if(z<=.04 || Math.abs(dy)>Math.min(112,hfov*.72) || Math.abs(dp)>vfov*.7) return null;
  const focal=(state.height/2)/Math.tan(vfov*rad/2);
  return {x:state.width/2+focal*(sy*cp)/z,y:state.height/2-focal*sp/z,z};
}

function drawPanorama(){
  const {width:w,height:h}=state;
  if(!skyCtx)return;
  if(!panorama.complete || !panorama.naturalWidth){ skyCtx.fillStyle='#010207';skyCtx.fillRect(0,0,w,h);return; }
  const imgW=panorama.naturalWidth,imgH=panorama.naturalHeight;
  // Keep the photographic layer above a clarity floor. The procedural sky and
  // constellation still zoom deeper, while the raster panorama stays crisp.
  const panoFov=Math.max(64,state.fov);
  const viewW=imgW*Math.min(.64,panoFov*(w/h)/360);
  const viewH=imgH*Math.min(.84,panoFov/180);
  const centerX=((state.yaw+180)/360*imgW+imgW)%imgW;
  const centerY=clamp((90-state.pitch)/180*imgH,viewH/2,imgH-viewH/2);
  const sx=centerX-viewW/2, sy=centerY-viewH/2;
  skyCtx.clearRect(0,0,w,h);
  // Horizontal wrap is drawn in up to three pieces, allowing unlimited yaw rotation.
  if(sx<0){
    const left=-sx, frac=left/viewW;
    skyCtx.drawImage(panorama,imgW-left,sy,left,viewH,0,0,w*frac,h);
    skyCtx.drawImage(panorama,0,sy,viewW-left,viewH,w*frac,0,w*(1-frac),h);
  } else if(sx+viewW>imgW){
    const first=imgW-sx, frac=first/viewW;
    skyCtx.drawImage(panorama,sx,sy,first,viewH,0,0,w*frac,h);
    skyCtx.drawImage(panorama,0,sy,viewW-first,viewH,w*frac,0,w*(1-frac),h);
  } else skyCtx.drawImage(panorama,sx,sy,viewW,viewH,0,0,w,h);
}

function drawSky(){
  if(!glSky){drawPanorama();return;}
  skyGL.viewport(0,0,skyCanvas.width,skyCanvas.height);skyGL.useProgram(glSky.program);skyGL.bindBuffer(skyGL.ARRAY_BUFFER,glSky.buffer);skyGL.enableVertexAttribArray(glSky.pos);skyGL.vertexAttribPointer(glSky.pos,2,skyGL.FLOAT,false,0,0);skyGL.activeTexture(skyGL.TEXTURE0);skyGL.bindTexture(skyGL.TEXTURE_2D,glSky.texture);skyGL.uniform1i(glSky.sampler,0);
  skyGL.uniform2f(glSky.res,skyCanvas.width,skyCanvas.height);skyGL.uniform1f(glSky.yaw,state.yaw*Math.PI/180);skyGL.uniform1f(glSky.pitch,state.pitch*Math.PI/180);skyGL.uniform1f(glSky.fov,state.fov*Math.PI/180);skyGL.clearColor(.004,.006,.02,1);skyGL.clear(skyGL.COLOR_BUFFER_BIT);skyGL.drawArrays(skyGL.TRIANGLE_STRIP,0,4);skyGL.flush();
}

function drawStar(x,y,r,a,warm=false){
  starCtx.beginPath(); starCtx.arc(x,y,r,0,Math.PI*2); starCtx.fillStyle=warm?`rgba(255,222,185,${a})`:`rgba(224,234,255,${a})`; starCtx.fill();
  if(r>1.15){ starCtx.strokeStyle=`rgba(201,220,255,${a*.24})`;starCtx.lineWidth=.5;starCtx.beginPath();starCtx.moveTo(x-r*4,y);starCtx.lineTo(x+r*4,y);starCtx.moveTo(x,y-r*4);starCtx.lineTo(x,y+r*4);starCtx.stroke(); }
}

function drawCelestial(time){
  if(!starCtx)return;
  starCtx.clearRect(0,0,state.width,state.height);
  catalogue.forEach(s=>{const p=project(s.yaw,s.pitch);if(!p)return;const twinkle=.78+Math.sin(time*.001+s.phase)*.22;drawStar(p.x,p.y,s.r*(1.2+(82-state.fov)*.009),s.a*twinkle,s.warm);});
  if(state.lit && !state.focus) drawConstellationLines(time);
  if(state.focus) drawFocusedConstellation(state.focus.c,time);
  drawMeteors(time);
}

function drawFocusedConstellation(c,time){
  const nodes=constellationWorldNodes(c).map(n=>({...n,p:project(n.yaw,n.pitch)}));
  const age=clamp((time-state.focus.start-350)/1300,0,1);
  starCtx.save();
  starCtx.lineWidth=1.05;starCtx.strokeStyle=`rgba(${c.color},${.2+age*.52})`;starCtx.shadowBlur=12;starCtx.shadowColor=`rgba(${c.color},.55)`;
  c.edges.forEach(([a,b],i)=>{const local=clamp(age*c.edges.length-i,0,1);if(!nodes[a].p||!nodes[b].p||local<=0)return;const A=nodes[a].p,B=nodes[b].p;starCtx.beginPath();starCtx.moveTo(A.x,A.y);starCtx.lineTo(A.x+(B.x-A.x)*local,A.y+(B.y-A.y)*local);starCtx.stroke();});
  starCtx.shadowBlur=0;
  nodes.forEach((n,i)=>{if(!n.p)return;drawStar(n.p.x,n.p.y,n.r*1.35,.35+age*.65,i===0&&c.id==='scorpius');if(age>.65&&c.starNames?.[i]){starCtx.font='300 9px "Noto Serif SC", serif';starCtx.fillStyle=`rgba(231,238,255,${(age-.65)*1.5})`;starCtx.fillText(c.starNames[i],n.p.x+10,n.p.y-8);}});
  starCtx.restore();
}

function constellationWorldNodes(c){
  return c.nodes.map(n=>({yaw:wrap(c.yaw+(n[0]-.5)*20),pitch:c.pitch-(n[1]-.5)*15,r:n[2]}));
}

function drawConstellationLines(time){
  const pulse=.78+Math.sin(time*.0013)*.12;
  constellations.forEach(c=>{
    const nodes=constellationWorldNodes(c).map(n=>({...n,p:project(n.yaw,n.pitch)}));
    starCtx.lineWidth=.65; starCtx.strokeStyle=`rgba(${c.color},${.24*pulse})`; starCtx.shadowBlur=7;starCtx.shadowColor=`rgba(${c.color},.24)`;
    c.edges.forEach(([a,b])=>{if(!nodes[a].p||!nodes[b].p)return;starCtx.beginPath();starCtx.moveTo(nodes[a].p.x,nodes[a].p.y);starCtx.lineTo(nodes[b].p.x,nodes[b].p.y);starCtx.stroke();});
    starCtx.shadowBlur=0;
    nodes.forEach(n=>{if(n.p)drawStar(n.p.x,n.p.y,n.r,.72);});
  });
}

function drawMeteors(time){
  if(!state.ready)return;
  if(meteors.length<2 && rand()<.0022){meteors.push({born:time,x:rand()*state.width*.8,y:rand()*state.height*.42+30,len:90+rand()*150,speed:.24+rand()*.15});}
  meteors=meteors.filter(m=>time-m.born<1150);
  meteors.forEach(m=>{const age=time-m.born,t=age/1150,x=m.x+age*m.speed,y=m.y+age*m.speed*.34,a=Math.sin(Math.PI*t)*.48,g=starCtx.createLinearGradient(x-m.len,y-m.len*.34,x,y);g.addColorStop(0,'rgba(185,211,255,0)');g.addColorStop(1,`rgba(238,245,255,${a})`);starCtx.strokeStyle=g;starCtx.lineWidth=.8;starCtx.beginPath();starCtx.moveTo(x-m.len,y-m.len*.34);starCtx.lineTo(x,y);starCtx.stroke();});
}

function createMarkers(){
  markersLayer.replaceChildren();
  markerEls=constellations.map((c,i)=>{
    const b=document.createElement('button');b.className='marker';b.style.setProperty('--glow',c.color);b.setAttribute('aria-label',`飞向${c.name}`);b.innerHTML=`<span class="marker-label"><b>${c.name}</b><small>${c.latin.split('·')[0]}</small></span>`;b.addEventListener('click',e=>{e.stopPropagation();flyTo(c);});markersLayer.appendChild(b);return b;
  });
}

function positionMarkers(){
  const hfov=state.fov*state.width/state.height;
  constellations.forEach((c,i)=>{
    const p=project(c.yaw,c.pitch),el=markerEls[i];
    if(!p){el.classList.remove('visible');return;}
    const dist=Math.hypot(angleDiff(c.yaw,state.yaw)/(hfov*.5),(c.pitch-state.pitch)/(state.fov*.5));
    const alpha=clamp(1-dist*.38,.28,1),scale=clamp(.72+p.z*.28,.7,1);
    el.style.setProperty('--x',`${p.x-state.width/2}px`);el.style.setProperty('--y',`${p.y-state.height/2}px`);el.style.setProperty('--alpha',alpha);el.style.setProperty('--scale',scale);el.classList.add('visible');
  });
}

function flyTo(c){
  clearTimeout(detailTimer);
  const mobile=state.width<720,aimPitch=clamp(c.pitch-(mobile?10:0),-76,76),focusFov=mobile?48:40;
  state.focus={c,fromYaw:state.yaw,fromPitch:state.pitch,fromFov:state.fov,aimPitch,focusFov,start:performance.now()};state.targetYaw=c.yaw;state.targetPitch=aimPitch;state.targetFov=focusFov;state.auto=false;
  universe.classList.add('focused');detail.setAttribute('aria-hidden','false');deepSky.style.setProperty('--object-color',c.color);
  detail.querySelector('.detail-type').textContent=c.type;detail.querySelector('.detail-title').textContent=c.name;detail.querySelector('.detail-latin').textContent=c.latin;detail.querySelector('.detail-copy').textContent=c.copy;detail.querySelector('.detail-facts').innerHTML=c.facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  detailTimer=setTimeout(()=>{if(state.focus?.c===c)detail.classList.add('open');},520);drawPortrait(c,0);
}

function closeDetail(){
  clearTimeout(detailTimer);detailTimer=0;detail.classList.remove('open');detail.setAttribute('aria-hidden','true');universe.classList.remove('focused');state.focus=null;state.targetFov=76;state.auto=false;
}

function drawPortrait(c,time){
  const w=portrait.width,h=portrait.height;portraitCtx.clearRect(0,0,w,h);
  const g=portraitCtx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.45);g.addColorStop(0,`rgba(${c.color},.09)`);g.addColorStop(1,'rgba(2,4,12,0)');portraitCtx.fillStyle=g;portraitCtx.fillRect(0,0,w,h);
  const pr=seeded(c.id.split('').reduce((a,v)=>a+v.charCodeAt(0),0));for(let i=0;i<90;i++){const x=pr()*w,y=pr()*h,r=pr()*.8+.15;portraitCtx.fillStyle=`rgba(222,232,255,${.08+pr()*.23})`;portraitCtx.beginPath();portraitCtx.arc(x,y,r,0,7);portraitCtx.fill();}
  portraitCtx.strokeStyle=`rgba(${c.color},.38)`;portraitCtx.lineWidth=1;portraitCtx.shadowBlur=8;portraitCtx.shadowColor=`rgba(${c.color},.5)`;
  c.edges.forEach(([a,b])=>{const A=c.nodes[a],B=c.nodes[b];portraitCtx.beginPath();portraitCtx.moveTo(45+A[0]*(w-90),24+A[1]*(h-55));portraitCtx.lineTo(45+B[0]*(w-90),24+B[1]*(h-55));portraitCtx.stroke();});
  c.nodes.forEach((n,i)=>{const x=45+n[0]*(w-90),y=24+n[1]*(h-55),pulse=1+(Math.sin(time*.002+i)*.12);portraitCtx.shadowBlur=14;portraitCtx.fillStyle='rgba(240,246,255,.95)';portraitCtx.beginPath();portraitCtx.arc(x,y,n[2]*pulse,0,7);portraitCtx.fill();portraitCtx.fillStyle=`rgba(${c.color},.1)`;portraitCtx.beginPath();portraitCtx.arc(x,y,n[2]*6,0,7);portraitCtx.fill();});portraitCtx.shadowBlur=0;
}

function updateCamera(time){
  if(state.focus){const f=state.focus,t=clamp((time-f.start)/1800,0,1),e=ease(t);state.yaw=wrap(f.fromYaw+angleDiff(f.c.yaw,f.fromYaw)*e);state.pitch=f.fromPitch+(f.aimPitch-f.fromPitch)*e;state.fov=f.fromFov+(f.focusFov-f.fromFov)*e;drawPortrait(f.c,time);}
  else {if(state.auto&&!state.dragging&&state.ready)state.targetYaw=wrap(state.targetYaw+.007);state.yaw=wrap(state.yaw+angleDiff(state.targetYaw,state.yaw)*.075);state.pitch+=(state.targetPitch-state.pitch)*.075;state.fov+=(state.targetFov-state.fov)*.09;}
  bearing.textContent=`${String(Math.round((state.yaw+360)%360)).padStart(3,'0')}°`;
  hemisphere.textContent=state.pitch>10?'北天':state.pitch<-10?'南天':'天球赤道';
}

function render(time=0){updateCamera(time);if(time-glLastFrame>32){drawSky();glLastFrame=time;}drawCelestial(time);positionMarkers();requestAnimationFrame(render);}

illuminate.addEventListener('click',()=>{state.lit=!state.lit;universe.classList.toggle('lit',state.lit);illuminate.querySelector('.button-copy b').textContent=state.lit?'让星座隐入星海':'点亮这片星空';illuminate.querySelector('.button-copy small').textContent=state.lit?'HIDE THE CONSTELLATIONS':'REVEAL THE CONSTELLATIONS';dragHint.classList.add('used');document.querySelector('#arrival').classList.add('dismissed');});
detail.querySelector('.detail-close').addEventListener('click',closeDetail);
addEventListener('keydown',e=>e.key==='Escape'&&closeDetail());

universe.addEventListener('pointerdown',e=>{if(e.target.closest('button')||state.focus)return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});state.dragging=true;state.moved=false;state.lastX=e.clientX;state.lastY=e.clientY;state.auto=false;universe.setPointerCapture?.(e.pointerId);halo.classList.add('dragging');dragHint.classList.add('used');if(activePointers.size===2){const [a,b]=[...activePointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);pinchFov=state.targetFov;}});
universe.addEventListener('pointermove',e=>{document.body.classList.add('pointer-ready');halo.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;if(activePointers.has(e.pointerId))activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(state.dragging&&activePointers.size>=2){const [a,b]=[...activePointers.values()],distance=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y));state.targetFov=clamp(pinchFov*pinchDistance/distance,38,96);state.moved=true;}else if(state.dragging){const dx=e.clientX-state.lastX,dy=e.clientY-state.lastY;if(Math.abs(dx)+Math.abs(dy)>2)state.moved=true;state.targetYaw=wrap(state.targetYaw-dx*.17*(state.fov/75));state.targetPitch=clamp(state.targetPitch+dy*.14*(state.fov/75),-76,76);state.lastX=e.clientX;state.lastY=e.clientY;}else if(!state.focus&&e.pointerType==='mouse'){const nx=e.clientX/state.width-.5,ny=e.clientY/state.height-.5;state.targetYaw=wrap(state.targetYaw+nx*.011);state.targetPitch=clamp(state.targetPitch+ny*.004,-70,70);}});
function endDrag(e){if(e?.pointerId!=null)activePointers.delete(e.pointerId);if(activePointers.size===1){const only=[...activePointers.values()][0];state.lastX=only.x;state.lastY=only.y;pinchDistance=0;}if(activePointers.size===0){state.dragging=false;halo.classList.remove('dragging');}}
universe.addEventListener('pointerup',endDrag);universe.addEventListener('pointercancel',endDrag);
universe.addEventListener('pointerleave',e=>{if(state.dragging&&e.pointerType==='mouse')endDrag(e);});
universe.addEventListener('wheel',e=>{if(state.focus)return;e.preventDefault();state.auto=false;state.targetFov=clamp(state.targetFov+e.deltaY*.025,38,96);dragHint.classList.add('used');},{passive:false});
addEventListener('pointerover',e=>halo.classList.toggle('active',Boolean(e.target.closest('button'))));addEventListener('resize',resize);

function begin(){
  const progress=document.querySelector('#progress'),bar=document.querySelector('#progressBar'),thought=document.querySelector('#loadingThought');
  const thoughts=[[0,'宇宙不是远方，而是今晚。'],[28,'正在点亮一千年前出发的光。'],[55,'银河从天球的另一面缓缓升起。'],[78,'校准北天、南天与我们的相遇。'],[94,'请抬头。']];
  const start=performance.now();
  function step(now){const p=Math.min(100,Math.max(0,Math.floor((now-start)/34)));progress.textContent=p;bar.style.width=`${p}%`;thought.textContent=[...thoughts].reverse().find(([n])=>p>=n)[1];if(p<100)requestAnimationFrame(step);else setTimeout(()=>{document.querySelector('#loader').classList.add('done');universe.classList.add('ready');state.ready=true;document.querySelector('#arrival').classList.add('reveal');setTimeout(()=>dragHint.classList.add('show'),4400);},480);}
  requestAnimationFrame(step);
}

function loadPanorama(){
  panorama.addEventListener('load',initWebGLSky,{once:true});
  if(location.protocol!=='file:'){
    panorama.src='assets/deep-space-360-final.png';
    return;
  }
  // WebGL blocks file:// image textures in many browsers. The embedded data copy
  // keeps the downloadable version working, while the published site loads only
  // the smaller PNG and avoids downloading the same artwork twice.
  const dataScript=document.createElement('script');
  dataScript.src='assets/panorama-data.js';
  dataScript.onload=()=>{panorama.src=window.PANORAMA_DATA;};
  dataScript.onerror=()=>{panorama.src='assets/deep-space-360-final.png';};
  document.head.appendChild(dataScript);
}

loadPanorama();
resize();createMarkers();begin();requestAnimationFrame(render);
