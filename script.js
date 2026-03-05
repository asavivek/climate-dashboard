/**
 * ═══════════════════════════════════════════════════════════════
 * CLIMATEPULSE PRO v4 — script.js
 * 20 Climate Indicators · Login/Logout · AI Chatbot
 * Thermometer Cursor · Weather Slides · Games · World Map
 * Light/Dark · Particles · Fullscreen · Animated Charts
 * ═══════════════════════════════════════════════════════════════
 */

/* ═══════════════════════════════
   ALL 20 INDICATORS DEFINITION
═══════════════════════════════ */
const INDICATORS = [
  { id:'surface_temp',     name:'Surface Temperature',      icon:'🌡', cat:'cat-temp',  unit:'°C',    color:'#ff6b35', fill:68 },
  { id:'global_mean_temp', name:'Global Mean Temp',         icon:'🌐', cat:'cat-temp',  unit:'°C',    color:'#ff9500', fill:55 },
  { id:'sea_surface_temp', name:'Sea Surface Temp',         icon:'🌊', cat:'cat-temp',  unit:'°C',    color:'#ffb300', fill:72 },
  { id:'co2',              name:'Atmospheric CO₂',          icon:'💨', cat:'cat-gas',   unit:'ppm',   color:'#8b5cf6', fill:85 },
  { id:'methane',          name:'Methane (CH₄)',            icon:'🔥', cat:'cat-gas',   unit:'ppb',   color:'#a855f7', fill:78 },
  { id:'nitrous_oxide',    name:'Nitrous Oxide (N₂O)',      icon:'☁', cat:'cat-gas',   unit:'ppb',   color:'#7c3aed', fill:62 },
  { id:'sea_level',        name:'Sea Level Rise',           icon:'📏', cat:'cat-ocean', unit:'mm',    color:'#38bdf8', fill:60 },
  { id:'ocean_heat',       name:'Ocean Heat Content',       icon:'🌡', cat:'cat-ocean', unit:'ZJ',    color:'#0ea5e9', fill:75 },
  { id:'ocean_ph',         name:'Ocean pH (Acidification)', icon:'🧪', cat:'cat-ocean', unit:'pH',    color:'#06b6d4', fill:40 },
  { id:'arctic_ice',       name:'Arctic Sea Ice',           icon:'🧊', cat:'cat-ice',   unit:'M km²', color:'#a5f3fc', fill:30 },
  { id:'antarctic_ice',    name:'Antarctic Ice Mass',       icon:'🏔', cat:'cat-ice',   unit:'Gt',    color:'#67e8f9', fill:45 },
  { id:'glacier',          name:'Glacier Mass Balance',     icon:'⛰', cat:'cat-ice',   unit:'mm w.e.',color:'#7dd3fc',fill:35 },
  { id:'rainfall',         name:'Rainfall / Precipitation', icon:'🌧', cat:'cat-atm',   unit:'mm',    color:'#00e5ff', fill:58 },
  { id:'humidity',         name:'Humidity Levels',          icon:'💧', cat:'cat-atm',   unit:'%',     color:'#00d4e8', fill:65 },
  { id:'solar_radiation',  name:'Solar Radiation',          icon:'☀', cat:'cat-atm',   unit:'W/m²',  color:'#22d3ee', fill:80 },
  { id:'wind',             name:'Wind Patterns',            icon:'🌬', cat:'cat-atm',   unit:'m/s',   color:'#5eead4', fill:55 },
  { id:'snow_cover',       name:'Snow Cover Extent',        icon:'❄', cat:'cat-land',  unit:'M km²', color:'#84cc16', fill:42 },
  { id:'drought',          name:'Drought Frequency',        icon:'🏜', cat:'cat-land',  unit:'index', color:'#a3e635', fill:70 },
  { id:'extreme_weather',  name:'Extreme Weather Events',   icon:'⛈', cat:'cat-land',  unit:'events',color:'#bef264', fill:77 },
  { id:'vegetation',       name:'Vegetation / Forest Cover',icon:'🌿', cat:'cat-land',  unit:'%',     color:'#4ade80', fill:52 },
];

/* ═══════════════════════════════
   COUNTRY DATA
═══════════════════════════════ */
const COUNTRY_NAMES = {
  US:'United States',CN:'China',IN:'India',DE:'Germany',BR:'Brazil',
  AU:'Australia',GB:'United Kingdom',FR:'France',JP:'Japan',CA:'Canada',
  ZA:'South Africa',NG:'Nigeria',RU:'Russia',MX:'Mexico',AR:'Argentina'
};
const COORDS = {
  US:[37.09,-95.71],CN:[35.86,104.19],IN:[20.59,78.96],DE:[51.17,10.45],
  BR:[-14.23,-51.93],AU:[-25.27,133.77],GB:[55.38,-3.44],FR:[46.23,2.21],
  JP:[36.20,138.25],CA:[56.13,-106.35],ZA:[-30.56,22.94],NG:[9.08,8.68],
  RU:[61.52,105.32],MX:[23.63,-102.55],AR:[-38.42,-63.62]
};

/* ═══════════════════════════════
   MOCK DATA — All 20 indicators
═══════════════════════════════ */
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function genMockSeries(base, amplitude, noise, len=12) {
  return Array.from({length:len},(_,i)=>{
    const season = Math.sin((i/len)*Math.PI*2)*amplitude;
    const n = (Math.random()-.5)*noise;
    return parseFloat((base+season+n).toFixed(2));
  });
}

