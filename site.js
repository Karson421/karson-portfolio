const $=s=>document.querySelector(s);
const projects=[
 ['Larder','larder','AI meal planning · Web & mobile','From a fridge photo to a grocery list. Explore recipes, adjust portions and plan dinners for the week.','React Native · Expo · ASP.NET Core · PostgreSQL','larder-showcase'],
 ['ArcanaVerse','arcana','Interactive tarot · Web','Find a card in a 78-card gallery, check a daily fortune and follow a guided reading as it unfolds.','React · ASP.NET Core · Streaming AI','arcanaverse-showcase'],
 ['Pinkbook','pinkbook','Community journal · Web','Discover essays, search by title or writer, and take part in the conversation.','SvelteKit · Node.js · SQLite','blog-showcase/tree/improve/journal-discovery']
];

const details = [
  ['Discover','Recipe details','recipe','A recipe can be ready before its photograph. Larder shows the ingredients and steps first, then fills in the cover as it arrives. Matching dishes reuse a cached image.'],
  ['Card gallery','Daily fortune','fortune','A full tarot deck has 78 cards. The gallery starts with 18 and lets readers search the whole deck without loading every illustration at once.'],
  ['Explore','Your stories','stories','Readers can search by title or author and choose how to sort the results separately. The search bar shrinks as they scroll, keeping those controls nearby.']
];
const dialog = $('dialog');
projects.forEach(([name,id,type,desc,stack,repo],index)=>{
  const card=document.createElement('button');
  card.className=id;
  card.setAttribute('aria-haspopup','dialog');
  const phone=index===0?'<img class="phone" alt="Larder on mobile" src="assets/larder-mobile.jpg">':'';
  card.innerHTML='<div class="frame"><img class="desktop" loading="lazy" src="assets/'+id+'.jpg" alt="'+name+' interface">'+phone+'</div><div class="meta"><div><h3>'+name+'</h3><span>'+type+'</span></div><strong aria-hidden="true">↗</strong></div>';
  card.onclick=()=>{
    const [first,second,alt,note]=details[index];
    const views=$('.views');
    views.replaceChildren();
    function show(i){
      $('dialog img').src='assets/'+(i?alt:id)+'.jpg';
      $('dialog img').alt=name+' — '+[first,second][i];
      [...views.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    }
    [first,second].forEach((label,i)=>{
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>show(i);
      views.append(button);
    });
    show(0);
    $('article').innerHTML='<small>UNIVERSITY TEAM PROJECT　/　SHOWCASE</small><h2 id="project-title">'+name+'</h2><p>'+desc+'</p><h3>Design decision</h3><p>'+note+'</p><p class="stack">'+stack+'</p><a href="https://github.com/Karson421/'+repo+'">View source on GitHub ↗</a>';
    dialog.showModal();
    dialog.scrollTop=0;
  };
  $('.projects').append(card);
});
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText('sunkarson@muse.ai');$('#copy').textContent='Copied ✓'}
  catch{$('#copy').textContent='Select the address to copy'}
  setTimeout(()=>$('#copy').textContent='Copy email',2300);
};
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
    script.src='fluid.js';script.type='module';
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
let geometry, scheduled=false;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function measure(){
  title.style.transform='none';
  mark.textContent='Karson Sun';
  const from=title.getBoundingClientRect(), to=mark.getBoundingClientRect();
  geometry={
    x:to.left-from.left, y:to.top-from.top+hero.getBoundingClientRect().top,
    ratio:to.width/from.width, height:hero.offsetHeight,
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
  const label=dock?'Karson Sun':'KS';
  if(mark.textContent!==label)mark.textContent=label;
  mark.style.opacity=dock?'1':String(1-ease(p*3));
  bio.style.opacity=cue.style.opacity=intro;
  bio.style.transform='translateY('+(-18*(1-intro))+'px)';
  cue.style.visibility=intro<.05?'hidden':'visible';
  hero.style.setProperty('--ink',window.still?0:1-ease(offset/(height*.52)));
  header.classList.toggle('docked',dock);
}
function onScroll(){
  if(!scheduled){scheduled=true;requestAnimationFrame(renderScroll)}
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',measure);
document.fonts.ready.then(measure);
reduced.onchange=fine.onchange=sync;
sync();
