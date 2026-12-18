const $=selector=>document.querySelector(selector);
const dialog=$('dialog');
let step;
function swipe(target,move){
  let start;
  target.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  target.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
    start=null;
  });
}
for(const project of document.querySelectorAll('.project')){
  const shots=[...project.querySelectorAll('.shot')];
  const buttons=[...project.querySelectorAll('.choices button')];
  let current=0;
  function select(index){
    current=(index+shots.length)%shots.length;
    const shot=shots[current],image=shot.querySelector('img');
    shots.forEach((el,i)=>el.hidden=i!==current);
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===current)));
    project.querySelector('.caption').textContent=shot.dataset.caption;
    if(dialog.open){
      $('dialog img').src=image.src;
      $('dialog img').alt=image.alt;
      $('dialog span').textContent=image.alt;
    }
  }
  const move=delta=>select(current+delta);
  buttons.forEach((el,i)=>el.onclick=()=>select(i));
  shots.forEach((el,i)=>el.onclick=e=>{
    if(!dialog.showModal||e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    step=move;
    dialog.showModal();
    select(i);
    dialog.onclose=()=>shots[current].focus({preventScroll:true});
  });
  swipe(project.querySelector('.screen'),move);
  project.querySelector('.strip').classList.add('ready');
}
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft')step(-1);
  if(e.key==='ArrowRight')step(1);
};
swipe(dialog,delta=>step(delta));
$('#copy').hidden=false;
let copyTimer;
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#email').textContent);$('#copy-status').textContent='Email copied'}
  catch{$('#copy-status').textContent='Select the address to copy it.'}
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>$('#copy-status').textContent='',2400);
};
const lines=$('.sculpture svg');
for(let i=0;i<34;i++){
  const el=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
  el.setAttribute('rx',155-i*1.4);
  el.setAttribute('ry',55+i*1.6);
  el.setAttribute('transform','rotate('+i*4.7+') translate('+i*.95+' 0)');
  el.style.setProperty('--tone','hsl('+(210+i*6)+' 88% 53%)');
  lines.append(el);
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer:fine)');
let preference=false;
try{preference=localStorage.getItem('prism-motion')==='off'}catch{}
let loaded=false;
function sync(){
  window.still=reduced.matches||preference;
  $('#motion').hidden=reduced.matches||!fine.matches;
  $('#motion').innerHTML='<b></b> Motion '+(window.still?'off':'on');
  $('#motion').setAttribute('aria-pressed',String(!window.still));
  document.body.classList.toggle('still',window.still);
  measure();
  if(!loaded && !window.still && fine.matches){
    loaded=true;
    const script=document.createElement('script');
    script.src='fluid.js?v=4';script.type='module';
    document.head.append(script);
  }
}
$('#motion').onclick=()=>{
  preference=!preference;
  try{localStorage.setItem('prism-motion',preference?'off':'on')}catch{}
  sync();
};
// The name stays in document order. The header takes over at exactly the same scale.
const hero=$('.hero'), stage=$('.stage'), title=$('h1'), mark=$('.mark');
const bio=$('.identity p'), cue=$('.down'), header=$('header');
const scenes=[...document.querySelectorAll('.portrait,.label,.project,#contact')];
let geometry, scheduled=false;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function measure(){
  title.style.transform='none';

  const from=title.getBoundingClientRect(), to=mark.getBoundingClientRect();
  geometry={
    x:to.left-from.left, y:to.top-from.top+hero.getBoundingClientRect().top,
    ratio:parseFloat(getComputedStyle(mark).fontSize)/parseFloat(getComputedStyle(title).fontSize), height:hero.offsetHeight,
    hold:stage.offsetHeight-hero.offsetHeight
  };
  renderScroll();
}
function renderScroll(){
  scheduled=false;
  const {x,y,ratio,height,hold}=geometry;
  const offset=Math.max(0,scrollY);
  const p=window.still?0:ease((offset-height*.105)/(height*.68));
  const dock=window.still ? offset>height*.7 : p>=1;
  const intro=window.still ? 1 : 1-ease(offset/(height*.27));
  const scale=1-(1-ratio)*p;
  title.style.transform='translate3d('+(x*p)+'px,'+(y*p+Math.max(0,offset-hold))+'px,0) scale('+scale+')';
  title.style.opacity=dock?'0':'1';
  mark.style.visibility=dock?'visible':'hidden';
  bio.style.opacity=cue.style.opacity=intro;
  bio.style.transform='translateY('+(-18*(1-intro))+'px)';
  cue.style.visibility=intro<.05?'hidden':'visible';
  if(!window.still && offset<height*2.6)lines.style.transform='rotate('+((offset/height-1.25)*39)+'deg)';
  $('.photo img').style.transform=window.still?'none':'translateY('+((ease((offset/height-.35)/1.65)-.5)*8)+'%) scale(1.1)';
  hero.style.setProperty('--ink',window.still?0:1-ease(offset/(height*.52)));
  header.classList.toggle('docked',dock);
  paintScenes();
}
function onScroll(){
  if(!scheduled){scheduled=true;requestAnimationFrame(renderScroll)}
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',measure);
addEventListener('pageshow',measure);
const links=[...document.querySelectorAll('nav a[href^="#"]')];
const sections=links.map(link=>$(link.hash));
function highlight(){
  const active=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.43 || (s.id==='contact' && scrollY+innerHeight>=document.documentElement.scrollHeight-3)).pop();
  links.forEach((link,i)=>{
    if(sections[i]===active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
highlight();
document.fonts.ready.then(measure);
reduced.onchange=fine.onchange=sync;
sync();

// Video downloads start only after a visitor chooses a walkthrough.
const film=$('#film'), video=$('#film video');
const demos=[...document.querySelectorAll('.watch')];
const reel=$('.reel'),queue=$('.queue');
let playing=0;
function playDemo(index,playlist){
  playing=index;
  const link=demos[index];
  $('#film-name').textContent=link.closest('article').querySelector('h3').textContent+' · Demo';
  $('#film-text').textContent=link.dataset.description;
  queue.hidden=!playlist;
  $('.queue span').textContent=(index+1)+' / '+demos.length;
  $('#lastFilm').disabled=index===0;
  $('#nextFilm').textContent=index===demos.length-1?'Finish':'Next →';
  video.src=link.href;
  if(!film.open)film.showModal();
  video.play().catch(()=>{});
}
if(film.showModal){
  reel.hidden=false;
  [...demos,reel].forEach((link,i)=>link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    playDemo(i%demos.length,link===reel);
  });
}
$('#lastFilm').onclick=()=>playDemo(playing-1,true);
$('#nextFilm').onclick=()=>playing===demos.length-1?film.close():playDemo(playing+1,true);
video.onended=()=>{if(film.open&&!queue.hidden&&playing<demos.length-1)playDemo(playing+1,true)};
$('#film button').onclick=()=>film.close();
film.onclick=e=>{if(e.target===film)film.close()};
film.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};

// Keep the controls stationary. Move the two product layers at different speeds.
function paintScenes(){
  if(window.still){lines.style.transform='';return}
  const h=innerHeight;
  const positions=scenes.map(el=>el.getBoundingClientRect());
  positions.forEach(({top,bottom,height},i)=>{
    if(bottom<0||top>h)return;
    const scene=scenes[i];
    const entry=1-ease((h-top)/(h*.52));
    const travel=2*ease((top+height*.5)/h)-1;
    scene.style.setProperty('--rise',(-Math.min(32,h*.04)*entry)+'px');
    scene.style.setProperty('--depth',(travel*Math.min(innerWidth*.025,24))+'px');
    scene.style.setProperty('--zoom',1-.065*entry);
  });
}

const nzTime=new Intl.DateTimeFormat('en-NZ',{timeZone:'Pacific/Auckland',hour:'2-digit',minute:'2-digit',hour12:false});
function clock(){ $('#localtime').textContent=nzTime.format(new Date()) }
clock();
setInterval(clock,30000);
const view=$('#view'), work=$('#work');
function setIndex(enabled){
  work.classList.toggle('compact',enabled);
  view.setAttribute('aria-pressed',String(enabled));
  view.textContent=enabled?'Gallery view':'Index view';
  onScroll();
}
view.hidden=false;
view.onclick=()=>{setIndex(!work.classList.contains('compact'));work.scrollIntoView()};
for(const project of document.querySelectorAll('.project')){
  const button=document.createElement('button');
  button.className='case';
  button.textContent='Open project ↘';
  button.onclick=()=>{
    setIndex(false);
    project.tabIndex=-1;
    project.focus({preventScroll:true});
    project.scrollIntoView();
  };
  project.querySelector('.story').append(button);
}