function genTrend(base, yearlyChange, noise, years=10) {
  return Array.from({length:years},(_,i)=>parseFloat((base+i*yearlyChange+(Math.random()-.5)*noise).toFixed(2)));
}

const COUNTRY_OFFSETS = {
  US:0, CN:5, IN:14, DE:-4, BR:12, AU:8, GB:-6, FR:-2, JP:2, CA:-10, ZA:7, NG:16, RU:-14, MX:6, AR:4
};

function makeMock(id, country) {
  const off = COUNTRY_OFFSETS[country]||0;
  const yr10 = Array.from({length:10},(_,i)=>String(2014+i));
  switch(id) {
    case 'surface_temp':     return [MONTHS,genMockSeries(10+off,14,2)];
    case 'global_mean_temp': return [MONTHS,genMockSeries(14.8+off*.05,1.2,.3)];
    case 'sea_surface_temp': return [MONTHS,genMockSeries(16+off*.3,8,1.5)];
    case 'co2':              return [yr10, genTrend(395+off*.1,2.5,.8)];
    case 'methane':          return [yr10, genTrend(1800+off,8,5)];
    case 'nitrous_oxide':    return [yr10, genTrend(325+off*.2,.9,.4)];
    case 'sea_level':        return [yr10, genTrend(-20+off*.1,3.6,.8)];
    case 'ocean_heat':       return [yr10, genTrend(100+off*.5,15,5)];
    case 'ocean_ph':         return [yr10, genTrend(8.12,-0.02,.005)];
    case 'arctic_ice':       return [MONTHS,genMockSeries(8-off*.1,5,1).map(v=>Math.max(1,v))];
    case 'antarctic_ice':    return [yr10, genTrend(-100-off*2,-30,20)];
    case 'glacier':          return [yr10, genTrend(-200-off*3,-25,15)];
    case 'rainfall':         return [MONTHS,genMockSeries(60+off*.5,50,20).map(v=>Math.max(0,v))];
    case 'humidity':         return [MONTHS,genMockSeries(55+off*.3,15,5)];
    case 'solar_radiation':  return [MONTHS,genMockSeries(180,90,15)];
    case 'wind':             return [MONTHS,genMockSeries(5+off*.05,3,1)];
    case 'snow_cover':       return [MONTHS,genMockSeries(30-off*.5,25,5).map(v=>Math.max(0,v))];
    case 'drought':          return [yr10, genTrend(2+off*.05,.15,.1)];
    case 'extreme_weather':  return [yr10, genTrend(12+off*.1,.8,.5)];
    case 'vegetation':       return [MONTHS,genMockSeries(55-off*.2,20,5)];
    default:                 return [MONTHS,genMockSeries(20+off,10,3)];
  }
}

/* ═══════════════════════════════
   STATE
═══════════════════════════════ */
let myChart=null, chartType='line', lastData=null;
let isDark=true, leafMap=null, markers={};
let slideIdx=0, slideTimer=null;
let chatOpen=false;
let qTimer=null, qIdx=0, qScore=0, qPool=[];
let sortRound=0, sortScore=0, sortAnswer=[], sortPlaced=[];
let draggedChip=null;
let currentUser=null;
const BACKEND='http://localhost:3000';
const USE_MOCK=true;

/* ═══════════════════════════════
   THERMOMETER CURSOR
═══════════════════════════════ */
const thermoEl = document.getElementById('thermo-cursor');
const ringEl   = document.getElementById('cursorRing');
let mx=0, my=0, tx=0, ty=0;

document.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  thermoEl.style.left = mx+'px';
  thermoEl.style.top  = my+'px';
  // Smooth ring
  setTimeout(()=>{
    ringEl.style.left = mx+'px';
    ringEl.style.top  = my+'px';
  }, 90);
});

document.addEventListener('mousedown',()=>{
  thermoEl.style.transform='translate(-6px,-6px) scale(.82)';
  ringEl.style.transform='translate(-50%,-50%) scale(1.6)';
  ringEl.style.borderColor='rgba(255,107,53,.8)';
});
document.addEventListener('mouseup',()=>{
  thermoEl.style.transform='';
  ringEl.style.transform='translate(-50%,-50%) scale(1)';
  ringEl.style.borderColor='rgba(0,229,255,.5)';
});

// Mercury level animation — rises on hovering hot elements
document.addEventListener('mouseover', e=>{
  const hot = e.target.closest('.ind-tile,.fetch-btn,.hbtn,.chat-fab');
  const mercury = document.getElementById('mercuryBar');
  if(mercury) mercury.style.opacity = hot ? '1':'0.7';
});

/* ═══════════════════════════════
   WEATHER SLIDES
═══════════════════════════════ */
function buildRain(){
  const rw=document.getElementById('rainWrap');
  if(!rw||rw.children.length>0) return;
  for(let i=0;i<70;i++){
    const d=document.createElement('div');
    d.className='rdrop';
    const h=Math.random()*45+8;
    d.style.cssText=`left:${Math.random()*100}%;height:${h}px;animation-duration:${.5+Math.random()*.9}s;animation-delay:${Math.random()*2.5}s`;
    rw.appendChild(d);
  }
}
function goSlide(i){
  document.querySelectorAll('.wslide').forEach((s,j)=>s.classList.toggle('active',j===i));
  document.querySelectorAll('.sdot').forEach((d,j)=>d.classList.toggle('active',j===i));
  slideIdx=i;
}
function startSlides(){
  buildRain();
  slideTimer=setInterval(()=>goSlide((slideIdx+1)%4), 5500);
}

/* ═══════════════════════════════
   LOADING SCREEN
═══════════════════════════════ */
const BOOT=['Initializing systems...','Connecting to 20 climate APIs...','Loading satellite imagery...','Calibrating ocean sensors...','Initializing AI assistant...','Rendering Earth models...','Ready! 🌍'];
window.addEventListener('load',()=>{
  const bar=document.getElementById('lsBar');
  const st=document.getElementById('lsStatus');
  let p=0,mi=0;
  const t=setInterval(()=>{
    p+=15; if(p>100)p=100;
    bar.style.width=p+'%';
    if(mi<BOOT.length) st.textContent=BOOT[mi++];
    if(p>=100){
      clearInterval(t);
      setTimeout(()=>{
        document.getElementById('loadingScreen').classList.add('out');
        setTimeout(()=>{
          document.getElementById('loadingScreen').style.display='none';
          const app=document.getElementById('app');
          app.classList.remove('invis');
          app.classList.add('vis');
          initParticles();
          initMap();
          startSlides();
          buildIndicatorGrid();
          restoreUser();
        },800);
      },450);
    }
  },300);
});

/* ═══════════════════════════════
   PARTICLES
═══════════════════════════════ */
function initParticles(){
  if(typeof particlesJS==='undefined') return;
  const c=isDark?'#00e5ff':'#0055cc';
  particlesJS('particles-js',{
    particles:{
      number:{value:55,density:{enable:true,value_area:950}},
      color:{value:c},shape:{type:'circle'},
      opacity:{value:.18,random:true,anim:{enable:true,speed:.5,opacity_min:.04}},
      size:{value:2.2,random:true},
      line_linked:{enable:true,distance:140,color:c,opacity:.07,width:1},
      move:{enable:true,speed:.65,direction:'none',random:true,out_mode:'out'}
    },
    interactivity:{
      detect_on:'canvas',
      events:{onhover:{enable:true,mode:'grab'},onclick:{enable:true,mode:'push'}},
      modes:{grab:{distance:170,line_linked:{opacity:.3}},push:{particles_nb:3}}
    },retina_detect:true
  });
}

/* ═══════════════════════════════
   BUILD 20 INDICATOR TILES
═══════════════════════════════ */
function buildIndicatorGrid(){
  const grid=document.getElementById('indGrid');
  INDICATORS.forEach(ind=>{
    const tile=document.createElement('div');
    tile.className=`ind-tile glass hover-lift ${ind.cat}`;
    tile.id=`tile-${ind.id}`;
    tile.onclick=()=>selectIndicator(ind.id);
    tile.innerHTML=`
      <div class="tile-icon">${ind.icon}</div>
      <div class="tile-name">${ind.name}</div>
      <div class="tile-val" id="tv-${ind.id}">— ${ind.unit}</div>
      <div class="tile-unit">Click to explore</div>
      <div class="tile-bar"><div class="tile-fill" style="width:${ind.fill}%;background:${ind.color}10;border:none;"></div></div>
    `;
    // Colored left border per category
    const colors={
      'cat-temp':'#ff6b35','cat-gas':'#8b5cf6',
      'cat-ocean':'#38bdf8','cat-ice':'#a5f3fc',
      'cat-atm':'#00e5ff','cat-land':'#84cc16'
    };
    tile.style.borderLeft=`3px solid ${colors[ind.cat]||'#00e5ff'}`;
    tile.style.borderTop='1px solid var(--bdr)';
    tile.style.borderRight='1px solid var(--bdr)';
    tile.style.borderBottom='1px solid var(--bdr)';
    grid.appendChild(tile);
  });
}

function selectIndicator(id){
  document.querySelectorAll('.ind-tile').forEach(t=>t.classList.remove('selected'));
  const tile=document.getElementById(`tile-${id}`);
  if(tile) tile.classList.add('selected');
  const sel=document.getElementById('indicatorSelect');
  if(sel){
    for(const opt of sel.options){ if(opt.value===id){ sel.value=id; break; }}
  }
  document.querySelector('.controls').scrollIntoView({behavior:'smooth',block:'center'});
}

/* ═══════════════════════════════
   THEME
═══════════════════════════════ */
function toggleTheme(){
  isDark=!isDark;
  document.documentElement.setAttribute('data-theme',isDark?'dark':'light');
  document.getElementById('themeTog').textContent=isDark?'🌙':'☀️';
  if(lastData) renderChart(lastData.data,lastData.country,lastData.indicator);
}

/* ═══════════════════════════════
   FULLSCREEN
═══════════════════════════════ */
function toggleFS(){
  if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
  else document.exitFullscreen().catch(()=>{});
}

/* ═══════════════════════════════
   LOGIN / REGISTER / LOGOUT
═══════════════════════════════ */
function openLogin(){ document.getElementById('loginModal').classList.remove('hidden'); }
function closeLogin(){ document.getElementById('loginModal').classList.add('hidden'); setAMsg('',''); }
function switchTab(t){
  document.getElementById('loginForm').classList.toggle('hidden',t!=='login');
  document.getElementById('regForm').classList.toggle('hidden',t!=='register');
  document.getElementById('tLogin').classList.toggle('active',t==='login');
  document.getElementById('tReg').classList.toggle('active',t==='register');
  setAMsg('','');
}
function doLogin(){
  const em=document.getElementById('lEmail').value.trim();
  const pw=document.getElementById('lPass').value;
  if(!em||!pw){ setAMsg('Please fill in all fields.','err'); return; }
  const users=JSON.parse(localStorage.getItem('cp_users')||'[]');
  const found=users.find(u=>u.email===em&&u.pass===pw)
    ||(em==='demo@climate.com'&&pw==='climate123'?{email:em,name:'Demo User',pass:pw}:null);
  if(!found){ setAMsg('Invalid email or password.','err'); return; }
  currentUser=found;
  if(document.getElementById('remMe').checked) localStorage.setItem('cp_sess',JSON.stringify(found));
  setAMsg(`✓ Welcome, ${found.name||found.email}!`,'ok');
  setTimeout(()=>{ closeLogin(); renderUserUI(); },900);
}
function doRegister(){
  const nm=document.getElementById('rName').value.trim();
  const em=document.getElementById('rEmail').value.trim();
  const pw=document.getElementById('rPass').value;
  if(!nm||!em||!pw){ setAMsg('Please fill in all fields.','err'); return; }
  if(pw.length<6){ setAMsg('Password min 6 characters.','err'); return; }
  const users=JSON.parse(localStorage.getItem('cp_users')||'[]');
  if(users.find(u=>u.email===em)){ setAMsg('Email already registered.','err'); return; }
  users.push({name:nm,email:em,pass:pw});
  localStorage.setItem('cp_users',JSON.stringify(users));
  setAMsg('Account created! Sign in now ✅','ok');
  setTimeout(()=>switchTab('login'),1200);
}
function doLogout(){ currentUser=null; localStorage.removeItem('cp_sess'); renderUserUI(); }
function restoreUser(){
  const s=localStorage.getItem('cp_sess');
  if(s) try{ currentUser=JSON.parse(s); renderUserUI(); }catch(e){}
}
function renderUserUI(){
  const z=document.getElementById('userZone');
  z.innerHTML=currentUser
    ?`<div class="user-chip">👤 ${currentUser.name||currentUser.email}</div><button class="logout-btn" onclick="doLogout()">Sign Out</button>`
    :`<button class="hnav-btn signin-btn" onclick="openLogin()">👤 Sign In</button>`;
}
function setAMsg(t,c){
  const el=document.getElementById('authMsg');
  el.textContent=t; el.className='auth-msg'+(c?' '+c:'');
}

/* ═══════════════════════════════
   AI CHATBOT
═══════════════════════════════ */
const KB={
  'surface temperature':'🌡 Surface Temperature is Earth\'s average land+ocean surface temp. It has risen ~1.2°C since pre-industrial times. Each decade is warmer than the last.',
  'global mean':'🌐 Global Mean Temperature averages all surface readings worldwide. Scientists use it as the primary indicator of climate change progress.',
  'sea surface':'🌊 Sea Surface Temperature (SST) affects storm intensity, coral bleaching, and marine ecosystems. The oceans have absorbed 90% of warming since 1970.',
  'co2':'💨 CO₂ has risen from ~280ppm (pre-industrial) to over 420ppm today — the highest in 3 million years. It stays in the atmosphere for centuries.',
  'methane':'🔥 Methane (CH₄) is 80x more potent than CO₂ over 20 years. Main sources: livestock, wetlands, fossil fuel extraction. Levels are now ~2.6x pre-industrial.',
  'nitrous oxide':'☁ Nitrous Oxide (N₂O) is 270x more potent than CO₂ over 100 years. Primary source: agricultural nitrogen fertilizers.',
  'sea level':'📏 Sea levels are rising ~3.6mm/year due to melting ice and thermal expansion. By 2100, could rise 0.3–1m or more under high emissions scenarios.',
  'ocean heat':'🌡 Ocean Heat Content measures energy stored in the oceans. In 2023 it hit an all-time record — the oceans absorbed more heat than ever measured.',
  'ocean ph':'🧪 Ocean pH has dropped from 8.2 to 8.1 since industrialization — a 26% increase in acidity. This threatens shellfish, coral reefs, and marine food chains.',
  'arctic':'🧊 Arctic sea ice has declined ~13% per decade since 1979. Summer Arctic could be nearly ice-free before 2050.',
  'antarctic':'🏔 Antarctic ice mass is losing ~150 Gt/year. The West Antarctic Ice Sheet is particularly vulnerable to collapse.',
  'glacier':'⛰ Over 99% of the world\'s glaciers are shrinking. They provide freshwater to ~2 billion people — their loss threatens drinking water globally.',
  'rainfall':'🌧 Climate change intensifies the water cycle — wet regions get wetter, dry regions get drier. Extreme precipitation events have increased by 7% per °C of warming.',
  'humidity':'💧 Warmer air holds more moisture (~7% per °C). This intensifies storms and heat stress on humans and ecosystems.',
  'solar':'☀ Solar radiation has been stable or slightly declining since the 1980s — ruling out the Sun as the main cause of current warming.',
  'wind':'🌬 Climate change is shifting jet streams and wind patterns, affecting storm tracks, monsoons, and weather systems worldwide.',
  'snow cover':'❄ Northern Hemisphere snow cover has declined ~5M km² since the 1970s, exposing darker ground that absorbs more heat (albedo feedback).',
  'drought':'🏜 Drought frequency has increased 29% since 2000. Climate change extends droughts and makes them more severe globally.',
  'extreme weather':'⛈ Extreme weather events have increased 5× since 1970, costing $3.6 trillion in damages. Heatwaves, floods and storms are all intensifying.',
  'vegetation':'🌿 Deforestation removes ~4.7M hectares annually. Forests absorb ~2.6 Gt CO₂/year — protecting them is critical for climate goals.',
  'worst emitter':'📊 China emits ~12Gt CO₂/year (30% of global), USA ~5Gt (13%), India ~3.5Gt (9%). But per-capita: Qatar, Kuwait, Australia top the list.',
  'paris':'🤝 Paris Agreement (2015): 196 countries pledged to limit warming to 1.5–2°C. Current pledges put us on track for ~2.5°C.',
  'map':'🗺 The interactive map has glowing markers for all 15 countries. Click any marker to auto-select that country — then choose an indicator and fetch data!',
  'chart':'📊 After selecting a country and indicator, click RUN QUERY. Toggle between Line, Bar, and Radar chart types using the buttons above the visualization.',
  'indicator':'📋 We have 20 indicators across 6 categories: Temperature, Greenhouse Gases, Ocean & Ice, Atmosphere, and Land & Extremes. Click any tile to explore!',
  'hello':'👋 Hello! I\'m ClimateAI. I know about all 20 climate indicators. Ask me about CO₂, sea level, methane, glacier loss, or how to navigate the dashboard!',
};

function toggleChat(){
  chatOpen=!chatOpen;
  document.getElementById('chatPanel').classList.toggle('hidden',!chatOpen);
  document.getElementById('fabBadge').style.display=chatOpen?'none':'flex';
}
function chipAsk(btn){ document.getElementById('chatIn').value=btn.textContent; sendMsg(); }
function sendMsg(){
  const inp=document.getElementById('chatIn');
  const txt=inp.value.trim(); if(!txt) return;
  inp.value='';
  addBubble(txt,'user');
  const thinking=addBubble('Thinking...','bot');
  setTimeout(()=>{ thinking.remove(); addBubble(getReply(txt),'bot'); },600+Math.random()*500);
}
function addBubble(txt,role){
  const box=document.getElementById('chatBody');
  const d=document.createElement('div'); d.className=`cmsg ${role}`;
  d.innerHTML=`<div class="cbubble">${txt}</div>`;
  box.appendChild(d); box.scrollTop=box.scrollHeight; return d;
}
function getReply(msg){
  const q=msg.toLowerCase();
  for(const[k,a] of Object.entries(KB)) if(q.includes(k)) return a;
  for(const[code,name] of Object.entries(COUNTRY_NAMES)){
    if(q.includes(name.toLowerCase())||q.includes(code.toLowerCase())){
      const mock=makeMock('surface_temp',code);
      const avg=(mock[1].reduce((a,b)=>a+b,0)/mock[1].length).toFixed(1);
      return `🌍 ${name}: Avg surface temp ~${avg}°C. Select it on the map to explore all 20 climate indicators with full charts!`;
    }
  }
  const ind=INDICATORS.find(i=>q.includes(i.name.toLowerCase())||q.includes(i.id));
  if(ind) return `${ind.icon} ${ind.name}: Select this indicator from the dropdown or click its tile on the dashboard. Current unit: ${ind.unit}. Click RUN QUERY to see the full chart!`;
  return "🤔 I know about all 20 climate indicators! Try asking: 'What is methane?', 'Arctic sea ice?', 'Ocean pH?', 'How to use the map?', or 'Who emits the most CO₂?'";
}

/* ═══════════════════════════════
   WORLD MAP
═══════════════════════════════ */
function initMap(){
  if(typeof L==='undefined') return;
  leafMap=L.map('worldMap',{center:[20,0],zoom:2,zoomControl:true,attributionControl:false,scrollWheelZoom:false});
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{maxZoom:10}).addTo(leafMap);
  Object.entries(COORDS).forEach(([code,[lat,lon]])=>{
    const m=L.circleMarker([lat,lon],{radius:8,fillColor:'#00e5ff',color:'#00ffb3',weight:2,opacity:.9,fillOpacity:.55})
      .bindTooltip(`<b>${COUNTRY_NAMES[code]}</b><br/><small>Click to explore 20 indicators</small>`,{direction:'top'})
      .addTo(leafMap);
    m.on('click',()=>{ selectFromMap(code); });
    m.on('mouseover',()=>m.setStyle({radius:12,fillOpacity:.95}));
    m.on('mouseout', ()=>m.setStyle({radius:8, fillOpacity:.55}));
    markers[code]=m;
  });
}
function selectFromMap(code){
  document.getElementById('countrySelect').value=code;
  highlightMarker(code);
  document.querySelector('.controls').scrollIntoView({behavior:'smooth',block:'center'});
}
function highlightMarker(code){
  Object.entries(markers).forEach(([c,m])=>{
    m.setStyle(c===code
      ?{fillColor:'#f59e0b',color:'#ff6b35',radius:13,fillOpacity:1}
      :{fillColor:'#00e5ff',color:'#00ffb3',radius:8, fillOpacity:.55});
  });
}
function onCountry(){
  const c=document.getElementById('countrySelect').value;
  if(c) highlightMarker(c);
}

/* ═══════════════════════════════
   FETCH DATA
═══════════════════════════════ */
async function fetchData(){
  const country=document.getElementById('countrySelect').value;
  const indicator=document.getElementById('indicatorSelect').value;
  if(!country||!indicator){ setStatus('⚠ Please select a country and an indicator.','err'); return; }

  const btn=document.getElementById('fetchBtn');
  btn.classList.add('busy');
  document.getElementById('btnTxt').textContent='LOADING...';
  clearStatus(); hideResults(); showLoader();

  try {
    let labels,values;
    if(USE_MOCK){
      await sleep(900);
      [labels,values]=makeMock(indicator,country);
    } else {
      const r=await fetch(`${BACKEND}/climate/${country}/${indicator}`);
      if(!r.ok) throw new Error(`Server ${r.status}`);
      const j=await r.json(); labels=j.labels; values=j.values;
    }
    const data={labels,values};
    const ind=INDICATORS.find(i=>i.id===indicator);
    renderChart(data,country,indicator,ind);
    updateStats(country,indicator,values,ind);
    updateTileValue(indicator,values,ind);
    showResults();
    setStatus(`✓ ${values.length} data points loaded for ${COUNTRY_NAMES[country]} — ${ind?.name||indicator}`,'ok');
  } catch(e){
    setStatus(`✗ ${e.message}`,'err');
  } finally {
    btn.classList.remove('busy');
    document.getElementById('btnTxt').textContent='RUN QUERY';
    hideLoader();
  }
}

function updateTileValue(id,values,ind){
  const el=document.getElementById(`tv-${id}`);
  if(!el||!ind) return;
  const avg=(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2);
  el.textContent=`${avg} ${ind.unit}`;
}

/* ═══════════════════════════════
   CHART
═══════════════════════════════ */
function renderChart(data,country,indicator,ind){
  const ctx=document.getElementById('mainChart').getContext('2d');
  const dk=isDark;
  const color=ind?.color||'#00e5ff';
  document.getElementById('chartTitle').textContent=`${COUNTRY_NAMES[country]} — ${ind?.name||indicator}`;
  lastData={data,country,indicator,ind};
  if(myChart){myChart.destroy();myChart=null;}

  const grad=ctx.createLinearGradient(0,0,0,400);
  grad.addColorStop(0,color+'55');
  grad.addColorStop(1,color+'04');

  const gc=dk?'rgba(0,200,255,0.06)':'rgba(0,40,120,0.05)';
  const tc=dk?'#5a8fac':'#2a4a6a';

  myChart=new Chart(ctx,{
    type:chartType==='radar'?'radar':chartType,
    data:{
      labels:data.labels,
      datasets:[{
        label:ind?.name||indicator,
        data:data.values,
        borderColor:color,
        backgroundColor:chartType==='bar'?color+'99':grad,
        pointBackgroundColor:color,
        pointBorderColor:dk?'#020912':'#e8f2ff',
        pointRadius:chartType==='line'?5:0,
        pointHoverRadius:9,
        borderWidth:chartType==='bar'?0:2.5,
        fill:chartType==='line',
        tension:.42,
        borderRadius:chartType==='bar'?6:0,
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      animation:{duration:1100,easing:'easeInOutQuart',delay:c=>c.dataIndex*55},
      plugins:{
        legend:{labels:{color:tc,font:{family:"'Rajdhani'",size:13,weight:'600'},boxWidth:14}},
        tooltip:{
          backgroundColor:dk?'#050f1e':'#fff',
          borderColor:color,borderWidth:1,
          titleColor:color,bodyColor:dk?'#c8e8ff':'#030f1e',
          titleFont:{family:"'Orbitron'",size:12,weight:'700'},
          bodyFont:{family:"'Exo 2'",size:13},
          padding:14,cornerRadius:10,
          callbacks:{label:c=>` ${c.parsed.y} ${ind?.unit||''}`}
        }
      },
      scales:chartType==='radar'?{
        r:{grid:{color:gc},pointLabels:{color:tc,font:{family:"'Rajdhani'",size:11}},
           ticks:{color:tc,backdropColor:'transparent'}}
      }:{
        x:{grid:{color:gc,drawBorder:false},ticks:{color:tc,font:{family:"'Rajdhani'",size:12},maxTicksLimit:13}},
        y:{grid:{color:gc,drawBorder:false},ticks:{color:tc,font:{family:"'Rajdhani'",size:12},callback:v=>`${v} ${ind?.unit||''}`}}
      }
    }
  });
}
function switchChart(t){
  chartType=t;
  document.querySelectorAll('.ctbtn').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
  if(lastData) renderChart(lastData.data,lastData.country,lastData.indicator,lastData.ind);
}

/* ═══════════════════════════════
   STATS
═══════════════════════════════ */
function updateStats(country,indicator,values,ind){
  const avg=(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2);
  const u=ind?.unit||'';
  const pills=[
    {i:'🌍',l:'COUNTRY',v:COUNTRY_NAMES[country]},
    {i:'📊',l:'INDICATOR',v:ind?.name||indicator},
    {i:'🔢',l:'DATA POINTS',v:values.length},
    {i:'📈',l:'AVERAGE',v:`${avg} ${u}`},
    {i:'🔺',l:'PEAK',v:`${Math.max(...values).toFixed(2)} ${u}`},
    {i:'🔻',l:'LOWEST',v:`${Math.min(...values).toFixed(2)} ${u}`},
    {i:'📉',l:'RANGE',v:`${(Math.max(...values)-Math.min(...values)).toFixed(2)} ${u}`},
  ];
  const row=document.getElementById('statsRow');
  row.innerHTML=pills.map(p=>`
    <div class="stat-pill glass">
      <span class="spi">${p.i}</span>
      <div><div class="spl">${p.l}</div><div class="spv">${p.v}</div></div>
    </div>`).join('');
}

/* ═══════════════════════════════
   GAMES
═══════════════════════════════ */
function showGames(){ document.getElementById('gamesModal').classList.remove('hidden'); }
function closeGames(){ document.getElementById('gamesModal').classList.add('hidden'); stopQ(); }
function switchGame(g){
  document.getElementById('gameQuiz').classList.toggle('hidden',g!=='quiz');
  document.getElementById('gameSort').classList.toggle('hidden',g!=='sort');
  document.querySelectorAll('.gtab').forEach((b,i)=>b.classList.toggle('active',(i===0&&g==='quiz')||(i===1&&g==='sort')));
  if(g==='sort') initSort();
}

/* Quiz */
const QQ=[
  {q:'Which greenhouse gas is 80× more potent than CO₂ over 20 years?',a:'Methane (CH₄)',o:['CO₂','Methane (CH₄)','Nitrous Oxide','Ozone']},
  {q:'What is the current atmospheric CO₂ concentration?',a:'~420 ppm',o:['~280 ppm','~350 ppm','~420 ppm','~500 ppm']},
  {q:'Arctic sea ice is declining at approximately:',a:'~13% per decade',o:['~2% per decade','~13% per decade','~30% per decade','~50% per decade']},
  {q:'Ocean acidification is measured using which scale?',a:'pH',o:['Richter','pH','Beaufort','Saffir-Simpson']},
  {q:'Which country emits the most total CO₂?',a:'China',o:['USA','India','China','Russia']},
  {q:'Sea levels are rising approximately how much per year?',a:'~3.6 mm/year',o:['~0.5 mm/year','~3.6 mm/year','~10 mm/year','~25 mm/year']},
  {q:'The Paris Agreement aims to limit warming to:',a:'1.5–2°C above pre-industrial',o:['0.5–1°C','1.5–2°C above pre-industrial','3–4°C','5°C']},
  {q:'Which indicator would best show the water cycle intensifying?',a:'Rainfall / Precipitation',o:['Solar Radiation','Wind Patterns','Rainfall / Precipitation','Snow Cover']},
  {q:'Ocean Heat Content records were broken in:',a:'2023',o:['2010','2015','2020','2023']},
  {q:'What percentage of current warming is caused by human activity?',a:'Over 95%',o:['About 50%','About 75%','Over 95%','About 30%']},
  {q:'Glacier mass balance measures:',a:'Net gain/loss of glacier ice',o:['Mountain height','Net gain/loss of glacier ice','Water temperature','Snow density']},
  {q:'Which region gets the most monthly rainfall on average?',a:'Tropical regions near the equator',o:['Arctic','Sahara','Tropical regions near the equator','Central Asia']},
  {q:'Extreme weather events have increased roughly how much since 1970?',a:'5×',o:['1.5×','5×','10×','20×']},
  {q:'Nitrous Oxide primarily comes from:',a:'Agricultural fertilizers',o:['Cars','Agricultural fertilizers','Deforestation','Ocean evaporation']},
  {q:'Snow cover decline causes warming because:',a:'Darker ground absorbs more heat',o:['Ice melts faster','Darker ground absorbs more heat','Less water evaporates','More clouds form']},
];
let qTimerCount=0;
function startQuiz(){
  qPool=[...QQ].sort(()=>Math.random()-.5).slice(0,10);
  qIdx=0;qScore=0;
  document.getElementById('qStart').style.display='none';
  document.getElementById('qFb').className='quiz-fb';
  document.getElementById('qFb').textContent='';
  nextQ();
}
function nextQ(){
  if(qIdx>=qPool.length){endQuiz();return;}
  stopQ();
  const q=qPool[qIdx];
  document.getElementById('qNum').textContent=qIdx+1;
  document.getElementById('qScore').textContent=qScore;
  document.getElementById('qQ').textContent=q.q;
  const opts=document.getElementById('qOpts'); opts.innerHTML='';
  q.o.sort(()=>Math.random()-.5).forEach(o=>{
    const b=document.createElement('button');
    b.className='qopt';b.textContent=o;
    b.onclick=()=>ansQ(o,q.a);
    opts.appendChild(b);
  });
  qTimerCount=18;
  document.getElementById('qTime').textContent=qTimerCount;
  qTimer=setInterval(()=>{
    qTimerCount--;
    document.getElementById('qTime').textContent=qTimerCount;
    if(qTimerCount<=0){stopQ();autoFail();}
  },1000);
}
function ansQ(chosen,correct){
  stopQ();
  document.querySelectorAll('.qopt').forEach(b=>{
    b.disabled=true;
    if(b.textContent===correct) b.classList.add('correct');
    else if(b.textContent===chosen) b.classList.add('wrong');
  });
  const fb=document.getElementById('qFb');
  if(chosen===correct){qScore+=10;fb.textContent='✅ Correct! +10';fb.className='quiz-fb ok';}
  else{fb.textContent=`❌ Answer: ${correct}`;fb.className='quiz-fb bad';}
  qIdx++;
  setTimeout(nextQ,2200);
}
function autoFail(){
  const q=qPool[qIdx];
  document.querySelectorAll('.qopt').forEach(b=>{b.disabled=true;if(b.textContent===q.a)b.classList.add('correct');});
  const fb=document.getElementById('qFb');
  fb.textContent=`⏰ Time's up! Answer: ${q.a}`;fb.className='quiz-fb bad';
  qIdx++;setTimeout(nextQ,2200);
}
function endQuiz(){
  document.getElementById('qQ').textContent=`🎉 Quiz Complete! Score: ${qScore}/${qPool.length*10}`;
  document.getElementById('qOpts').innerHTML='';
  const fb=document.getElementById('qFb');
  fb.textContent=qScore>=80?'🏆 Climate Expert!':qScore>=50?'👍 Good effort!':'🌱 Keep studying!';
  fb.className='quiz-fb ok';
  document.getElementById('qStart').style.display='block';
  document.getElementById('qStart').textContent='▶ Play Again';
}
function stopQ(){if(qTimer){clearInterval(qTimer);qTimer=null;}}

/* Sort Game */
const CITIES=[
  {n:'Yakutsk 🇷🇺',t:-10},{n:'Moscow 🇷🇺',t:-1},{n:'Toronto 🇨🇦',t:7},
  {n:'Berlin 🇩🇪',t:10},{n:'London 🇬🇧',t:12},{n:'Paris 🇫🇷',t:13},
  {n:'New York 🇺🇸',t:14},{n:'Beijing 🇨🇳',t:14},{n:'Tokyo 🇯🇵',t:15},
  {n:'Sydney 🇦🇺',t:18},{n:'LA 🇺🇸',t:18},{n:'Rio 🇧🇷',t:24},
  {n:'Lagos 🇳🇬',t:27},{n:'Mumbai 🇮🇳',t:28},{n:'Bangkok 🇹🇭',t:30}
];
function initSort(){sortRound=0;sortScore=0;document.getElementById('sScore').textContent=0;startSort();}
function startSort(){
  sortRound++;document.getElementById('sRound').textContent=sortRound;
  document.getElementById('sResult').textContent='';
  const pool=[...CITIES].sort(()=>Math.random()-.5).slice(0,4);
  sortAnswer=[...pool].sort((a,b)=>a.t-b.t);
  sortPlaced=Array(4).fill(null);
  const cc=document.getElementById('sortChips');cc.innerHTML='';
  pool.sort(()=>Math.random()-.5).forEach((c,i)=>{
    const d=document.createElement('div');d.className='city-chip';d.textContent=c.n;
    d.draggable=true;d.dataset.idx=i;
    d.addEventListener('dragstart',()=>{draggedChip=c;d.classList.add('dragging');});
    d.addEventListener('dragend',()=>d.classList.remove('dragging'));
    cc.appendChild(d);
  });
  const ss=document.getElementById('sortSlots');ss.innerHTML='';
  for(let i=0;i<4;i++){
    const s=document.createElement('div');s.className='sslot';
    s.textContent=i===0?'❄ #1':i===3?'🔥 #4':`#${i+1}`;
    s.addEventListener('dragover',e=>{e.preventDefault();s.classList.add('over');});
    s.addEventListener('dragleave',()=>s.classList.remove('over'));
    s.addEventListener('drop',e=>{e.preventDefault();s.classList.remove('over');dropSlot(i,s);});
    ss.appendChild(s);
  }
}
function dropSlot(i,el){
  if(!draggedChip) return;
  sortPlaced[i]=draggedChip;
  el.textContent=draggedChip.n;el.classList.add('filled');
  if(sortPlaced.every(p=>p!==null)) checkSort();
}
function checkSort(){
  const ok=sortPlaced.every((c,i)=>c?.n===sortAnswer[i]?.n);
  const sr=document.getElementById('sResult');
  if(ok){sortScore+=20;document.getElementById('sScore').textContent=sortScore;sr.textContent='🎉 Perfect! +20pts';}
  else{sr.textContent='❌ Wrong! '+sortAnswer.map(c=>c.n).join(' → ');}
  setTimeout(startSort,2800);
}

/* ═══════════════════════════════
   UI HELPERS
═══════════════════════════════ */
function showLoader(){document.getElementById('dataLoader').classList.remove('hidden');}
function hideLoader(){document.getElementById('dataLoader').classList.add('hidden');}
function showResults(){const s=document.getElementById('results');s.classList.remove('hidden');s.classList.add('show');setTimeout(()=>s.scrollIntoView({behavior:'smooth',block:'start'}),120);}
function hideResults(){document.getElementById('results').classList.add('hidden');}
function setStatus(msg,t){const el=document.getElementById('statusBar');el.className=`status-bar ${t}`;el.innerHTML=`<div class="sinn">${msg}</div>`;}
function clearStatus(){const el=document.getElementById('statusBar');el.className='status-bar hidden';el.innerHTML='';}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}

document.addEventListener('keydown',e=>{
  if(e.key==='Enter') fetchData();
  if(e.key==='Escape'){closeLogin();closeGames();}
  if(e.key==='F11'){e.preventDefault();toggleFS();}
});
